import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion as Motion } from 'framer-motion';
import Scene from '../components/Scene';
import SEO from '../components/SEO';
import Newsletter from '../components/site/Newsletter';
import { OPENS_AT } from '../config/site';
import { useCompany } from '../context/CompanyContext';

const left = () => {
  const s = Math.max(0, Math.floor((new Date(OPENS_AT) - Date.now()) / 1000));
  return { days: Math.floor(s / 86400), hours: Math.floor(s / 3600) % 24, minutes: Math.floor(s / 60) % 60, seconds: s % 60 };
};

const Countdown = () => {
  const [time, setTime] = useState(left);
  useEffect(() => {
    const t = setInterval(() => setTime(left()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <dl className="grid grid-cols-4 gap-4 sm:gap-8" role="timer">
      {Object.entries(time).map(([unit, n]) => (
        <div key={unit} className="flex flex-col-reverse">
          <dt className="text-[0.9rem]">{unit}</dt>
          <dd className="t-2 relative h-[1.2em] overflow-hidden tabular-nums">
            <AnimatePresence initial={false}>
              <Motion.span key={n} className="absolute left-0" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '-100%' }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
                {n}
              </Motion.span>
            </AnimatePresence>
          </dd>
        </div>
      ))}
    </dl>
  );
};

const ComingSoon = () => {
  const { company: COMPANY } = useCompany();
  const [counting] = useState(() => Boolean(OPENS_AT) && new Date(OPENS_AT) > new Date());
  return (
    <section style={{ padding: 'var(--frame)' }}>
      <SEO
        title={`Coming Soon | ${COMPANY.legalName}`}
        description={`We are crafting a new digital experience at ${COMPANY.legalName}. Stay tuned for updates.`}
        url="/coming-soon"
        noindex={true}
      />
      <div className="relative flex min-h-[calc(100svh-2*var(--frame))] flex-col vista justify-between overflow-hidden rounded-[clamp(22px,2.6vw,38px)]">
        <div className="vista-band max-lg:order-2 max-lg:flex-1"><Scene live priority focus={[0.9, 0.42]} /></div>
        <div className="relative z-[1] px-5 pt-[clamp(100px,11vw,164px)] max-lg:order-1 sm:px-11">
          <h1 className="t-hero">
            <span className="up-line"><span style={{ animationDelay: '.15s' }}>Something new</span></span>
            <span className="up-line"><span style={{ animationDelay: '.27s' }}>opens soon</span></span>
          </h1>
          <p className="rise-in mt-5 max-w-[24em] text-[1.1rem]" style={{ animationDelay: '.5s' }}>
            Leave your email and we will write once, on the day it opens.
          </p>
        </div>
        <div className={`glass rise-in relative m-3 -mt-20 grid max-lg:order-3 items-center gap-8 rounded-[26px] p-6 sm:m-6 sm:p-10 lg:mt-10 ${counting ? 'lg:grid-cols-2' : 'max-w-[720px]'}`} style={{ animationDelay: '.7s' }}>
          {counting && <Countdown />}
          <Newsletter done="Thank you. We will write on the day it opens." />
        </div>
      </div>
    </section>
  );
};

export default ComingSoon;
