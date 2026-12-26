import React, { useEffect, useRef, useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import day from '../assets/site/hq-day.webp';
import night from '../assets/site/hq-night.webp';
import daySm from '../assets/site/hq-day-sm.webp';
import nightSm from '../assets/site/hq-night-sm.webp';

/* Regions of the 1344 x 756 render, used by the shader. */
const POOL = [[0, 702], [250, 655], [345, 612], [330, 598], [505, 566], [700, 558], [840, 612], [882, 655], [880, 712], [850, 756], [0, 756]];
const LAKE = [[0, 545], [295, 500], [400, 496], [392, 545], [300, 556], [225, 582], [150, 572], [95, 540], [50, 565], [0, 560]];
const SKY = [[0, 0], [1344, 0], [1344, 285], [1318, 215], [1290, 178], [1150, 158], [1000, 172], [880, 215], [835, 290], [668, 338], [668, 385], [630, 365], [600, 405], [470, 428], [300, 425], [120, 412], [0, 405]];

const VERT = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const FRAG = `
precision highp float;
varying vec2 v;
uniform sampler2D uDay,uNight,uMask;
uniform float uMix,uTime,uZoom,uRatio;
uniform vec2 uMouse,uFocus;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
  float ia=1344./756.;
  vec2 s=uRatio>ia?vec2(1.,ia/uRatio):vec2(uRatio/ia,1.);
  s/=uZoom;
  vec2 uv=(1.-s)*uFocus+v*s;
  float depth=mix(.35,1.,smoothstep(.35,1.,uv.y));
  uv+=uMouse*depth*.007;
  vec3 m=texture2D(uMask,uv).rgb;
  float near=smoothstep(.62,1.,uv.y);
  float w=m.r;
  vec2 rip=vec2(sin(uv.y*260.+uTime*1.5+sin(uv.x*22.+uTime*.6)*2.),sin(uv.y*170.-uTime*1.1+uv.x*34.))*w*mix(.0005,.0022,near);
  vec2 q=clamp(uv+rip,.001,.999);
  vec3 d=texture2D(uDay,q).rgb,n=texture2D(uNight,q).rgb;
  // Dusk sweeps in from the lake, behind the headline first; windows light early.
  float lit=smoothstep(.35,.75,dot(n,vec3(.45,.4,.15)))*(1.-m.g);
  float delay=uv.x*.42+uv.y*.12-lit*.3;
  float k=smoothstep(0.,.42,uMix*1.55-max(delay,0.));
  vec3 c=mix(d,n,k);
  float pulse=4.*uMix*(1.-uMix);
  c+=vec3(1.,.62,.25)*lit*pulse*.35*k;
  c+=vec3(.55,.16,.06)*m.g*k*(1.-k)*smoothstep(0.,.55,uv.y)*1.1;
  // Glints on the water
  vec2 gc=uv*vec2(230.,330.)+vec2(sin(uv.y*40.+uTime*.5)*2.,0.);
  float gh=hash(floor(gc));vec2 gf=fract(gc)-.5;
  float g=step(.93,gh)*smoothstep(.5,.0,length(gf*vec2(1.,2.2)))*pow(max(0.,sin(uTime*(.7+gh)+gh*90.)),6.);
  c+=mix(vec3(1.,.86,.6)*.3,vec3(1.,.75,.4)*.28,k)*g*w*smoothstep(.72,.95,uv.y);
  // Stars, and now and then a falling one
  vec2 a=uv*vec2(ia,1.);
  vec2 cell=floor(a*95.),f=fract(a*95.)-.5;
  float h=hash(cell);
  vec2 off=(vec2(hash(cell+3.1),hash(cell+7.7))-.5)*.6;
  float star=step(.965,h)*smoothstep(.13,.0,length(f-off))*(.45+.55*sin(uTime*(.6+h*2.)+h*60.));
  c+=vec3(.85,.92,1.)*max(star,0.)*m.g*k*smoothstep(.55,.12,uv.y)*.9;
  float cyc=floor(uTime/9.),t=fract(uTime/9.)*7.;
  if(t<1.){
    vec2 o=vec2(.25+hash(vec2(cyc,1.))*.8,.04+hash(vec2(cyc,2.))*.12),dir=normalize(vec2(-1.,.42));
    vec2 r=a-(o+dir*t*.55);float al=dot(r,-dir),pr=abs(dot(r,vec2(dir.y,-dir.x)));
    c+=vec3(1.)*smoothstep(.0016,0.,pr)*step(0.,al)*smoothstep(.16,0.,al)*(1.-t)*m.g*k;
  }
  gl_FragColor=vec4(c,1.);
}`;

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

const drawMask = () => {
  const c = document.createElement('canvas');
  c.width = 672;
  c.height = 378;
  const x = c.getContext('2d');
  x.fillStyle = '#000';
  x.fillRect(0, 0, 672, 378);
  x.globalCompositeOperation = 'lighter';
  x.filter = 'blur(3px)';
  const poly = (pts, fill) => {
    x.fillStyle = fill;
    x.beginPath();
    pts.forEach(([px, py], i) => (i ? x.lineTo(px / 2, py / 2) : x.moveTo(px / 2, py / 2)));
    x.fill();
  };
  poly(POOL, '#f00');
  poly(LAKE, '#f00');
  poly(SKY, '#0f0');
  return c;
};

const startGL = async (canvas, live, onReady) => {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const [imgDay, imgNight] = await Promise.all([loadImage(day), loadImage(night)]);
  if (live.stopped) return null;

  const program = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(program, 0, 'p');
  gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0);

  const u = (name) => gl.getUniformLocation(program, name);
  [imgDay, imgNight, drawMask()].forEach((src, i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
    for (const [k, val] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) {
      gl.texParameteri(gl.TEXTURE_2D, k, val);
    }
    gl.uniform1i(u(['uDay', 'uNight', 'uMask'][i]), i);
  });

  const loc = { mix: u('uMix'), time: u('uTime'), mouse: u('uMouse'), focus: u('uFocus'), zoom: u('uZoom'), ratio: u('uRatio') };
  let mix = live.dark ? 1 : 0;
  let mx = 0;
  let my = 0;
  let last = performance.now();
  let time = 0;
  let raf = 0;

  const frame = (now) => {
    raf = 0;
    if (live.stopped || !live.visible) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    time += dt;
    const target = live.dark ? 1 : 0;
    mix += Math.sign(target - mix) * Math.min(Math.abs(target - mix), dt / 1.9);
    mx += (live.mx - mx) * Math.min(1, dt * 3);
    my += (live.my - my) * Math.min(1, dt * 3);
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.round(canvas.clientWidth * dpr);
    const h = Math.round(canvas.clientHeight * dpr);
    if (w && h && (canvas.width !== w || canvas.height !== h)) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    gl.uniform1f(loc.mix, mix);
    gl.uniform1f(loc.time, time);
    gl.uniform2f(loc.mouse, mx, my);
    gl.uniform2f(loc.focus, live.focus[0], live.focus[1]);
    gl.uniform1f(loc.zoom, live.zoom + 0.1 * Math.exp(-time * 0.9));
    gl.uniform1f(loc.ratio, w / Math.max(1, h));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (onReady) {
      onReady();
      onReady = null;
    }
    raf = requestAnimationFrame(frame);
  };

  return {
    play: () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    },
    stop: () => {
      cancelAnimationFrame(raf);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
};

/**
 * The Nexora building. Day and night renders share the same camera, so the
 * theme switch plays as dusk falling. `live` adds water, stars and parallax.
 */
const Scene = ({ live = false, always, focus = [0.7, 0.5], zoom = 1.03, className = '', priority = false }) => {
  const { dark: themeDark } = useTheme();
  const dark = always ? always === 'night' : themeDark;
  const holder = useRef(null);
  const state = useRef({ dark, mx: 0, my: 0, visible: true, focus, zoom });
  const player = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    Object.assign(state.current, { dark, focus, zoom });
  });

  useEffect(() => {
    if (!live || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const box = holder.current;
    // A fresh canvas per run: a lost context cannot be used again.
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
    box.appendChild(canvas);
    const s = { ...state.current, stopped: false };
    state.current = s;

    const sync = () => {
      s.visible = s.onScreen && !document.hidden;
      if (s.visible) player.current?.play();
    };
    const io = new IntersectionObserver(([e]) => {
      s.onScreen = e.isIntersecting;
      sync();
    });
    const move = (e) => {
      s.mx = e.clientX / window.innerWidth - 0.5;
      s.my = e.clientY / window.innerHeight - 0.5;
    };
    startGL(canvas, s, () => setReady(true))
      .then((p) => {
        if (!p) return;
        if (s.stopped) {
          p.stop();
          return;
        }
        player.current = p;
        io.observe(box);
      })
      .catch(() => {});
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('visibilitychange', sync);
    return () => {
      s.stopped = true;
      io.disconnect();
      window.removeEventListener('pointermove', move);
      document.removeEventListener('visibilitychange', sync);
      player.current?.stop();
      player.current = null;
      canvas.remove();
      setReady(false);
    };
  }, [live]);

  const pos = { objectPosition: `${focus[0] * 100}% ${focus[1] * 100}%`, transform: `scale(${zoom})`, transformOrigin: `${focus[0] * 100}% ${focus[1] * 100}%` };
  const img = 'absolute inset-0 h-full w-full object-cover';
  const load = priority ? { fetchPriority: 'high' } : { loading: 'lazy' };

  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`} aria-hidden="true">
      {always !== 'night' && <img src={day} srcSet={`${daySm} 1200w, ${day} 1344w`} sizes="100vw" alt="" className={img} style={pos} {...load} />}
      {always !== 'day' && (
        <img
          src={night}
          srcSet={`${nightSm} 1200w, ${night} 1344w`}
          sizes="100vw"
          alt=""
          className={`${img} transition-opacity duration-[1800ms]`}
          style={{ ...pos, opacity: dark ? 1 : 0 }}
          {...load}
        />
      )}
      {live && <div ref={holder} className="absolute inset-0 transition-opacity duration-700" style={{ opacity: ready ? 1 : 0 }} />}
    </div>
  );
};

export default Scene;
