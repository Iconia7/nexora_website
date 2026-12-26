import React, { useRef } from 'react';
import { motion as Motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import useMedia from '../../hooks/useMedia';
import Scene from '../Scene';

const VIEWS = {
  sign: { focus: [0.86, 0.12], zoom: 1.55 },
  lake: { focus: [0, 0.55], zoom: 1.6 },
  garden: { focus: [0.85, 0.92], zoom: 1.45 },
  windows: { focus: [0.98, 0.78], zoom: 1.75 },
  wide: { focus: [0.9, 0.4], zoom: 1.02 },
};
// A phone frame is almost square, so each view is reframed to keep the sign whole or out.
const PHONE = {
  sign: { focus: [0.8, 0.12], zoom: 1.3 },
  lake: { focus: [0.34, 0.6], zoom: 1.12 },
  garden: { focus: [0.72, 1], zoom: 1.6 },
  windows: { focus: [0.82, 0.8], zoom: 1.8 },
  wide: { focus: [0.9, 0.3], zoom: 1.02 },
};

/** Framed view of the building with the page title on a glass panel. */
const PageHero = ({ title, text, view = 'wide', size = 't-page', tall = false, narrow = false, children }) => {
  const ref = useRef(null);
  const still = useReducedMotion();
  const phone = useMedia('(max-width: 640px)');
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', still ? '0%' : '16%']);
  const lines = Array.isArray(title) ? title : [title];

  return (
    <header ref={ref} style={{ padding: 'var(--frame) var(--frame) 0' }}>
      <div
        className="relative flex items-end overflow-hidden rounded-[clamp(22px,2.6vw,38px)] bg-panel"
        style={{ minHeight: tall ? 'min(calc(100svh - 2 * var(--frame)), 900px)' : phone ? 'min(118vw, 68svh)' : 'clamp(430px, 44vw, 660px)' }}
      >
        <Motion.div className="absolute inset-0" style={{ y }}>
          <Scene {...(phone ? PHONE : VIEWS)[view]} priority />
        </Motion.div>
        <div
          className={`glass rise-in relative m-3 mt-28 rounded-[26px] p-6 sm:m-6 sm:mt-32 sm:p-10 ${narrow ? 'sm:min-w-[380px]' : 'w-full sm:w-auto sm:min-w-[56%]'} max-w-[920px]`}
        >
          <h1 className={size} style={{ overflowWrap: 'anywhere' }}>
            {lines.map((line, i) => (
              <span key={i} className="up-line">
                <span style={{ animationDelay: `${0.15 + i * 0.09}s` }}>{line}</span>
              </span>
            ))}
          </h1>
          {text && <p className="mt-4 max-w-[52ch]">{text}</p>}
          {children && <div className="mt-6">{children}</div>}
        </div>
      </div>
    </header>
  );
};

export default PageHero;
