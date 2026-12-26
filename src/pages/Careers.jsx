import React, { useEffect, useId, useRef, useState } from 'react';
import ReCAPTCHA from 'react-google-recaptcha';
import toast from 'react-hot-toast';
import { fetchBenefits, fetchJobs, submitJobApplication } from '../api';
import SEO from '../components/SEO';
import { Pill } from '../components/site/Buttons';
import Dialog from '../components/site/Dialog';
import { Lines } from '../components/site/Motion';
import PageHero from '../components/site/PageHero';
import Shape from '../components/site/Reveal';
import { PHOTOS } from '../config/photos';
import { useCompany } from '../context/CompanyContext';
import { useTheme } from '../context/ThemeContext';

const REASONS = [
  { id: 1, title: 'Work people use', description: 'Production software and payment systems that businesses open every day.' },
  { id: 2, title: 'Work from where you do it best', description: 'Thika, Nairobi or home. We look at what you finish.' },
  { id: 3, title: 'Room to grow', description: 'A mentor from day one, and your own part of the system to lead.' },
];
const GENERAL = 'General Application';
const EMPTY = { name: '', email: '', link: '', message: '' };

const ApplyForm = ({ position, onClose }) => {
  const id = useId();
  const { theme } = useTheme();
  const captcha = useRef(null);
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState('idle');
  const set = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!captcha.current?.getValue()) {
      toast.error('Tick the box to show you are not a robot.');
      return;
    }
    setStatus('loading');
    try {
      await submitJobApplication({ position, name: form.name, email: form.email, portfolio_link: form.link, message: form.message });
      setStatus('sent');
    } catch (err) {
      console.error('Error sending application:', err);
      setStatus('error');
      captcha.current?.reset();
    }
  };

  if (status === 'sent') {
    return (
      <div role="status" className="p-7 pr-20 sm:p-10">
        <h2 className="t-2">Application sent</h2>
        <p className="copy mt-3">We read every application ourselves and will write to {form.email}.</p>
        <Pill onClick={onClose} className="mt-7">Close</Pill>
      </div>
    );
  }

  const field = (name, label, props) => (
    <div>
      <label className="label" htmlFor={`${id}-${name}`}>{label}</label>
      <input id={`${id}-${name}`} name={name} value={form[name]} onChange={set} required className="input" {...props} />
    </div>
  );

  return (
    <form onSubmit={submit} className="space-y-5 p-6 pt-8 sm:p-10">
      <h2 className="t-2 pr-14">{position === GENERAL ? 'Send us your work' : position}</h2>
      {field('name', 'Your name', { autoComplete: 'name' })}
      {field('email', 'Email', { type: 'email', autoComplete: 'email' })}
      {field('link', 'Link to your CV or work', { inputMode: 'url', placeholder: 'LinkedIn, GitHub or Google Drive' })}
      <div>
        <label className="label" htmlFor={`${id}-message`}>What have you worked on? (optional)</label>
        <textarea id={`${id}-message`} name="message" rows={3} value={form.message} onChange={set} className="input" />
      </div>
      <div className="min-h-[78px] overflow-x-auto">
        <ReCAPTCHA key={theme} ref={captcha} sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY} theme={theme} />
      </div>
      {status === 'error' && <p role="alert" className="font-semibold text-accent">Your application did not go through. Try again in a moment.</p>}
      <Pill type="submit" busy={status === 'loading'} disabled={status === 'loading'}>{status === 'loading' ? 'Sending' : 'Send application'}</Pill>
    </form>
  );
};

