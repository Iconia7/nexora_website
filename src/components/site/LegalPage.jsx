import React from 'react';
import { useCompany } from '../../context/CompanyContext';
import Contents from './Contents';
import PageHero from './PageHero';

const LegalPage = ({ title, text, sections, children }) => {
  const { company, formatAddress } = useCompany();
  return (
    <>
      <PageHero title={title} text={text} view="lake" narrow />
      <section className="sec wrap grid items-start gap-10 lg:grid-cols-[280px_1fr] lg:gap-[7vw]">
        <div className="lg:h-full">
          <Contents items={sections}>
            <p className="text-muted">Questions? Write to</p>
            <a href={`mailto:${company.email}`} className="link break-words">{company.email}</a>
          </Contents>
        </div>
        <article className="legal min-w-0">
          {children}
          <address className="mt-10 space-y-1 border-t border-line pt-8 not-italic">
            <p className="!mb-0 font-semibold">{company.legalName}</p>
            <p className="!mb-0">Registered Office: {formatAddress()}</p>
            <p className="!mb-0"><a href={`mailto:${company.email}`}>{company.email}</a></p>
            <p className="!mb-0"><a href={company.phoneHref}>{company.phone}</a></p>
          </address>
        </article>
      </section>
    </>
  );
};

export default LegalPage;
