import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { motion as Motion } from 'framer-motion';
import { Receipt } from 'lucide-react';
import Loader from '../components/Loader';
import SEO from '../components/SEO';
import { Pill, Ring } from '../components/site/Buttons';
import Dialog from '../components/site/Dialog';
import { Count, Lines } from '../components/site/Motion';
import PageHero from '../components/site/PageHero';
import QuestionList from '../components/site/QuestionList';
import { useCompany } from '../context/CompanyContext';
import usePrices, { toNumber } from '../hooks/usePrices';

// Holds the PDF and card libraries, so it loads only when someone pays.
const Checkout = lazy(() => import('../components/site/Checkout'));

const TABS = [
  [/website/i, 'Websites', 'website'],
  [/mobile/i, 'Mobile apps', 'app'],
  [/ui\/?ux/i, 'Design', 'design'],
  [/graphic|brand/i, 'Brand', 'brand'],
  [/social/i, 'Social media', 'social'],
];
const rank = (c) => (TABS.findIndex(([re]) => re.test(c)) + TABS.length) % TABS.length;
const nameOf = (c) => TABS.find(([re]) => re.test(c))?.[1] || c;
const EASE = [0.22, 1, 0.36, 1];

const QUESTIONS = [
  { q: 'How do I pay?', a: 'By M-Pesa or card. Half is due when you sign, and the other half after you approve the finished work.' },
  { q: 'Who owns the code?', a: 'You do. The code and designs become yours once the final payment clears.' },
  { q: 'What happens after launch?', a: 'Every website plan includes support for the time listed above, from one month to six.' },
];

const PlanCard = ({ plan, selected, onSelect, i }) => (
  <Motion.li
    initial={{ y: 90 }}
    animate={{ y: 0 }}
    transition={{ duration: 0.9, delay: i * 0.08, ease: EASE }}
    className={`arch relative flex w-[78vw] max-w-[400px] flex-none snap-center overflow-hidden lg:w-auto lg:max-w-none bg-panel transition-colors duration-500 ${selected ? 'text-inv-ink' : ''}`}
  >
    {/* The chosen plan fills from the ground up */}
    <span aria-hidden="true" className="absolute inset-0 bg-inv transition-[clip-path] duration-700 ease-build" style={{ clipPath: selected ? 'inset(0 0 0 0)' : 'inset(100% 0 0 0)' }} />
    <div className="relative flex w-full flex-col items-center px-7 pb-12 pt-[clamp(96px,9vw,130px)] text-center">
      <h3 className="t-3 max-w-[9ch]">{plan.plan}</h3>
      <p className="mt-5 text-[0.95rem]">{/base/i.test(plan.period || '') ? 'Starting at, KES' : /month/i.test(plan.period || '') ? 'Each month, KES' : 'Fixed price, KES'}</p>
      <p className="t-1 !leading-tight">{plan.price}</p>
      <ul className="mb-9 mt-7 space-y-3.5">
        {(plan.features || []).map((f) => <li key={f}>{f}</li>)}
      </ul>
      <button
        type="button"
        aria-pressed={selected}
        onClick={onSelect}
        className={`mt-auto min-h-[52px] rounded-full border-[1.5px] px-8 font-semibold transition-colors duration-300 ${selected ? 'border-inv-ink bg-inv-ink text-inv' : 'border-ink hover:bg-inv hover:text-inv-ink'}`}
      >
        {selected ? 'Selected' : 'Choose this'}
        <span className="sr-only"> {plan.plan}</span>
      </button>
    </div>
  </Motion.li>
);

/** Three arches side by side. Below laptop size they swipe, and the one in the middle is the one chosen. */
const Plans = ({ list, plan, onPick }) => {
  const track = useRef(null);
  const settle = useRef(0);
  const centre = (i, behavior) => {
    const el = track.current;
    const card = el.children[i];
    el.scrollTo({ left: card.offsetLeft - (el.clientWidth - card.offsetWidth) / 2, behavior });
  };
  const first = useRef(list.indexOf(plan));

  useEffect(() => {
    centre(first.current, 'instant');
    return () => clearTimeout(settle.current);
  }, []);

  const onScroll = () => {
    clearTimeout(settle.current);
    settle.current = setTimeout(() => {
      const el = track.current;
      if (el.scrollWidth <= el.clientWidth) return;
      const middle = el.scrollLeft + el.clientWidth / 2;
      const gaps = [...el.children].map((c) => Math.abs(c.offsetLeft + c.offsetWidth / 2 - middle));
      onPick(list[gaps.indexOf(Math.min(...gaps))]);
    }, 140);
  };

  return (
    <ul
      ref={track}
      onScroll={onScroll}
      className="no-bar relative -mx-[var(--gut)] mt-9 flex snap-x snap-mandatory gap-4 overflow-x-auto overflow-y-hidden px-[max(var(--gut),calc(50vw-min(39vw,200px)))] lg:mx-0 lg:mt-14 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:px-0"
    >
      {list.map((p, i) => (
        <PlanCard key={p.id} plan={p} i={i} selected={p === plan} onSelect={() => { onPick(p); centre(i, 'smooth'); }} />
      ))}
    </ul>
  );
};

