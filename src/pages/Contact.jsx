import React, { useEffect, useState } from 'react';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import SEO from '../components/SEO';
import dayView from '../assets/site/hq-day.webp';
import nightView from '../assets/site/hq-night.webp';
import { Ring } from '../components/site/Buttons';
import EnquiryForm from '../components/site/EnquiryForm';
import { Lines } from '../components/site/Motion';
import PageHero from '../components/site/PageHero';
import Shape from '../components/site/Reveal';
import { useCompany } from '../context/CompanyContext';
import { useTheme } from '../context/ThemeContext';

const clock = () => new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Nairobi', weekday: 'long', hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date());

const LocalTime = () => {
  const [now, setNow] = useState(clock);
  useEffect(() => {
    const t = setInterval(() => setNow(clock()), 15000);
    return () => clearInterval(t);
  }, []);
  return now;
};

const Contact = () => {
  const { company: COMPANY } = useCompany();
  const { dark } = useTheme();
  const office = COMPANY.registeredOffice;
  const view = 'absolute inset-0 h-full w-full origin-[72%_100%] scale-[1.6] object-cover object-[72%_100%] transition-opacity duration-1000';

  const ways = [
    { label: 'WhatsApp', value: COMPANY.phone, href: `https://wa.me/${COMPANY.whatsapp}`, Icon: MessageCircle },
    { label: 'Call', value: COMPANY.phone, href: COMPANY.phoneHref, Icon: Phone },
    { label: 'Email', value: COMPANY.email, href: `mailto:${COMPANY.email}`, Icon: Mail },
  ];
  const facts = [
    ['Office', `${office.line1}, ${office.line2} ${office.postal}`],
    ['Open', 'Monday to Friday, 8 am to 5 pm'],
    ['Time in Thika', <LocalTime key="t" />],
    ['Company', COMPANY.legalName],
  ];

  return (
    <>
      <SEO
        title={`Contact Us | Free Consultation & Quote | ${COMPANY.legalName}`}
        description={`Ready to start your digital project? Contact ${COMPANY.legalName} in Thika & Nairobi. Call ${COMPANY.phone} or email ${COMPANY.email}.`}
        url="/contact"
        keywords={[
          'contact Nexora Creative Solutions Ltd',
          'hire developers Kenya',
          'web design quote Nairobi',
          'app development consultation Thika',
        ]}
        breadcrumbs={[
          { name: 'Home', item: '/' },
          { name: 'Contact Us', item: '/contact' },
        ]}
        schema={{
          '@context': 'https://schema.org',
          '@type': 'ContactPage',
          name: `Contact ${COMPANY.legalName}`,
          description: `Get in touch with ${COMPANY.legalName} for software development inquiries and project quotes.`,
          url: `${COMPANY.siteUrl}/contact`,
          mainEntity: { '@id': `${COMPANY.siteUrl}/#organization` },
        }}
      />
      <PageHero title={['Come and', 'talk to us']} view="lake" />

      <section className="sec">
        <ul className="rows rows-end mx-[var(--gut)]">
          {ways.map((w) => (
            <li key={w.label}>
              <a
                href={w.href}
                {...(w.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className="group relative grid grid-cols-[1fr_auto] items-center gap-x-4 overflow-hidden py-6 sm:py-8 md:grid-cols-[19%_1fr_auto]"
              >
                <span aria-hidden="true" className="absolute inset-0 origin-bottom scale-y-0 rounded-tr-[90px] bg-panel transition-transform duration-500 ease-build group-hover:scale-y-100" />
                <span className="relative text-muted transition-transform duration-500 ease-build md:group-hover:translate-x-6">{w.label}</span>
                <span className="relative col-start-1 font-display text-[clamp(1rem,5.1vw,2.4rem)] leading-tight transition-transform duration-500 ease-build md:col-start-2 md:text-[clamp(1.9rem,3.9vw,3.8rem)] md:group-hover:translate-x-6">{w.value}</span>
                <span className="round relative max-sm:!h-12 max-sm:!w-12 row-span-2 row-start-1 bg-bg group-hover:bg-inv group-hover:text-inv-ink max-md:col-start-2 md:row-span-1 md:mr-6"><w.Icon size={20} /></span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="grid gap-14 pb-[clamp(64px,9vw,136px)] lg:grid-cols-[45fr_55fr] lg:gap-[5vw]">
        <div className="mr-[var(--gut)] lg:mr-0">
          <Shape shape="cut-tr" className="aspect-[4/3] lg:aspect-square">
            <img src={dayView} alt="The garden steps below our building" className={view} style={{ opacity: dark ? 0 : 1 }} />
            <img src={nightView} alt="" className={view} style={{ opacity: dark ? 1 : 0 }} />
          </Shape>
          <dl className="rows rows-end ml-[var(--gut)] mt-8">
            {facts.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-6 py-5">
                <dt className="flex-none text-muted">{k}</dt>
                <dd className="text-right font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
          <Ring icon={MapPin} href="https://www.google.com/maps/search/?api=1&query=Thika%2C+Kenya" className="ml-[var(--gut)] mt-6">Find Thika on the map</Ring>
        </div>
        <div className="px-[var(--gut)] lg:pl-0">
          <Lines lines={['Or leave', 'a message']} />
          <div className="mt-9">
            <EnquiryForm source="Contact Page" />
          </div>
        </div>
      </section>
    </>
  );
};

export default Contact;
