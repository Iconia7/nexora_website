import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion as Motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import { CLOSERS } from '../config/site';
import { useCompany } from '../context/CompanyContext';
import Scene from './Scene';
import { Pill, Ring } from './site/Buttons';
import Logo from './site/Logo';
import { Lines } from './site/Motion';

const PAGES = [
  [['Work', '/projects'], ['Services', '/services'], ['Pricing', '/pricing'], ['Insights', '/blogs']],
  [['About', '/about'], ['Team', '/team'], ['Careers', '/careers'], ['Store', '/shop']],
];

const Footer = ({ pathname }) => {
  const { company } = useCompany();
  const ref = useRef(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] });
  const y = useTransform(scrollYProgress, [0, 1], [still ? '0%' : '-14%', '0%']);
  const [, question, action] = CLOSERS.find(([re]) => re.test(pathname)) || CLOSERS[0];

  const socials = [
    ['Instagram', company.socials.instagram],
    ['LinkedIn', company.socials.linkedin],
    ['X', company.socials.x],
    ['Facebook', company.socials.facebook],
  ].filter(([, href]) => href);
  const link = 'inline-flex min-h-[44px] items-center lg:min-h-0 transition-colors hover:text-amber';

  return (
    <footer
      ref={ref}
      className="relative mt-auto overflow-hidden bg-night text-sand"
      style={{ borderTopRightRadius: 'clamp(110px, 21vw, 340px)', '--accent': '#e9b571', '--ink': '#f4ede3' }}
    >
      <Motion.div className="absolute inset-x-0 top-0 hidden h-[min(900px,82%)] lg:block" style={{ y }}>
        <Scene always="night" focus={[0.86, 0.45]} zoom={1} />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,#060b14d9_0%,#060b1466_42%,transparent_62%),linear-gradient(180deg,transparent_55%,#060b14_100%)]" />
      </Motion.div>

      <div className="wrap relative pb-10 pt-[clamp(72px,9vw,130px)]">
        <Lines key={pathname} lines={question} className="t-hero !text-[clamp(2.7rem,6.3vw,6rem)]" />
        <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
          <Pill to={action.to} variant="sand">{action.label}</Pill>
          <Ring href={`https://wa.me/${company.whatsapp}`} icon={MessageCircle}>Ask on WhatsApp</Ring>
        </div>
        <p className="mt-6">You get a reply within one business day.</p>

        <div aria-hidden="true" className="relative -mx-[var(--gut)] -mb-10 mt-2 h-[clamp(300px,82vw,560px)] [mask-image:linear-gradient(transparent,#000_22%,#000_66%,transparent)] lg:hidden">
          <Scene always="night" focus={[0.92, 0.4]} zoom={1.02} />
        </div>

        <div className="relative grid grid-cols-2 gap-x-8 gap-y-8 sm:grid-cols-3 sm:gap-y-10 lg:mt-[clamp(80px,10vw,150px)] lg:grid-cols-[1.6fr_1fr_1fr_1fr_1.5fr]">
          <div className="col-span-2 sm:col-span-3 lg:col-span-1">
            <Logo on="dark" className="h-14" />
            <p className="mt-4 max-w-[34ch]">Websites, mobile apps and business software, designed and built in Thika, Kenya.</p>
          </div>
          {PAGES.map((col, i) => (
            <ul key={i} className="lg:space-y-3">
              {col.map(([label, to]) => (
                <li key={to}><Link to={to} className={link}>{label}</Link></li>
              ))}
            </ul>
          ))}
          <ul className="col-span-2 flex flex-wrap gap-x-6 sm:col-span-1 sm:block lg:space-y-3">
            {socials.map(([label, href]) => (
              <li key={label}><a href={href} target="_blank" rel="noopener noreferrer" className={link}>{label}</a></li>
            ))}
          </ul>
          <ul className="col-span-2 sm:col-span-3 lg:space-y-3 lg:col-span-1">
            <li><a href={`https://wa.me/${company.whatsapp}`} target="_blank" rel="noopener noreferrer" className={link}>WhatsApp {company.phone}</a></li>
            <li><a href={`mailto:${company.email}`} className={link}>{company.email}</a></li>
            <li className="py-2.5 lg:py-0">Monday to Friday, 8 am to 5 pm</li>
          </ul>
        </div>

        <div className="mt-14 flex flex-wrap justify-between gap-x-8 gap-y-3 border-t border-white/10 pt-7 text-[0.95rem]">
          <p>© {new Date().getFullYear()} {company.legalName}, registered in Kenya.</p>
          <p className="flex gap-6">
            <Link to="/privacy" className="-my-2.5 py-2.5 underline underline-offset-4">Privacy</Link>
            <Link to="/terms" className="-my-2.5 py-2.5 underline underline-offset-4">Terms</Link>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