const Careers = () => {
  const { company: COMPANY } = useCompany();
  const [jobs, setJobs] = useState([]);
  const [reasons, setReasons] = useState(REASONS);
  const [ready, setReady] = useState(false);
  const [position, setPosition] = useState('');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    Promise.all([fetchJobs(), fetchBenefits()])
      .then(([j, b]) => {
        setJobs(j.data || []);
        if (b.data?.length) setReasons(b.data);
      })
      .catch((err) => console.error('Error fetching careers data:', err))
      .finally(() => setReady(true));
  }, []);

  const apply = (title) => {
    setPosition(title);
    setOpen(true);
  };

  return (
    <>
      <SEO
        title={`Careers & Tech Jobs in Kenya | ${COMPANY.legalName}`}
        description={`Explore software engineering, Flutter, web development, and UI/UX design careers at ${COMPANY.legalName} in Kenya.`}
        url="/careers"
        keywords={[
          'tech jobs Kenya',
          'software engineering jobs Nairobi',
          'web developer vacancies Kenya',
          'Nexora Creative Solutions Ltd careers',
        ]}
        breadcrumbs={[
          { name: 'Home', item: '/' },
          { name: 'Careers', item: '/careers' },
        ]}
        schema={jobs.map((job) => ({
          '@context': 'https://schema.org',
          '@type': 'JobPosting',
          title: job.title,
          description: `${job.title} (${job.job_type || 'Full-time'}, ${job.experience || 'Experienced'}) at ${COMPANY.legalName} in ${job.location || 'Kenya'}.`,
          employmentType: (job.job_type || '').toLowerCase().includes('part')
            ? 'PART_TIME'
            : (job.job_type || '').toLowerCase().includes('contract')
              ? 'CONTRACTOR'
              : 'FULL_TIME',
          hiringOrganization: {
            '@type': 'Organization',
            '@id': `${COMPANY.siteUrl}/#organization`,
            name: COMPANY.legalName,
            sameAs: COMPANY.siteUrl,
            logo: `${COMPANY.siteUrl}/icon-512.png`,
          },
          jobLocation: {
            '@type': 'Place',
            address: {
              '@type': 'PostalAddress',
              addressLocality: job.location || 'Thika / Nairobi',
              addressCountry: 'KE',
            },
          },
        }))}
      />
      <PageHero title={['Build products', 'that matter']} view="sign" />

      <section className="sec grid items-center gap-12 md:grid-cols-2 md:gap-[6vw]">
        <dl className="rows rows-end order-2 mx-[var(--gut)] md:order-1 md:mr-0">
          {reasons.map((r) => (
            <div key={r.id} className="py-7">
              <dt className="t-3">{r.title}</dt>
              <dd className="copy mt-2">{r.description}</dd>
            </div>
          ))}
        </dl>
        <Shape src={PHOTOS.careers} alt="A team planning around a table while one person draws on a whiteboard" shape="cut-tl" from="right" className="order-1 ml-[var(--gut)] aspect-square md:order-2 md:ml-0" />
      </section>

      <section className="sec wrap rounded-tr-[clamp(90px,15vw,230px)] bg-panel">
        <Lines lines={['Open roles']} />
        <ul className="rows rows-end mt-10 [&>*]:!border-hair">
          {jobs.map((job) => (
            <li key={job.id} className="flex flex-col gap-5 py-7 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="t-3">{job.title}</h3>
                <p className="mt-1 text-muted">{[job.job_type || job.type, job.location, job.experience || job.exp].filter(Boolean).join(', ')}</p>
              </div>
              <Pill onClick={() => apply(job.title)} className="self-start">Apply</Pill>
            </li>
          ))}
          {ready && (
            <li className="flex flex-col gap-5 py-7 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="t-3">{jobs.length ? 'None of these fit?' : 'No open roles right now'}</h3>
                <p className="copy mt-1">We always like to hear from strong engineers and designers. Send us your work and we will keep it on file.</p>
              </div>
              <Pill onClick={() => apply(GENERAL)} className="self-start sm:self-auto">Send a general application</Pill>
            </li>
          )}
        </ul>
      </section>
      <div className="h-[clamp(48px,7vw,110px)]" />

      <Dialog open={open} onClose={() => setOpen(false)} label={`Apply: ${position}`}>
        <ApplyForm position={position} onClose={() => setOpen(false)} />
      </Dialog>
    </>
  );
};

export default Careers;
