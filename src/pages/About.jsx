import React from 'react';
import SEO from '../components/SEO';
import { Ring } from '../components/site/Buttons';
import Founder from '../components/site/Founder';
import { Lines, LitText } from '../components/site/Motion';
import PageHero from '../components/site/PageHero';
import Shape from '../components/site/Reveal';
import { PHOTOS } from '../config/photos';
import { useCompany } from '../context/CompanyContext';

const VALUES = [
  ['Integrity', 'Honest advice, clear prices and clear contracts, even when it means saying no.'],
  ['Engineering', 'Secure, tested code that keeps working long after launch.'],
  ['Partnership', 'We work inside your team and judge ourselves by your results.'],
  ['Practical ideas', 'New technology only where it helps you.'],
];

const About = () => {
  const { company: COMPANY } = useCompany();
  const office = COMPANY.registeredOffice;
  const facts = [
    ['Legal name', COMPANY.legalName],
    ['Registered', 'Kenya, under the Companies Act, 2015'],
    ['Office', `${office.line1}, ${office.line2} ${office.postal}`],
    ['Director', COMPANY.directors.map((d) => d.name).join(', ')],
  ];

  return (
    <>
      <SEO
        title={`About Us | ${COMPANY.legalName} | Technology Company in Kenya`}
        description={`Learn about ${COMPANY.legalName}, a Kenyan private limited company engineering scalable web platforms, fintech integrations and mobile apps for growing businesses.`}
        url="/about"
        image="/ncs.png"
        keywords={['about Nexora', 'Nexora Creative Solutions Ltd', 'software company Kenya', 'tech company Kenya', 'software engineers Nairobi']}
        breadcrumbs={[{ name: 'Home', item: '/' }, { name: 'About Us', item: '/about' }]}
        schema={{
          '@context': 'https://schema.org',
          '@type': 'AboutPage',
          name: `About ${COMPANY.legalName}`,
          description: COMPANY.description,
          url: `${COMPANY.siteUrl}/about`,
          mainEntity: { '@id': `${COMPANY.siteUrl}/#organization` },
        }}
      />
      <PageHero title={['A Kenyan company', 'that builds software', 'for Kenyan business']} view="wide" />

      <section className="sec wrap">
        <LitText className="t-1 max-w-[20em]">
          For more than five years we have designed and built digital products that people in Kenya open every day.
        </LitText>
        <div className="mt-10 grid gap-x-[5vw] gap-y-6 md:mt-14 md:grid-cols-[1fr_1fr_auto]">
          <p className="copy">We started in Thika and still work from here. We cover design, web, mobile and back-office systems.</p>
          <p className="copy">Our aim is to help businesses grow with software that is secure, simple to use and good to look at.</p>
          <Ring to="/team">Meet the team</Ring>
        </div>
      </section>

      <section className="grid grid-cols-[1.5fr_1fr] gap-3 pr-[var(--gut)] sm:gap-6">
        <Shape src={PHOTOS.aboutLeft} alt="A team laughing over laptops at a shared table" shape="cut-tr" className="h-[clamp(220px,36vw,560px)]" />
        <Shape src={PHOTOS.aboutRight} alt="A presentation in a long meeting room" shape="cut-bl-in" from="right" className="mt-10 h-[clamp(220px,36vw,560px)]" />
      </section>

      <section className="sec wrap grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-[5vw]">
        <Lines lines={['What we hold', 'ourselves to']} className="t-2" />
        <dl className="grid gap-x-10 sm:grid-cols-2">
          {VALUES.map(([name, text]) => (
            <div key={name} className="border-t border-line py-7">
              <dt className="t-3">{name}</dt>
              <dd className="copy mt-2">{text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <Founder />

      <section className="wrap grid gap-14 pb-[clamp(64px,9vw,136px)] md:grid-cols-2 md:gap-[6vw]">
        <div>
          <h2 className="t-2">The company</h2>
          <dl className="rows rows-end mt-6">
            {facts.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-6 py-5">
                <dt className="text-muted">{k}</dt>
                <dd className="text-right font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h2 className="t-2">What we build with</h2>
          <LitText className="t-2 mt-6 !leading-snug">React, Flutter, Python and Django, Node, Safaricom Daraja, PostgreSQL, Firebase and AWS</LitText>
        </div>
      </section>
    </>
  );
};

export default About;
