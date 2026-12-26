import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion as Motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { AppWindow, ArrowLeft, ArrowRight, ArrowUpRight, ChartColumn, Mail, MessageCircle, Phone, Smartphone, Tag } from 'lucide-react';
import { useCompany } from '../../context/CompanyContext';
import useLivePicture from '../../hooks/useLivePicture';
import usePrices from '../../hooks/usePrices';
import face from '../../assets/site/newton-face.webp';
import Scene from '../Scene';
import { Pill } from './Buttons';
import { Count } from './Motion';

const EASE = [0.22, 1, 0.36, 1];

const WorkCard = ({ work }) => {
  const [[i, dir], setAt] = useState([0, 1]);
  const [held, setHeld] = useState(false);
  const still = useReducedMotion();
  const item = work[i];
  const picture = useLivePicture(item.live, item.image);
  const go = (d) => setAt(([n]) => [(n + d + work.length) % work.length, d]);

  // Moves on by itself until someone takes an interest.
  useEffect(() => {
    if (held || still) return undefined;
    const t = setInterval(() => setAt(([n]) => [(n + 1) % work.length, 1]), 6000);
    return () => clearInterval(t);
  }, [held, still, work.length]);

  return (
    <div
      className="glass grid grid-cols-[110px_1fr] gap-4 rounded-[26px] p-3 sm:grid-cols-[190px_1fr] sm:gap-5"
      onPointerEnter={() => setHeld(true)}
      onFocus={() => setHeld(true)}
    >
      <div className="relative min-h-[150px] overflow-hidden rounded-[18px] sm:min-h-[182px]">
        <AnimatePresence initial={false} custom={dir}>
          <Motion.img
            key={item.key}
            src={picture}
            alt=""
            custom={dir}
            variants={{ in: (d) => ({ x: `${d * 100}%` }), on: { x: 0 }, out: (d) => ({ x: `${d * -45}%` }) }}
            initial="in"
            animate="on"
            exit="out"
            transition={{ duration: 0.8, ease: EASE }}
            className="absolute inset-0 h-full w-full object-cover"
            style={{ objectPosition: item.focus }}
          />
        </AnimatePresence>
      </div>
      <div className="flex min-w-0 flex-col py-1 pr-2">
        <div className="flex items-baseline justify-between gap-3">
          <p className="t-4 whitespace-nowrap sm:!text-[1.65rem]">{item.name}</p>
          <p className="flex-none text-[0.9rem]">{i + 1} of {work.length}</p>
        </div>
        <p className="mt-1 text-[0.95rem] leading-snug sm:min-h-[4.1em]">{item.line}</p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <Link to={item.id ? `/projects/${item.id}` : '/projects'} className="group/story inline-flex items-center gap-2 min-h-[44px] whitespace-nowrap text-[0.95rem] font-semibold">
            Read the story <ArrowRight size={16} className="hidden transition-transform group-hover/story:translate-x-1 sm:block" />
          </Link>
          <div className="flex gap-2">
            <button type="button" aria-label="Previous product" onClick={() => go(-1)} className="hidden min-[440px]:grid h-11 w-11 place-items-center rounded-full bg-panel-3 transition-transform active:scale-90"><ArrowLeft size={18} /></button>
            <button type="button" aria-label="Next product" onClick={() => go(1)} className="hidden min-[350px]:grid h-11 w-11 place-items-center rounded-full bg-inv text-inv-ink transition-transform active:scale-90"><ArrowRight size={18} /></button>
          </div>
        </div>
      </div>
    </div>
  );
};

