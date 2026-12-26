import React from 'react';
import { motion as Motion } from 'framer-motion';
import { STEPS } from '../../config/site';

const TONES = ['bg-panel', 'bg-panel-2', 'bg-panel-3', 'bg-inv text-inv-ink'];

/** Four terraces, each one step further in, sliding into place from the right. */
const Steps = () => (
  <ol className="overflow-hidden">
    {STEPS.map((step, i) => (
      <Motion.li
        key={step.title}
        initial={{ x: '55%' }}
        whileInView={{ x: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 1.1, delay: i * 0.09, ease: [0.22, 1, 0.36, 1] }}
        className={`${TONES[i]} ml-[calc(var(--gut)+var(--i)*2vw)] md:ml-[calc(var(--gut)+var(--i)*6.4vw)]`}
        style={{ '--i': i, borderTopLeftRadius: 'clamp(70px, 11vw, 172px)' }}
      >
        <div className="grid items-baseline gap-x-8 gap-y-2 py-9 pl-[clamp(48px,9vw,132px)] pr-[var(--gut)] lg:min-h-[172px] lg:grid-cols-[minmax(200px,0.9fr)_1.4fr_minmax(150px,0.8fr)] lg:py-11">
          <h3 className="t-2 whitespace-nowrap !text-[clamp(1.7rem,3vw,3.1rem)]">
            {i + 1}. {step.title}
          </h3>
          <p className={i === 3 ? '' : 'text-muted'}>{step.text}</p>
          <p className="font-semibold">{step.note}</p>
        </div>
      </Motion.li>
    ))}
  </ol>
);

export default Steps;
