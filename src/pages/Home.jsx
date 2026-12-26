import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion as Motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { fetchProjects, fetchServices, fetchTestimonials } from '../api';
import SEO from '../components/SEO';
import { Ring } from '../components/site/Buttons';
import Founder from '../components/site/Founder';
import HomeHero from '../components/site/HomeHero';
import { Lines, Tilt } from '../components/site/Motion';
import Shape from '../components/site/Reveal';
import Steps from '../components/site/Steps';
import { SERVICES, servicePath, withProjectIds } from '../config/site';
import { useCompany } from '../context/CompanyContext';
import usePrices, { kes } from '../hooks/usePrices';

const CARDS = [
  { shape: 'cut-tr-in', box: 'w-[84vw] md:w-[54vw] md:max-w-[860px]', ratio: 'aspect-[4/3] md:aspect-[2/1]', drop: '' },
  { shape: 'cut-bl-in', box: 'w-[74vw] md:w-[33vw] md:max-w-[520px]', ratio: 'aspect-[4/3] md:aspect-[0.92]', drop: 'md:mt-[7.5vw]' },
];

const Products = ({ work }) => {
  const track = useRef(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const measure = () => {
    const el = track.current;
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
  };
  const go = (d) => track.current.scrollBy({ left: d * track.current.clientWidth * 0.6, behavior: 'smooth' });

  return (
    <section className="overflow-hidden pt-[clamp(56px,7vw,110px)]">
      <div className="wrap flex items-end justify-between gap-6">
        <Lines lines={['Products we', 'have built']} />
        <div className="hidden gap-3 pb-2 sm:flex">
          <button type="button" aria-label="Previous products" disabled={edge.start} onClick={() => go(-1)} className="round"><ArrowLeft size={20} /></button>
          <button type="button" aria-label="More products" disabled={edge.end} onClick={() => go(1)} className="round on"><ArrowRight size={20} /></button>
        </div>
      </div>
      <ul
        ref={track}
        onScroll={measure}
        className="no-bar mt-12 flex snap-x snap-mandatory gap-[clamp(16px,3.4vw,52px)] overflow-x-auto px-[var(--gut)] pb-[clamp(80px,9vw,140px)] pt-2"
        style={{ scrollPaddingInline: 'var(--gut)' }}
      >
        {work.map((w, i) => {
          const c = CARDS[i % 2];
          return (
            <li key={w.key} className={`flex-none snap-start ${c.box} ${c.drop}`}>
              <Link to={w.id ? `/projects/${w.id}` : '/projects'} className="block">
                <Tilt shape={c.shape}>
                  <Shape src={w.image} alt={`${w.name} on a phone`} shape={c.shape} className={c.ratio} position={w.wide || w.focus} from={i % 2 ? 'left' : 'up'} />
                </Tilt>
                <h3 className="t-3 mt-5">{w.name}</h3>
                <p className="mt-1 text-muted">{w.line}</p>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

const Needs = ({ live }) => {
  const { from } = usePrices();
  const [i, setI] = useState(0);
  const s = SERVICES[i];
  const price = s.price ? from(s.price) : null;

  return (
    <div className="wrap grid gap-10 pb-[clamp(72px,9vw,130px)] pt-[clamp(56px,6vw,90px)] md:grid-cols-[1fr_0.92fr] md:gap-[6vw]">
      <div>
        <h2 className="t-3 text-muted">What do you need?</h2>
        <ul className="mt-6 md:mt-9">
          {SERVICES.map((item, n) => (
            <li key={item.slug}>
              <button
                type="button"
                aria-pressed={n === i}
                onClick={() => setI(n)}
                onPointerEnter={(e) => e.pointerType === 'mouse' && setI(n)}
                className={`t-1 block origin-left py-[0.12em] text-left !text-[clamp(2.05rem,4.7vw,4.5rem)] transition-[color,transform] duration-500 ease-build ${n === i ? 'translate-x-0 text-accent md:translate-x-4' : 'hover:text-accent'}`}
              >
                {item.title}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="md:pt-10">
        <div className="cut-tr-in relative aspect-[5/4] overflow-hidden bg-panel-2">
          <AnimatePresence initial={false}>
            <Motion.img
              key={s.slug}
              src={s.image}
              alt=""
              initial={{ clipPath: 'inset(100% 0% 0% 0%)', scale: 1.12 }}
              animate={{ clipPath: 'inset(0% 0% 0% 0%)', scale: 1 }}
              exit={{ opacity: 0.99 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 h-full w-full bg-panel-2 object-cover"
            />
          </AnimatePresence>
        </div>
        <p className="mt-6 max-w-[48ch] md:min-h-[3.4em]" aria-live="polite">{s.text}</p>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <p className="t-3">{price ? `From ${kes(price)}` : 'Quoted per project'}</p>
          <Ring to={servicePath(s, live)}>See how it works</Ring>
        </div>
      </div>
    </div>
  );
};

const Home = () => {
  const { company: COMPANY } = useCompany();
  const [projects, setProjects] = useState([]);
  const [services, setServices] = useState([]);
  const [testimonials, setTestimonials] = useState([]);

  useEffect(() => {
    const load = (request, set) => request.then((res) => set(res.data || [])).catch((err) => console.error('Error fetching homepage data:', err));
    load(fetchProjects(), setProjects);
    load(fetchServices(), setServices);
    load(fetchTestimonials(), setTestimonials);
  }, []);

  const work = useMemo(() => withProjectIds(projects), [projects]);
  const quote = testimonials[0];

  return (
    <>
      <SEO
        title={`${COMPANY.legalName} | Web, App & Software Development Company in Kenya`}
        description={`${COMPANY.legalName} is a Kenyan private limited technology company in Thika & Nairobi delivering custom software, web and mobile applications, M-Pesa Daraja integrations, UI/UX design and digital branding.`}
        url="/"
        keywords={[
          'Nexora Creative Solutions Ltd', 'Nexora Creative Solutions', 'Nexora', 'Nexora Creatives',
          'Web Design Kenya', 'App Development Nairobi', 'Software Development Company Kenya',
          'M-Pesa Daraja API Integration', 'Digital Agency Thika', 'UI UX Design Kenya', 'Custom Software Kenya',
        ]}
        schema={{
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          '@id': `${COMPANY.siteUrl}/#webpage`,
          url: `${COMPANY.siteUrl}/`,
          name: `${COMPANY.legalName} | Web, App & Software Development Company in Kenya`,
          description: COMPANY.description,
          isPartOf: { '@id': `${COMPANY.siteUrl}/#website` },
          about: { '@id': `${COMPANY.siteUrl}/#organization` },
          inLanguage: 'en-KE',
          speakable: { '@type': 'SpeakableSpecification', cssSelector: ['h1', 'h2'] },
        }}
      />

      <HomeHero work={work} />
      <Products work={work} />

      <section className="bg-panel" style={{ borderTopRightRadius: 'clamp(110px, 21vw, 340px)' }}>
        <Needs live={services} />
        <div className="wrap pb-[clamp(44px,5vw,76px)]">
          <Lines lines={['From first talk', 'to launch day']} className="t-2 !text-[clamp(2.1rem,4.2vw,4rem)]" />
        </div>
        <div className="bg-bg"><Steps /></div>
      </section>

      {quote && (
        <figure className="wrap sec !pb-0">
          <blockquote className="t-2 max-w-[24ch] sm:max-w-[32ch]">{quote.text}</blockquote>
          <figcaption className="mt-6 text-muted">{[quote.name, quote.role, quote.company].filter(Boolean).join(', ')}</figcaption>
        </figure>
      )}

      <Founder />
    </>
  );
};

export default Home;
