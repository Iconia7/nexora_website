import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { fetchProjectById, fetchProjects, resolveMediaUrl } from '../api';
import Loader from '../components/Loader';
import SEO from '../components/SEO';
import { Pill, Ring } from '../components/site/Buttons';
import Dialog from '../components/site/Dialog';
import EnquiryForm from '../components/site/EnquiryForm';
import { Lines } from '../components/site/Motion';
import PageHero from '../components/site/PageHero';
import PayDemo from '../components/site/PayDemo';
import Shape from '../components/site/Reveal';
import { WORK, shortTitle } from '../config/site';
import { useCompany } from '../context/CompanyContext';

const LINKS = [
  ['live_url', 'Open the live site'],
  ['playstore_url', 'Get it on Google Play'],
  ['figma_url', 'See the Figma prototype'],
  ['social_url', 'See it on social media'],
  ['video_url', 'Watch the demo'],
];

const Part = ({ title, text }) =>
  text ? (
    <section className="grid gap-5 border-t border-line py-10 md:grid-cols-[1fr_2fr] md:py-14">
      <h2 className="t-2">{title}</h2>
      <p className="max-w-[68ch] whitespace-pre-line">{text.replace(/\r/g, '')}</p>
    </section>
  ) : null;

const ProjectDetails = () => {
  const { company: COMPANY } = useCompany();
  const { id } = useParams();
  const [state, setState] = useState({ id: null, project: null, others: [] });
  const [zoom, setZoom] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.all([fetchProjectById(id), fetchProjects().catch(() => ({ data: [] }))])
      .then(([detail, all]) => active && setState({ id, project: detail.data, others: (all.data || []).filter((p) => p.id !== detail.data.id).slice(0, 2) }))
      .catch((err) => {
        console.error('Error fetching project details:', err);
        if (active) setState({ id, project: null, others: [] });
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (state.id !== id) return <div className="pt-40"><Loader /></div>;

  const { project, others } = state;
  if (!project) {
    return (
      <PageHero title="We could not find that project" text="It may have moved, or the address has a typing mistake." view="lake">
        <Pill to="/projects">See all our work</Pill>
      </PageHero>
    );
  }

  const known = WORK.find((w) => w.match.test(project.title));
  const name = shortTitle(project.title);
  const image = resolveMediaUrl(project.image);
  const links = LINKS.filter(([key]) => project[key]);
  const facts = [['Client', project.client], ['Finished', project.date], ['Where', project.location], ['What we did', project.categories?.join(', ')]].filter(([, v]) => v);

  return (
    <>
      <SEO
        title={`${project.title} | Case Study | ${COMPANY.legalName}`}
        description={`Discover how ${COMPANY.legalName} built ${project.title}, featuring ${Array.isArray(project.tech_stack) ? project.tech_stack.join(', ') : 'modern software architecture'}.`}
        url={`/projects/${project.id}`}
        image={project.image ? resolveMediaUrl(project.image) : undefined}
        breadcrumbs={[{ name: 'Home', item: '/' }, { name: 'Projects', item: '/projects' }, { name: project.title, item: `/projects/${project.id}` }]}
        schema={{
          '@context': 'https://schema.org',
          '@type': 'CreativeWork',
          name: project.title,
          description: project.description || `Case study of ${project.title} by ${COMPANY.legalName}.`,
          author: { '@type': 'Organization', name: COMPANY.legalName, url: COMPANY.siteUrl },
        }}
      />
      <PageHero title={name} text={known?.lead} view="windows" size={name.length < 16 ? 't-hero' : 't-page'} narrow />

      {known?.story && (
        <section className="wrap grid gap-8 pt-[clamp(72px,9vw,130px)] md:grid-cols-[1.4fr_1fr] md:items-end">
          <Lines lines={known.story.title} />
          <div className="space-y-4 text-muted">{known.story.text.map((t) => <p key={t}>{t}</p>)}</div>
        </section>
      )}

      {(image || known) && (
        <Shape src={image} backup={known?.image} alt={`${name} in use`} shape="cut-tr" from="left" position={known?.wide || known?.focus} className="mr-[var(--gut)] mt-[clamp(56px,7vw,100px)] aspect-[4/3] md:aspect-[2/1]" />
      )}

      <div className="wrap py-[clamp(48px,6vw,90px)]">
        <dl className="mb-[clamp(48px,6vw,80px)] grid grid-cols-2 gap-x-8 gap-y-6 lg:grid-cols-4">
          {facts.map(([k, v]) => (
            <div key={k}><dt className="text-muted">{k}</dt><dd className="mt-1 font-semibold">{v}</dd></div>
          ))}
        </dl>
        {!known?.story && <Part title="What was wrong" text={project.challenge} />}
        <Part title="What we built" text={project.solution} />
        {project.tech_stack?.length > 0 && <Part title="Built with" text={project.tech_stack.join(', ')} />}
        {links.length > 0 && (
          <div className="flex flex-wrap gap-x-9 gap-y-4 border-t border-line pt-9">
            {links.map(([key, label]) => <Ring key={key} href={project[key]} icon={ArrowUpRight}>{label}</Ring>)}
          </div>
        )}
      </div>

      {known?.demo && <PayDemo />}

      {project.gallery?.length > 0 && (
        <section className="wrap pb-[clamp(48px,6vw,90px)]">
          <Lines lines={['A closer look']} />
          <div className="mt-9 grid gap-5 sm:grid-cols-2">
            {project.gallery.map((g, i) => (
              <button key={g.id ?? i} type="button" onClick={() => setZoom(g)} className="cursor-zoom-in text-left">
                <Shape src={resolveMediaUrl(g.image)} alt={g.caption || `${name}, picture ${i + 1}`} shape={i % 3 ? 'rounded-[18px]' : 'cut-tr-in'} className="aspect-[4/3]" />
                {g.caption && <span className="mt-2 block text-muted">{g.caption}</span>}
              </button>
            ))}
          </div>
        </section>
      )}

      {(project.impact || project.testimonial_text) && (
        <section className="wrap grid gap-10 py-[clamp(56px,8vw,120px)] md:grid-cols-[1fr_2fr]">
          <Lines lines={['What', 'changed']} />
          <div>
            {project.impact && <p className="t-3 max-w-[40em] whitespace-pre-line !leading-[1.45]">{project.impact.replace(/\r/g, '')}</p>}
            {project.testimonial_text && (
              <figure className="mt-10 border-t border-line pt-8">
                <blockquote className="max-w-[62ch]">“{project.testimonial_text}”</blockquote>
                {project.testimonial_author && <figcaption className="mt-3 text-muted">{project.testimonial_author}{project.client && !project.testimonial_author.includes(project.client) && `, ${project.client}`}</figcaption>}
              </figure>
            )}
          </div>
        </section>
      )}

      <section className="bg-panel">
        <div className="wrap grid gap-12 py-[clamp(64px,8vw,120px)] md:grid-cols-[1fr_1.2fr]">
          <div>
            <h2 className="t-1">Want something similar?</h2>
            <p className="copy mt-5">Tell us what you have in mind. You get a reply within one business day.</p>
          </div>
          <EnquiryForm key={id} source="Project Details Page" service={`Similar to: ${project.title}`} messageLabel="What would you change?" messageOptional compose={(m) => m || `Interested in a project similar to ${project.title}.`} />
        </div>
      </section>

      {others.length > 0 && (
        <section className="wrap sec">
          <Lines lines={['See next']} />
          <div className="mt-10 grid gap-8 md:grid-cols-2">
            {others.map((p, i) => (
              <Link key={p.id} to={`/projects/${p.id}`}>
                <Shape src={resolveMediaUrl(p.image)} backup={WORK.find((w) => w.match.test(p.title))?.image} shape={i ? 'cut-bl-in' : 'cut-tr-in'} className="aspect-[16/9]" />
                <h3 className="t-3 mt-4">{shortTitle(p.title)}</h3>
              </Link>
            ))}
          </div>
        </section>
      )}

      <Dialog open={!!zoom} onClose={() => setZoom(null)} label="Picture" wide>
        {zoom && <img src={resolveMediaUrl(zoom.image)} alt={zoom.caption || name} className="max-h-[90svh] w-full object-contain" />}
      </Dialog>
    </>
  );
};

export default ProjectDetails;
