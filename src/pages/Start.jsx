import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion as Motion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import SEO from '../components/SEO';
import EnquiryForm from '../components/site/EnquiryForm';
import { Count } from '../components/site/Motion';
import PageHero from '../components/site/PageHero';
import { useCompany } from '../context/CompanyContext';
import usePrices from '../hooks/usePrices';

const NEEDS = [
  { key: 'website', label: 'A website', say: 'a website' },
  { key: 'app', label: 'An app', say: 'an app' },
  { key: 'system', label: 'A business system', say: 'a business system' },
  { key: 'brand', label: 'A brand', say: 'a brand' },
  { key: 'design', label: 'A design', say: 'a design' },
];
const JOBS = [
  { key: 'mpesa', label: 'Take M-Pesa', say: 'takes M-Pesa' },
  { key: 'book', label: 'Take bookings', say: 'takes bookings' },
  { key: 'leads', label: 'Win enquiries', say: 'wins enquiries' },
  { key: 'sales', label: 'Track sales', say: 'tracks sales' },
  { key: 'offline', label: 'Work offline', say: 'works offline' },
];
const BUDGETS = [
  { key: 'b1', label: 'Under 50,000', max: 50000 },
  { key: 'b2', label: '50,000 to 120,000', max: 120000 },
  { key: 'b3', label: '120,000 to 250,000', max: 250000 },
  { key: 'b4', label: 'Over 250,000', max: Infinity },
  { key: 'b5', label: 'Not sure yet' },
];
const TIMES = [
  { key: 't1', label: 'As soon as possible', say: 'as soon as possible' },
  { key: 't2', label: 'In 1 to 3 months', say: 'in 1 to 3 months' },
  { key: 't3', label: 'In 3 to 6 months', say: 'in 3 to 6 months' },
  { key: 't4', label: 'No rush', say: 'whenever it is ready' },
];

