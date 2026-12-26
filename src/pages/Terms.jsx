import React from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import LegalPage from '../components/site/LegalPage';
import { useCompany } from '../context/CompanyContext';

const sections = [
  {
    id: 'contracting-entity',
    label: 'Contracting Entity & Corporate Authority'
  },
  {
    id: 'scope',
    label: 'Scope of Work & Services'
  },
  {
    id: 'payments',
    label: 'Payments, Invoicing & Billing'
  },
  {
    id: 'intellectual-property',
    label: 'Intellectual Property Rights'
  },
  {
    id: 'hosting',
    label: 'Hosting, Third-Party APIs & Maintenance'
  },
  {
    id: 'confidentiality',
    label: 'Confidentiality'
  },
  {
    id: 'liability',
    label: 'Limitation of Liability'
  },
  {
    id: 'termination',
    label: 'Suspension & Termination'
  },
  {
    id: 'governing-law',
    label: 'Governing Law & Dispute Resolution'
  }
];

const Terms = () => {
  const { company: COMPANY, formatAddress } = useCompany();
  const effectiveYear = new Date().getFullYear();

  return (
    <>
      <SEO
        title={`Terms of Service | ${COMPANY.legalName}`}
        description={`Read the Terms of Service governing engagements, software engineering, web design and digital services provided by ${COMPANY.legalName}.`}
        url="/terms"
        image="/ncs.png"
        breadcrumbs={[
          { name: 'Home', item: '/' },
          { name: 'Terms of Service', item: '/terms' },
        ]}
      />
      <LegalPage title="Terms of service" text="The terms that apply when you hire us or use this website." sections={sections}>
            <p>Effective {effectiveYear}</p>
            <p>
                    These Terms of Service constitute a legally binding agreement between you (&ldquo;Client&rdquo;) and{' '}
                    <strong>{COMPANY.legalName}</strong>, a {COMPANY.legalForm.toLowerCase()} incorporated in the{' '}
                    {COMPANY.jurisdiction} under the Companies Act, 2015, with its registered office at{' '}
                    <strong>{formatAddress()}</strong>.
                  </p>
            <p>
              By accessing this website or engaging <strong>{COMPANY.legalName}</strong> (&ldquo;the Company&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;) for software engineering, web or mobile application development, UI/UX design, consulting, or digital branding services, you agree to be bound by the terms set out below. Where a separate Master Services Agreement (MSA) or Statement of Work (SOW) is executed by both parties, the terms of that signed agreement shall take precedence to the extent of any conflict.
            </p>

            <h2 id="contracting-entity">Contracting Entity &amp; Corporate Authority</h2>
            <p>
              All proposals, quotations, Statements of Work, tax invoices, and delivery commitments are issued strictly in the name of <strong>{COMPANY.legalName}</strong>. No individual employee, contractor, or director assumes personal liability for obligations undertaken by the Company in the ordinary course of business.
            </p>

            <h2 id="scope">Scope of Work &amp; Services</h2>
            <p>
              {COMPANY.legalName} provides custom software architecture, web development, mobile application engineering, UI/UX design, payment and API integrations, and digital branding. The specific deliverables, technical architecture, milestones, and timelines for each engagement are formally defined in an approved Proposal or Statement of Work (SOW).
            </p>
            <p>
              Requests for additional features, structural revisions, or integrations outside the approved SOW constitute a change request (&ldquo;Scope Creep&rdquo;) and will be scoped, quoted, and billed separately prior to execution.
            </p>

            <h2 id="payments">Payments, Invoicing &amp; Billing</h2>
            <ul>
              <li>
                <strong>Commencement Deposit:</strong> A non-refundable mobilisation deposit of <strong>50%</strong> of the agreed project fee is required to schedule engineering resources and commence work, unless milestone billing is expressly specified in the SOW.
              </li>
              <li>
                <strong>Final Handover:</strong> The remaining balance is payable upon project completion and Client sign-off. Production source code repositories, administrative credentials, and live server deployments are released once cleared funds are received by {COMPANY.legalName}.
              </li>
              <li>
                <strong>Accepted Payment Channels:</strong> Payments are made exclusively to official {COMPANY.legalName} corporate accounts via verified Safaricom M-Pesa (Paybill/Till), Paystack, or direct Bank Transfer as detailed on the official Company invoice.
              </li>
              <li>
                <strong>Taxes &amp; Statutory Levies:</strong> Quoted fees are exclusive of applicable Kenyan statutory taxes (including VAT where applicable) unless explicitly stated otherwise on the quotation or invoice.
              </li>
              <li>
                <strong>Overdue Invoices:</strong> Invoices remaining unpaid beyond fourteen (14) calendar days from the due date may attract a 10% late payment surcharge and temporary suspension of active delivery or support services.
              </li>
            </ul>

            <h2 id="intellectual-property">Intellectual Property Rights</h2>
            <p>
              Upon receipt of full and final payment, {COMPANY.legalName} assigns to the Client ownership of the bespoke deliverables, compiled applications, custom frontend designs, and project-specific source code created specifically for the Client under the SOW.
            </p>
            <p>
              {COMPANY.legalName} retains ownership of pre-existing internal frameworks, reusable libraries, boilerplate utilities, and general engineering know-how, granting the Client a perpetual, non-exclusive licence to use any such components embedded in the delivered software. Unless a Non-Disclosure Agreement (NDA) prohibits it, the Company reserves the right to reference the completed engagement in its portfolio and credentials.
            </p>

            <h2 id="hosting">Hosting, Third-Party APIs &amp; Maintenance</h2>
            <p>
              Unless expressly covered under an active Service Level Agreement (SLA) or monthly maintenance retainer with {COMPANY.legalName}, project fees exclude recurring third-party infrastructure costs. The Client is responsible for ongoing subscriptions and usage charges for cloud hosting (such as AWS, Vercel, or VPS providers), domain registration and renewals, SSL certificates, and third-party APIs (such as Safaricom Daraja, Africa&rsquo;s Talking, Google Maps, or email gateways).
            </p>

            <h2 id="confidentiality">Confidentiality</h2>
            <p>
              Both parties agree to treat all non-public business, technical, financial, and customer information disclosed during an engagement as strictly confidential and to use such information solely for performing their obligations under the engagement.
            </p>

            <h2 id="liability">Limitation of Liability</h2>
            <p>
              {COMPANY.legalName} engineers systems using industry-standard security and quality practices; however, no digital environment can be guaranteed completely immune to external threats or third-party outages. To the maximum extent permitted by Kenyan law, the Company shall not be liable for indirect, consequential, or special damages, loss of profits, or downtime caused by third-party infrastructure providers, Client modifications, or force majeure events. Digital marketing ROI and search rankings depend on third-party algorithms and are not guaranteed.
            </p>
            <p>
              In any event, the aggregate liability of {COMPANY.legalName} arising out of or in connection with an engagement shall not exceed the total fees actually paid by the Client to the Company under the relevant SOW during the preceding six (6) months.
            </p>

            <h2 id="termination">Suspension &amp; Termination</h2>
            <p>
              Either party may terminate an engagement by written notice if the other commits a material breach that remains uncured fourteen (14) days after written notice. Upon termination, the Client shall settle all fees for milestones completed and work performed up to the termination date, and the Company shall hand over all paid-for work-in-progress.
            </p>

            <h2 id="governing-law">Governing Law &amp; Dispute Resolution</h2>
            <p>
              These Terms of Service shall be governed by and construed in accordance with the laws of the <strong>{COMPANY.jurisdiction}</strong>. The parties shall first attempt to resolve any dispute amicably through good-faith executive discussions within fourteen (14) days, failing which any unresolved dispute shall be subject to the exclusive jurisdiction of the courts of the Republic of Kenya.
            </p>

            <p>See also our <Link to="/privacy">Privacy Policy</Link>.</p>
      </LegalPage>
    </>
  );
};

export default Terms;