const Split = ({ plan, need }) => {
  const [open, setOpen] = useState(false);
  const amount = toNumber(plan.price);
  const monthly = /month/i.test(plan.period || '');
  const half = amount ? Math.ceil(amount / 2) : null;
  const start = `/start?${new URLSearchParams({ ...(need ? { need } : {}), plan: plan.plan })}`;

  return (
    <section className="wrap pt-[clamp(80px,9vw,140px)]">
      <h2 className="t-1 max-w-[16ch]">How you would pay for the {plan.plan} plan</h2>
      {amount && (
        <Motion.div
          initial={{ clipPath: 'inset(0% 100% 0% 0%)' }}
          animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
          transition={{ duration: 1.2, ease: EASE }}
          className={`${monthly ? '' : 'sm:grid-cols-2'} mt-10 grid overflow-hidden rounded-[clamp(60px,8vw,110px)_18px_clamp(60px,8vw,110px)_18px]`}
        >
          <div className="bg-inv px-[clamp(36px,6.5vw,96px)] py-10 text-inv-ink">
            <p className="t-2">KES <Count to={monthly ? amount : half} /></p>
            <p className="mt-1">{monthly ? 'each month' : 'when you sign, and work starts'}</p>
          </div>
          {!monthly && (
            <div className="bg-panel px-[clamp(36px,5vw,64px)] py-10">
              <p className="t-2">KES <Count to={amount - half} /></p>
              <p className="mt-1">after you approve it, and it goes live</p>
            </div>
          )}
        </Motion.div>
      )}
      <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
        <Pill to={start}>Start with this plan</Pill>
        <Ring icon={Receipt} onClick={() => setOpen(true)}>Pay in full or get an invoice</Ring>
      </div>
      <Dialog open={open} onClose={() => setOpen(false)} label={`Pay for ${plan.plan}`} wide>
        <Suspense fallback={<Loader />}><Checkout plan={plan} /></Suspense>
      </Dialog>
    </section>
  );
};

const Pricing = () => {
  const { company: COMPANY } = useCompany();
  const { plans, loading } = usePrices();
  const [tab, setTab] = useState(null);
  const [picked, setPicked] = useState({});

  const groups = useMemo(() => {
    const byCategory = {};
    plans.forEach((p) => {
      const category = p.category || 'General';
      (byCategory[category] ??= []).push({ ...p, category });
    });
    Object.values(byCategory).forEach((list) => list.sort((a, b) => (toNumber(a.price) ?? Infinity) - (toNumber(b.price) ?? Infinity)));
    return byCategory;
  }, [plans]);
  const categories = Object.keys(groups).sort((a, b) => rank(a) - rank(b));
  const active = tab && groups[tab] ? tab : categories[0];
  const list = groups[active] || [];
  const plan = list.find((p) => p.id === picked[active]) || list.find((p) => p.recommended) || list[0];

  return (
    <>
      <SEO
        title={`Pricing & Packages | ${COMPANY.legalName}`}
        description={`Transparent web design, mobile app, and custom software packages in Kenya from ${COMPANY.legalName}. Clear proposals and corporate invoicing.`}
        url="/pricing"
        image="/ncs.png"
        keywords={['web design cost Kenya', 'app development pricing Nairobi', 'website packages Kenya', 'software development cost', 'Nexora pricing']}
        breadcrumbs={[{ name: 'Home', item: '/' }, { name: 'Pricing', item: '/pricing' }]}
        schema={{
          '@context': 'https://schema.org',
          '@type': 'OfferCatalog',
          name: `${COMPANY.legalName} Software, Web & Branding Packages`,
          provider: { '@id': `${COMPANY.siteUrl}/#organization` },
          itemListElement: plans.map((p) => ({
            '@type': 'Offer',
            name: `${p.plan} (${p.category})`,
            description: Array.isArray(p.features) ? p.features.join(', ') : p.category,
            priceCurrency: 'KES',
            ...(toNumber(p.price) ? { price: String(toNumber(p.price)) } : {}),
            availability: 'https://schema.org/InStock',
            seller: { '@id': `${COMPANY.siteUrl}/#organization` },
            itemOffered: { '@type': 'Service', name: p.plan, serviceType: p.category },
          })),
        }}
      />
      <PageHero title={['Know the price', 'before you call']} view="lake" />

      <section className="wrap pt-[clamp(56px,7vw,100px)]">
        {loading ? (
          <Loader label="Loading prices" />
        ) : plan ? (
          <>
            <div role="tablist" aria-label="Pricing categories" className="no-bar -mx-[var(--gut)] flex gap-x-8 overflow-x-auto px-[var(--gut)] md:mx-0 md:flex-wrap md:justify-center md:gap-x-10 md:gap-y-4 md:px-0 text-[clamp(1.35rem,2.4vw,2.2rem)]">
              {categories.map((c) => (
                <button key={c} type="button" role="tab" aria-selected={c === active} onClick={() => setTab(c)} className="opt min-h-[44px] flex-none">{nameOf(c)}</button>
              ))}
            </div>
            <Plans key={active} list={list} plan={plan} onPick={(p) => setPicked((s) => ({ ...s, [active]: p.id }))} />
          </>
        ) : (
          <div className="py-10 text-center">
            <h2 className="t-2">Prices did not load</h2>
            <p className="mx-auto mt-3 max-w-[44ch] text-muted">Reload the page to try again, or tell us what you need and we will send a price.</p>
            <Pill to="/start" className="mt-7">Describe your project</Pill>
          </div>
        )}
      </section>

      {plan && <Split key={plan.id} plan={plan} need={TABS.find(([re]) => re.test(active))?.[2]} />}

      <section className="wrap sec grid gap-10 md:grid-cols-[1fr_2fr]">
        <Lines lines={['Before', 'you ask']} />
        <QuestionList items={QUESTIONS} />
      </section>
    </>
  );
};

export default Pricing;
