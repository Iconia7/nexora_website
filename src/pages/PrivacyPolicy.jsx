import React from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import LegalPage from '../components/site/LegalPage';
import { useCompany } from '../context/CompanyContext';

const sections = [
  {
    id: 'controller',
    label: 'Data Controller Identity'
  },
  {
    id: 'collection',
    label: 'Information We Collect'
  },
  {
    id: 'usage',
    label: 'How We Use Your Data & Lawful Basis'
  },
  {
    id: 'security',
    label: 'Infrastructure & Security'
  },
  {
    id: 'processors',
    label: 'Third-Party Data Processors'
  },
  {
    id: 'cookies',
    label: 'Cookies & Analytics'
  },
  {
    id: 'retention',
    label: 'Data Retention'
  },
  {
    id: 'rights',
    label: 'Your Data Rights & Contacting Us'
  }
];

const PrivacyPolicy = () => {
  const { company: COMPANY, formatAddress } = useCompany();
  const effectiveYear = new Date().getFullYear();

  return (
    <>
      <SEO
        title={`Privacy Policy | ${COMPANY.legalName}`}
        description={`Understand how ${COMPANY.legalName} collects, processes, and protects your personal and enterprise data in compliance with the Kenya Data Protection Act, 2019.`}
        url="/privacy"
        image="/ncs.png"
        breadcrumbs={[
          { name: 'Home', item: '/' },
          { name: 'Privacy Policy', item: '/privacy' },
        ]}
      />
      <LegalPage title="Privacy policy" text="How we collect, use and protect your details under Kenya’s Data Protection Act, 2019." sections={sections}>
            <p>Effective {effectiveYear}</p>
            <p>
                    <strong>{COMPANY.legalName}</strong> (a {COMPANY.legalForm.toLowerCase()} incorporated in the{' '}
                    {COMPANY.jurisdiction}) is the Data Controller responsible for personal data collected through{' '}
                    <strong>{COMPANY.siteUrl.replace('https://', '')}</strong> and our client engagements, in compliance with the{' '}
                    <strong>Kenya Data Protection Act, 2019</strong>.
                  </p>

            <h2 id="controller">Data Controller Identity</h2>
            <p>
              At <strong>{COMPANY.legalName}</strong> (&ldquo;the Company&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;), we treat data privacy and security as core engineering requirements. References in this policy to the Data Controller mean <strong>{COMPANY.legalName}</strong>, with its registered office at <strong>{formatAddress()}</strong>.
            </p>
            <p>
              Where we process end-user personal data on behalf of a client within custom software we develop or host, {COMPANY.legalName} acts as a Data Processor strictly in accordance with the client&rsquo;s documented instructions and applicable Data Processing Agreements.
            </p>

            <h2 id="collection">Information We Collect</h2>
            <ul>
              <li>
                <strong>Identity &amp; Contact Data:</strong> Full name, company name, job title, corporate email address, phone number, and correspondence sent via our contact, quote, careers, or newsletter forms.
              </li>
              <li>
                <strong>Technical &amp; Project Specifications:</strong> Business requirements, architectural documentation, and temporary environment credentials shared during project discovery, engineering, and support.
              </li>
              <li>
                <strong>Billing &amp; Transaction Data:</strong> Invoicing details, M-Pesa transaction reference codes, and store order records. <em>{COMPANY.legalName} does not process or store raw payment card numbers on its servers.</em>
              </li>
              <li>
                <strong>Usage &amp; Technical Logs:</strong> Browser type, device metadata, IP address, and aggregated page interaction metrics collected to secure and improve our website.
              </li>
            </ul>

            <h2 id="usage">How We Use Your Data &amp; Lawful Basis</h2>
            <p>
              We process personal data only where a lawful basis exists under the Kenya Data Protection Act, 2019 — including performance of a contract, compliance with legal obligations, legitimate business interests, or your explicit consent:
            </p>
            <ul>
              <li>Scoping, architecting, delivering, and supporting custom software, web, mobile, and branding projects.</li>
              <li>Issuing corporate quotations, agreements, statutory tax invoices, and processing verified payments.</li>
              <li>Responding to enquiries, recruitment applications, and technical support requests.</li>
              <li>Maintaining infrastructure security, preventing abuse (including bot protection), and complying with Kenyan statutory record-keeping requirements.</li>
            </ul>

            <h2 id="security">Infrastructure &amp; Security</h2>
            <p>
              {COMPANY.legalName} implements technical and organisational safeguards to protect personal and enterprise data against unauthorised access, alteration, or disclosure. Client credentials, API keys, and sensitive records are encrypted in transit (SSL/TLS) and at rest across vetted cloud environments (including AWS, Vercel, Firebase, and hardened VPS infrastructure) governed by role-based access controls.
            </p>

            <h2 id="processors">Third-Party Data Processors</h2>
            <p>
              To operate our website and deliver client solutions, we work with established third-party processors bound by strict data-protection commitments, including:
            </p>
            <ul>
              <li><strong>Payment Gateways:</strong> Safaricom Daraja (M-Pesa) and Paystack.</li>
              <li><strong>Communications &amp; Forms:</strong> Zoho Mail SMTP and communication APIs (such as Africa&rsquo;s Talking or Twilio where integrated).</li>
              <li><strong>Security &amp; Analytics:</strong> Google reCAPTCHA (spam and bot mitigation) and Google Analytics 4.</li>
            </ul>
            <p>
              We never sell or rent your personal information to third parties.
            </p>

            <h2 id="cookies">Cookies &amp; Analytics</h2>
            <p>
              Our website uses essential cookies (such as remembering your privacy banner preference and store cart state) as well as analytics cookies to understand site performance and visitor trends. You may manage or decline non-essential cookies via our privacy notice or your browser settings at any time.
            </p>

            <h2 id="retention">Data Retention</h2>
            <p>
              We retain personal data only for as long as necessary to fulfil the purposes for which it was collected, manage active client engagements, and comply with Kenyan statutory, tax, and accounting obligations (typically up to seven years for financial and contractual records).
            </p>

            <h2 id="rights">Your Data Rights &amp; Contacting Us</h2>
            <p>
              Under the Kenya Data Protection Act, 2019, you have the right to be informed of the use to which your personal data is put, to access personal data we hold about you, to object to processing, and to request correction or deletion of inaccurate or outdated data.
            </p>
            <p>
              To exercise any of these rights or raise a privacy concern, please contact the Data Protection Desk at <strong>{COMPANY.legalName}</strong>:
            </p>

            <p>See also our <Link to="/terms">Terms of Service</Link>.</p>
      </LegalPage>
    </>
  );
};

export default PrivacyPolicy;
