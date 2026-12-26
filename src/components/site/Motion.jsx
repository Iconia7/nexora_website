import React, { useEffect, useRef, useState } from 'react';
import { animate, motion as Motion, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';

const EASE = [0.22, 1, 0.36, 1];

/** Heading whose lines climb into place the first time they are seen. */
export const Lines = ({ as = 'h2', lines, className = 't-1' }) => {
  const Tag = Motion[as];
  return (
    <Tag className={className} initial="down" whileInView="up" viewport={{ once: true, amount: 0.4 }} transition={{ staggerChildren: 0.09 }}>
      {lines.map((line, i) => (
        <span key={i} className="-mb-[0.18em] block overflow-hidden pb-[0.18em]">
          <Motion.span className="inline-block" variants={{ down: { y: '115%' }, up: { y: 0, transition: { duration: 1, ease: EASE } } }}>
            {line}
          </Motion.span>{' '}
        </span>
      ))}
    </Tag>
  );
};

/** Leans towards the pointer, with a light that follows it. */
export const Tilt = ({ children, className = '', shape = '', max = 7 }) => {
  const still = useReducedMotion();
  const x = useMotionValue(0.5);
  const y = useMotionValue(0.5);
  const sx = useSpring(x, { stiffness: 160, damping: 20 });
  const sy = useSpring(y, { stiffness: 160, damping: 20 });
  const rotateY = useTransform(sx, [0, 1], [-max, max]);
  const rotateX = useTransform(sy, [0, 1], [max, -max]);
  const light = useTransform([sx, sy], ([a, b]) => `radial-gradient(circle at ${a * 100}% ${b * 100}%, rgba(255,255,255,.28), transparent 45%)`);

  const move = (e) => {
    if (still || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left) / r.width);
    y.set((e.clientY - r.top) / r.height);
  };
  const leave = () => {
    x.set(0.5);
    y.set(0.5);
  };

  return (
    <div style={{ perspective: 1100 }} onPointerMove={move} onPointerLeave={leave} className={`group/tilt ${className}`}>
      <Motion.div style={{ rotateX, rotateY }} className="relative h-full">
        {children}
        <Motion.div
          aria-hidden="true"
          style={{ background: light }}
          className={`pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/tilt:opacity-100 ${shape}`}
        />
      </Motion.div>
    </div>
  );
};

/** A number that counts to its value, and re-counts whenever it changes. */
export const Count = ({ to, className = '' }) => {
  const ref = useRef(null);
  const from = useRef(0);
  const seen = useInView(ref, { once: true });
  const still = useReducedMotion();
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!seen || to == null) return undefined;
    const run = animate(from.current, to, {
      duration: still ? 0 : 1.1,
      ease: EASE,
      onUpdate: (v) => {
        from.current = v;
        setN(v);
      },
    });
    return () => run.stop();
  }, [seen, to, still]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      <span className="sr-only">{to?.toLocaleString('en-KE')}</span>
      <span aria-hidden="true">{Math.round(n).toLocaleString('en-KE')}</span>
    </span>
  );
};

const Word = ({ progress, range, children }) => {
  const opacity = useTransform(progress, range, [0.2, 1]);
  return <Motion.span style={{ opacity }}>{children} </Motion.span>;
};

/** A statement that lights up word by word as it is scrolled through. */
export const LitText = ({ children, className = 't-2' }) => {
  const ref = useRef(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.92', 'end 0.6'] });
  const words = String(children).split(' ');
  return (
    <p ref={ref} className={className}>
      {still ? children : words.map((w, i) => (
        <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>{w}</Word>
      ))}
    </p>
  );
};