const HomeHero = ({ work }) => {
  const { company } = useCompany();
  const { from } = usePrices();
  const ref = useRef(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const sceneY = useTransform(scrollYProgress, [0, 1], ['0%', still ? '0%' : '18%']);
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', still ? '0%' : '55%']);

  const rail = [
    { label: 'WhatsApp', Icon: MessageCircle, href: `https://wa.me/${company.whatsapp}` },
    { label: 'Call', Icon: Phone, href: company.phoneHref },
    { label: 'Email', Icon: Mail, href: `mailto:${company.email}` },
    { label: 'Prices', Icon: Tag, to: '/pricing' },
  ];
  const prices = [
    { label: 'Websites from', Icon: AppWindow, n: from('website') },
    { label: 'Apps from', Icon: Smartphone, n: from('app') },
    { label: 'Systems from', Icon: ChartColumn, n: from('system') },
  ];

  return (
    <section ref={ref} style={{ padding: 'var(--frame)' }}>
      <div className="relative flex min-h-[calc(100svh-2*var(--frame))] flex-col vista overflow-hidden rounded-[clamp(22px,2.6vw,38px)] lg:min-h-[max(720px,min(calc(100svh-2*var(--frame)),1040px))]">
        <Motion.div className="vista-band max-lg:order-2" style={{ y: sceneY }}>
          <Scene live priority focus={[0.9, 0.42]} />
        </Motion.div>
        {/* Small laptops: the text reaches the building, so the light behind it is raised */}
        <div aria-hidden="true" className="absolute inset-0 hidden bg-[linear-gradient(90deg,var(--glass)_10%,transparent_62%)] lg:block xl:hidden" />

        <div className="relative z-[1] flex gap-[clamp(20px,3.4vw,50px)] px-5 pt-[clamp(100px,11vw,164px)] max-lg:order-1 sm:px-6 lg:flex-1">
          <ul className="glass rise-in hidden flex-col justify-between self-start rounded-[26px] py-5 lg:flex" style={{ animationDelay: '.9s' }}>
            {rail.map((item) => {
              const { label, href, to } = item;
              const cls = 'flex w-[84px] flex-col items-center gap-1.5 py-3 text-[0.85rem] transition-colors hover:text-accent';
              const inner = <><item.Icon size={20} strokeWidth={1.6} />{label}</>;
              return (
                <li key={label}>
                  {to ? <Link to={to} className={cls}>{inner}</Link> : <a href={href} className={cls} {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{inner}</a>}
                </li>
              );
            })}
          </ul>

          <Motion.div style={{ y: textY }} className="max-w-[640px]">
            <h1 className="t-hero">
              <span className="up-line"><span style={{ animationDelay: '.15s' }}>Where ideas</span></span>
              <span className="up-line"><span style={{ animationDelay: '.27s' }}>get <span className="built" data-text="built">built</span></span></span>
            </h1>
            <p className="rise-in mt-5 max-w-[24em] text-[1.1rem] sm:text-[1.2rem]" style={{ animationDelay: '.5s' }}>
              We design and build websites, mobile apps and business systems for companies in Kenya.
            </p>
            <div className="rise-in mt-7 flex flex-wrap gap-4" style={{ animationDelay: '.65s' }}>
              <Pill to="/start">Start a project</Pill>
              <Pill to="/projects" variant="glass">See our work</Pill>
            </div>
          </Motion.div>
        </div>

        <div className="rise-in relative -mt-[clamp(70px,16vw,130px)] grid items-end gap-3 p-3 max-lg:order-3 sm:gap-4 sm:p-5 lg:mt-10 lg:grid-cols-[1.1fr_1fr] xl:grid-cols-[1.12fr_1fr_0.6fr]" style={{ animationDelay: '.8s' }}>
          <WorkCard work={work} />
          <Link to="/pricing" className="glass grid grid-cols-3 rounded-[26px] py-5 sm:py-7">
            {prices.map((p, i) => (
              <div key={p.label} className={`px-2 min-[350px]:px-3 sm:px-6 lg:px-4 xl:px-5 ${i ? 'border-l border-hair' : ''}`}>
                <p.Icon size={24} strokeWidth={1.5} />
                <p className="mt-4 text-[0.85rem] sm:text-[0.95rem]">{p.label}</p>
                <p className="font-display text-[1.15rem] leading-tight min-[350px]:text-[1.35rem] sm:text-[1.9rem] lg:text-[1.6rem] 2xl:text-[1.9rem]"><Count to={p.n} /></p>
                <p className="text-[0.85rem] sm:text-[0.95rem]">shillings</p>
              </div>
            ))}
          </Link>
          <Link to="/start" className="group/idea grid grid-cols-[auto_1fr_auto] items-center gap-x-4 rounded-[26px] bg-inv p-4 text-inv-ink lg:hidden xl:block xl:p-5">
            <span className="contents lg:flex lg:items-start lg:justify-between">
              <img src={face} alt="" width="56" height="56" className="row-span-2 h-14 w-14 rounded-full object-cover" />
              <span className="col-start-3 row-span-2 row-start-1 grid h-12 w-12 place-items-center rounded-full bg-inv-ink text-inv transition-transform duration-500 ease-build group-hover/idea:rotate-45">
                <ArrowUpRight size={20} />
              </span>
            </span>
            <span className="t-4 col-start-2 row-start-1 block lg:mt-4 lg:!text-[1.6rem]">Tell us your idea</span>
            <span className="col-start-2 block text-[0.95rem] leading-snug lg:mt-1">You get a reply within one business day.</span>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default HomeHero;
