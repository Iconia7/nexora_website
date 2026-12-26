import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion as Motion, useMotionValue, useSpring } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { fetchProjects, resolveMediaUrl } from '../api';
import SEO from '../components/SEO';
import { Pill } from '../components/site/Buttons';
import { Lines } from '../components/site/Motion';
import PageHero from '../components/site/PageHero';
import Shape from '../components/site/Reveal';
import { GITHUB_URL, WORK, shortTitle, withProjects } from '../config/site';
import { useCompany } from '../context/CompanyContext';

/** Titles as a plain list; the picture appears beside the pointer. */
const MoreWork = ({ projects }) => {
  const [on, setOn] = useState(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 26 });
  const sy = useSpring(y, { stiffness: 220, damping: 26 });

  return (
    <section
      className="wrap relative"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        x.set(Math.min(e.clientX - r.left + 30, r.width - 400));
        y.set(e.clientY - r.top - 130);
      }}
      onPointerLeave={() => setOn(null)}
    >
      <Lines lines={['More of our work']} />
      <ul className="rows rows-end mt-10">
        {projects.map((p) => (
          <li key={p.id}>
            <Link
              to={`/projects/${p.id}`}
              onPointerEnter={(e) => setOn(e.pointerType === 'mouse' ? p : null)}
              className="group/row flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 py-7"
            >
              <span className="t-2 transition-transform duration-500 ease-build group-hover/row:translate-x-4">{shortTitle(p.title)}</span>
              <span className="text-muted">{p.categories?.[0]}</span>
            </Link>
          </li>
        ))}
      </ul>
      <Motion.div
        aria-hidden="true"
        style={{ x: sx, y: sy }}
        animate={{ clipPath: on ? 'inset(0% 0% 0% 0%)' : 'inset(100% 0% 0% 0%)' }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="cut-tr-in pointer-events-none absolute left-0 top-0 z-10 hidden h-[240px] w-[380px] overflow-hidden bg-panel md:block"
      >
        {projects.map((p) => (
          <img key={p.id} src={resolveMediaUrl(p.image)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-opacity duration-300" style={{ opacity: on?.id === p.id ? 1 : 0 }} />
        ))}
      </Motion.div>
    </section>
  );
};

const Projects = () => {
  const { company: COMPANY } = useCompany();
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    fetchProjects().then((r) => setProjects(r.data || [])).catch((err) => console.error('Error fetching projects:', err));
  }, []);

  const [mbizna, dita, kadi, keja] = useMemo(() => withProjects(projects), [projects]);
  const others = projects.filter((p) => !WORK.some((w) => w.match.test(p.title)));
  const go = (w) => w.id && <Pill to={`/projects/${w.id}`} className="mt-6">Read the story<span className="sr-only"> of {w.name}</span></Pill>;

  return (
    <>
      <SEO
        title={`Project Portfolio | Software, Web & Mobile Case Studies | ${COMPANY.legalName}`}
        description={`Explore ${COMPANY.legalName}'s portfolio of custom software, mobile apps, and high-performance websites built for businesses in Kenya and globally.`}
        url="/projects"
        image="/ncs.png"
        keywords={['Nexora portfolio', 'web development projects Kenya', 'mobile app case studies Nairobi', 'M-Pesa POS Kenya', 'software company portfolio Kenya']}
        breadcrumbs={[{ name: 'Home', item: '/' }, { name: 'Projects', item: '/projects' }]}
        schema={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: `${COMPANY.legalName} Portfolio`,
          url: `${COMPANY.siteUrl}/projects`,
          hasPart: projects.map((p) => ({ '@type': 'CreativeWork', name: p.title, url: `${COMPANY.siteUrl}/projects/${p.id}` })),
        }}
      />
      <PageHero title={['Things we made', 'that people use']} view="sign" />

      <div className="space-y-[clamp(80px,10vw,150px)] py-[clamp(72px,9vw,130px)]">
        <section>
          <Shape src={mbizna.live} backup={mbizna.image} alt="M-Bizna point of sale" shape="cut-tr" from="left" position={mbizna.wide} className="mr-[var(--gut)] aspect-[4/3] md:aspect-[2/1]" />
          <div className="wrap mt-8 grid gap-6 md:grid-cols-[1.2fr_1fr]">
            <Lines lines={[mbizna.name]} className="t-hero" />
            <div className="md:pt-4"><p className="copy">{mbizna.short}</p>{go(mbizna)}</div>
          </div>
        </section>

        <section className="grid items-center gap-8 md:grid-cols-[1fr_0.95fr] md:gap-[5vw]">
          <div className="order-2 px-[var(--gut)] md:order-1">
            <Lines lines={[dita.name]} className="t-hero" />
            <p className="copy mt-4 !max-w-[36ch]">{dita.short}</p>{go(dita)}
          </div>
          <Shape src={dita.live} backup={dita.image} alt="DITA student app" shape="cut-bl" from="right" position={dita.focus} className="order-1 ml-[var(--gut)] aspect-square md:order-2 md:ml-0" />
        </section>

        <section className="grid items-center gap-8 md:grid-cols-[1.7fr_1fr] md:gap-[4.5vw]">
          <Shape src={kadi.live} backup={kadi.image} alt="Kadi KE card game" shape="cut-tr" from="left" className="mr-[var(--gut)] aspect-[2/1] md:mr-0" />
          <div className="px-[var(--gut)] md:pl-0">
            <Lines lines={[kadi.name]} />
            <p className="copy mt-4">{kadi.short}</p>{go(kadi)}
          </div>
        </section>

        <section className="wrap">
          <Shape src={keja.live} backup={keja.image} alt="Keja Hunter house hunting app" shape="cut-tl-in" position={keja.focus} className="aspect-[4/3] md:aspect-[2.1/1]" />
          <div className="mt-8 grid gap-4 md:grid-cols-[1.2fr_1fr]">
            <Lines lines={[keja.name]} className="t-hero" />
            <div className="md:pt-4"><p className="copy">{keja.short}</p>{go(keja)}</div>
          </div>
        </section>

        {others.length > 0 && <MoreWork projects={others} />}

        <div className="wrap">
          <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="group/git flex items-center justify-between gap-6 border-y border-line py-8">
            <span className="t-3">Prefer to read the code? It is on GitHub.</span>
            <span className="grid h-14 w-14 flex-none place-items-center rounded-full bg-inv text-inv-ink transition-transform duration-500 ease-build group-hover/git:rotate-45"><ArrowUpRight size={20} /></span>
          </a>
        </div>
      </div>
    </>
  );
};

export default Projects;
