import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { motion as Motion } from 'framer-motion';
import { Check, Phone } from 'lucide-react';
import { fetchServiceById } from '../api';
import Loader from '../components/Loader';
import SEO from '../components/SEO';
import { Pill, Ring } from '../components/site/Buttons';
import EnquiryForm from '../components/site/EnquiryForm';
import { Lines } from '../components/site/Motion';
import PageHero from '../components/site/PageHero';
import QuestionList from '../components/site/QuestionList';
import Shape from '../components/site/Reveal';
import Steps from '../components/site/Steps';
import { PHOTOS } from '../config/photos';
import { SERVICES } from '../config/site';
import { useCompany } from '../context/CompanyContext';
import usePrices, { kes } from '../hooks/usePrices';

const ServiceDetails = () => {
  const { company: COMPANY } = useCompany();
  const { id } = useParams();
  const { from } = usePrices();
  const [loaded, setLoaded] = useState({ id: null, live: null });
  const bySlug = SERVICES.find((s) => s.slug === id);
  const loading = !bySlug && loaded.id !== id;

  useEffect(() => {
    if (bySlug) return undefined;
    let active = true;
    fetchServiceById(id)
      .then((res) => active && setLoaded({ id, live: res.data }))
      .catch((err) => {
        console.error('Error fetching service details:', err);
        if (active) setLoaded({ id, live: null });
      });
    return () => {
      active = false;
    };
  }, [id, bySlug]);

  if (loading) return <div className="pt-40"><Loader /></div>;

  const live = bySlug ? null : loaded.live;
  const s = bySlug || SERVICES.find((x) => x.match?.test(live?.title || ''));

  if (!s && !live) {
    return (
      <PageHero title="We could not find that service" text="It may have moved, or the address has a typing mistake." view="lake">
        <Pill to="/services">See all services</Pill>
      </PageHero>
    );
  }

  const title = live?.title || s.title;
  const price = s?.price ? from(s.price) : null;
  const gets = s?.gets || s?.points || live.includes || [];
  const details = (live?.expertise || []).map((e) => ({ q: e.title, a: e.text }));

  return (
    <>
      <SEO
        title={`${title} | ${COMPANY.legalName}`}
        description={s?.text ? `${s.text} ${title} in Kenya by ${COMPANY.legalName}.` : live.description}
        url={`/services/${id}`}
        image="/ncs.png"
        breadcrumbs={[{ name: 'Home', item: '/' }, { name: 'Services', item: '/services' }, { name: title, item: `/services/${id}` }]}
        schema={{
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: title,
          description: live?.description || s.text,
          provider: { '@type': 'ProfessionalService', name: COMPANY.legalName, url: COMPANY.siteUrl },
          areaServed: 'Kenya',
        }}
      />
      <PageHero title={s?.headline || title} text={price ? `From ${kes(price)}, live in the time we agree in writing.` : 'We quote each project after a short talk, and put the price in writing.'} view="sign" />

      <section className="wrap sec grid gap-10 md:grid-cols-[1fr_2fr]">
        <Lines lines={['What', 'you get']} />
        <ul className="grid content-start gap-x-10 sm:grid-cols-2">
          {gets.map((g, i) => (
            <li key={g} className="flex gap-3.5 border-t border-line py-5">
              {/* Each tick is drawn in turn */}
              <Motion.span className="mt-1 flex-none text-accent" initial={{ clipPath: 'inset(0 100% 0 0)' }} whileInView={{ clipPath: 'inset(0 0% 0 0)' }} viewport={{ once: true }} transition={{ duration: 0.4, delay: 0.15 + i * 0.09 }}>
                <Check size={18} strokeWidth={2} />
              </Motion.span>
              {g}
            </li>
          ))}
        </ul>
      </section>

      <section className="grid items-center gap-9 md:grid-cols-[1.15fr_1fr] md:gap-[5vw]">
        <Shape src={PHOTOS.serviceTeam} alt="Two Nexora developers working on the same screen" shape="cut-tr" from="left" className="mr-[var(--gut)] aspect-[4/3] md:mr-0" />
        <div className="px-[var(--gut)] md:pl-0">
          <Lines lines={['Built by people', 'you can talk to']} className="t-2" />
          <p className="copy mt-5">You speak to the developers building your project. They show you a working version every week, so nothing at the end is a surprise.</p>
          <Ring to="/team" className="mt-6">Meet the team</Ring>
        </div>
      </section>

      {details.length > 0 && (
        <section className="wrap grid gap-10 pt-[clamp(72px,9vw,130px)] md:grid-cols-[1fr_2fr]">
          <Lines lines={['The', 'details']} />
          <QuestionList items={details} />
        </section>
      )}

      <section className="pt-[clamp(72px,9vw,130px)]">
        <div className="wrap pb-12"><Lines lines={[s?.built || 'How the work runs']} /></div>
        <Steps />
      </section>

      <section className="wrap sec grid gap-12 md:grid-cols-[1fr_1.2fr]">
        <div>
          <h2 className="t-1">Get a price for {s?.noun || 'your project'}</h2>
          <p className="copy mt-5">Tell us about your project and we will reply within one business day.</p>
          <Ring href={COMPANY.phoneHref} icon={Phone} className="mt-6">Call {COMPANY.phone}</Ring>
        </div>
        <EnquiryForm key={id} source="Service Details Page" service={title} messageLabel={s?.ask || 'What do you need?'} submitLabel="Request a quote" />
      </section>
    </>
  );
};

export default ServiceDetails;
