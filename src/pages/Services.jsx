import React, { useEffect, useState } from 'react';
import { fetchFAQs, fetchServices } from '../api';
import SEO from '../components/SEO';
import { Ring } from '../components/site/Buttons';
import { Lines } from '../components/site/Motion';
import PageHero from '../components/site/PageHero';
import QuestionList from '../components/site/QuestionList';
import Shape from '../components/site/Reveal';
import { SERVICES, servicePath } from '../config/site';
import { useCompany } from '../context/CompanyContext';
import usePrices, { kes } from '../hooks/usePrices';

const LEFT = ['cut-tr', 'cut-br', 'cut-tr'];
const RIGHT = ['cut-tl', 'cut-bl', 'cut-tl'];

const Services = () => {
  const { company: COMPANY } = useCompany();
  const { from } = usePrices();
  const [live, setLive] = useState([]);
  const [faqs, setFaqs] = useState([]);

  useEffect(() => {
    fetchServices().then((r) => setLive(r.data || [])).catch((err) => console.error('Error fetching services:', err));
    fetchFAQs().then((r) => setFaqs(r.data || [])).catch(() => {});
  }, []);

  const others = live.filter((l) => !SERVICES.some((s) => s.match?.test(l.title)));

  return (
    <>
      <SEO
        title={`Software Development & Digital Services | ${COMPANY.legalName}`}
        description={`${COMPANY.legalName} builds websites, mobile apps, business systems, UI/UX design and brand identity for companies in Kenya, with M-Pesa built in.`}
        url="/services"
        image="/ncs.png"
        keywords={['web development services Kenya', 'mobile app developers Nairobi', 'custom software Kenya', 'UI UX design Kenya', 'M-Pesa integration services']}
        breadcrumbs={[{ name: 'Home', item: '/' }, { name: 'Services', item: '/services' }]}
        schema={{
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          itemListElement: SERVICES.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.title, description: s.text, url: `${COMPANY.siteUrl}${servicePath(s, live)}` })),
        }}
      />
      <PageHero title={['Tell us the job.', 'We build the tool.']} view="garden" />

      <div className="space-y-[clamp(72px,9vw,130px)] py-[clamp(72px,9vw,130px)]">
        {SERVICES.map((s, i) => {
          const flip = i % 2 === 1;
          const price = s.price ? from(s.price) : null;
          return (
            <section key={s.slug} className="grid items-center gap-8 md:grid-cols-2 md:gap-[5.5vw]">
              <Shape
                src={s.image}
                shape={(flip ? RIGHT : LEFT)[i >> 1]}
                from={flip ? 'right' : 'left'}
                className={`aspect-[5/4.4] ${flip ? 'ml-[var(--gut)] md:order-2 md:ml-0' : 'mr-[var(--gut)] md:mr-0'}`}
              />
              <div className={flip ? 'px-[var(--gut)] md:pr-0' : 'px-[var(--gut)] md:pl-0'}>
                <Lines lines={[s.title]} />
                <p className="copy mt-4">{s.text}</p>
                <ul className="rows mt-7">
                  {s.points.map((p) => <li key={p} className="py-4">{p}</li>)}
                </ul>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                  <p className="t-3">{price ? `From ${kes(price)}` : 'Quoted per project'}</p>
                  <Ring to={servicePath(s, live)}>See how it works<span className="sr-only">: {s.title}</span></Ring>
                </div>
              </div>
            </section>
          );
        })}

        {others.length > 0 && (
          <div className="wrap">
            <ul className="rows rows-end">
              {others.map((s) => (
                <li key={s.id} className="flex flex-wrap items-center justify-between gap-4 py-8">
                  <h2 className="t-3">We also do {s.title.toLowerCase()}</h2>
                  <Ring to={`/services/${s.id}`}>See how it works</Ring>
                </li>
              ))}
            </ul>
          </div>
        )}

        {faqs.length > 0 && (
          <section className="wrap grid gap-10 md:grid-cols-[1fr_2fr]">
            <Lines lines={['Before', 'you ask']} />
            <QuestionList items={faqs.map((f) => ({ q: f.question, a: f.answer }))} />
          </section>
        )}
      </div>
    </>
  );
};

export default Services;
