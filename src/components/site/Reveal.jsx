import React, { useRef } from 'react';
import { motion as Motion, useInView } from 'framer-motion';
import useLivePicture from '../../hooks/useLivePicture';

const EASE = [0.22, 1, 0.36, 1];
const FROM = { up: 'inset(100% 0% 0% 0%)', left: 'inset(0% 100% 0% 0%)', right: 'inset(0% 0% 0% 100%)' };
const wall = {
  down: (from) => ({ clipPath: FROM[from] }),
  up: { clipPath: 'inset(0% 0% 0% 0%)', transition: { duration: 1.1, ease: EASE } },
};
const picture = { down: { scale: 1.18 }, up: { scale: 1, transition: { duration: 1.6, ease: EASE } } };

/**
 * A picture raised into its frame, like a wall going up. The outer frame does
 * the watching: a fully clipped element never counts as in view. `backup` shows
 * until `src` has loaded, and stays if it cannot.
 */
const Shape = ({ src, backup, alt = '', shape = 'cut-tr-in', from = 'up', className = '', imgClass = 'object-cover', position = '50% 50%', children }) => {
  const ref = useRef(null);
  const near = useInView(ref, { once: true, margin: '400px' });
  const shown = useLivePicture(src, backup, near);

  return (
    <Motion.div ref={ref} initial="down" whileInView="up" viewport={{ once: true, amount: 0.15 }} className={`relative overflow-hidden bg-panel ${shape} ${className}`}>
      <Motion.div className="absolute inset-0" custom={from} variants={wall}>
        {shown ? (
          <Motion.img src={shown} alt={alt} variants={picture} className={`h-full w-full ${imgClass}`} style={{ objectPosition: position }} />
        ) : (
          children
        )}
      </Motion.div>
    </Motion.div>
  );
};

export default Shape;
