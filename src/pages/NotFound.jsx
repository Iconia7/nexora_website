import React from 'react';
import SEO from '../components/SEO';
import { Pill, Ring } from '../components/site/Buttons';
import PageHero from '../components/site/PageHero';
import { useCompany } from '../context/CompanyContext';

// "built" stays an outline: on this page, nothing has been.
const outline = <>Nothing <span style={{ color: 'transparent', WebkitTextStroke: '1.5px var(--accent)' }}>built</span></>;

const NotFound = () => {
  const { company: COMPANY } = useCompany();
  return (
    <>
      <SEO
        title={`404 — Page Not Found | ${COMPANY.legalName}`}
        description={`The page you are looking for does not exist on ${COMPANY.legalName}.`}
        url="/404"
        noindex={true}
      />
      <PageHero title={[outline, 'here yet']} text="This page does not exist, or it has moved. The address may have a typing mistake." size="t-hero" view="lake" tall>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Pill to="/">Go to the home page</Pill>
          <Ring to="/contact">Contact us</Ring>
        </div>
      </PageHero>
      <div className="h-[clamp(40px,6vw,90px)]" />
    </>
  );
};

export default NotFound;