const list = (parts) => (parts.length < 2 ? parts.join('') : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`);

/** The cheapest plan that does what was asked. */
const closest = (plans, jobs) => {
  let at = 0;
  if (jobs.includes('mpesa')) at = Math.max(at, plans.findIndex((p) => (p.features || []).some((f) => /m-?pesa/i.test(f))));
  if (jobs.length > 2) at = Math.max(at, plans.findIndex((p) => p.recommended));
  return plans[at];
};

const Question = ({ label, options, value, onPick, big }) => {
  const on = (key) => (Array.isArray(value) ? value.includes(key) : value === key);
  return (
    <fieldset className="border-t border-line py-9">
      <legend className="float-left mb-4 w-full text-muted">{label}</legend>
      <div className={`clear-both flex flex-wrap gap-x-7 gap-y-1 sm:gap-x-8 sm:gap-y-3 ${big ? 'text-[clamp(1.7rem,3.2vw,3rem)]' : 'text-[clamp(1.25rem,1.9vw,1.75rem)]'}`}>
        {options.map((o) => (
          <button key={o.key} type="button" aria-pressed={on(o.key)} onClick={() => onPick(o.key)} className="opt min-h-[44px]">{o.label}</button>
        ))}
      </div>
    </fieldset>
  );
};

/** Swaps one phrase of the sentence for another, like a split-flap board. */
const Phrase = ({ children }) => (
  <AnimatePresence mode="popLayout" initial={false}>
    <Motion.span
      key={children}
      initial={{ opacity: 0, y: '0.6em' }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: '-0.6em' }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="inline-block text-accent"
    >
      {children}
    </Motion.span>
  </AnimatePresence>
);

const Start = () => {
  const { company: COMPANY } = useCompany();
  const { plansFor, from } = usePrices();
  const [params] = useSearchParams();
  const asked = params.get('plan');
  const [need, setNeed] = useState(NEEDS.some((n) => n.key === params.get('need')) ? params.get('need') : 'website');
  const [jobs, setJobs] = useState([]);
  const [budget, setBudget] = useState(null);
  const [time, setTime] = useState(null);

  const n = NEEDS.find((x) => x.key === need);
  const canDo = need !== 'brand' && need !== 'design';
  const doing = canDo ? list(JOBS.filter((j) => jobs.includes(j.key)).map((j) => j.say)) : '';
  const when = TIMES.find((t) => t.key === time)?.say;
  const plans = plansFor(need);
  const chosen = asked && !jobs.length ? plans.find((p) => p.plan === asked) : null;
  const plan = chosen || closest(plans, canDo ? jobs : []);
  const price = plan?.amount ?? from(need);
  const planName = plan?.plan || n.label.replace(/^An? /, '').replace(/^./, (c) => c.toUpperCase());
  const max = BUDGETS.find((b) => b.key === budget)?.max;

  const sentence = `I need ${n.say}${doing ? ` that ${doing}` : ''}${when ? `, live ${when}` : ''}.`;
  const compose = (extra) =>
    [sentence, `Closest plan: ${planName}, from KES ${price?.toLocaleString('en-KE')}.`, budget && `Budget: ${BUDGETS.find((b) => b.key === budget).label} shillings.`, extra].filter(Boolean).join('\n');

  return (
    <>
      <SEO
        title={`Start a Project | ${COMPANY.legalName}`}
        description={`Tell ${COMPANY.legalName} what you want to build and see a starting price as you choose. You get a reply within one business day.`}
        url="/start"
        breadcrumbs={[{ name: 'Home', item: '/' }, { name: 'Start a project', item: '/start' }]}
      />
      <PageHero title={['Tell us what you', 'want to build']} text="It takes about a minute. The price updates as you choose." view="garden" />

      <div className="grid gap-10 pb-[clamp(72px,9vw,130px)] pt-[clamp(48px,6vw,90px)] lg:grid-cols-[1.28fr_1fr] lg:gap-x-[5vw] lg:gap-y-0">
        <div className="px-[var(--gut)] lg:pr-0">
          <Question big label="What do you need?" options={NEEDS} value={need} onPick={setNeed} />
          {canDo && (
            <Question label="What should it do? Choose as many as you like." options={JOBS} value={jobs} onPick={(k) => setJobs((s) => (s.includes(k) ? s.filter((x) => x !== k) : [...s, k]))} />
          )}
          <Question label="What can you spend, in shillings?" options={BUDGETS} value={budget} onPick={setBudget} />
          <Question label="When do you need it?" options={TIMES} value={time} onPick={setTime} />
          {/* On phones the price travels with the questions */}
          <a href="#send" className="glass sticky bottom-3 z-20 flex items-center justify-between gap-4 rounded-[22px] border border-line py-3 pl-5 pr-3 lg:hidden">
            <span>
              <span className="block text-[0.9rem]">Closest plan: {planName}</span>
              <span className="t-3 block">From KES <Count to={price} /></span>
            </span>
            <span className="grid h-12 w-12 flex-none place-items-center rounded-full bg-inv text-inv-ink"><ArrowDown size={20} aria-hidden="true" /></span>
            <span className="sr-only">Go to your details</span>
          </a>
        </div>

        <div id="send" className="scroll-mt-6 px-[var(--gut)] max-lg:order-3 lg:col-start-1 lg:pr-0">
          <div className="border-t border-line pt-9">
            <EnquiryForm source="Start a Project Page" service={`Start a project: ${n.label}`} messageLabel="Anything else we should know?" messageOptional submitLabel="Send my project" compose={compose} whatsapp />
          </div>
        </div>

        <aside className="max-lg:order-2 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <div className="cut-tl ml-[var(--gut)] bg-panel pb-12 pl-[clamp(36px,5vw,74px)] pr-[var(--gut)] pt-[clamp(56px,8vw,120px)] lg:sticky lg:top-28 lg:ml-0">
            <p className="t-2 lg:min-h-[4.5em] !text-[clamp(1.6rem,2.5vw,2.4rem)]" aria-hidden="true">
              I need <Phrase>{n.say}</Phrase>
              {doing && <> that <Phrase>{doing}</Phrase></>}
              {when && <>, live <Phrase>{when}</Phrase></>}.
            </p>
            <p className="sr-only" aria-live="polite">{sentence}</p>
            <div className="mt-8 border-t border-line pt-7">
              <p className="text-muted">Closest plan: {planName}</p>
              <p className="t-2 mt-1">From KES <Count to={price} /></p>
              <p className="mt-3 lg:min-h-[3.2em]">
                {max === undefined ? '' : price <= max ? 'This fits the budget you chose.' : 'This is more than the budget you chose. Send it anyway, and we will suggest what to build first.'}
              </p>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
};

export default Start;
