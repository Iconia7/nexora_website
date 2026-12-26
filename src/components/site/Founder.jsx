import React from 'react';
import { Phone } from 'lucide-react';
import { useCompany } from '../../context/CompanyContext';
import { useTheme } from '../../context/ThemeContext';
import dayPhoto from '../../assets/site/newton-day.webp';
import nightPhoto from '../../assets/site/newton-night.webp';
import { Ring } from './Buttons';
import Shape from './Reveal';

export const FounderPhoto = ({ shape = 'cut-tr', className = '' }) => {
  const { dark } = useTheme();
  const img = 'absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-1000';
  return (
    <Shape shape={`${shape} ${dark ? '!bg-transparent' : ''}`} className={`aspect-[4/5] ${className}`}>
      <img src={dayPhoto} alt="Newton Mwangi, founder of Nexora" className={img} style={{ opacity: dark ? 0 : 1 }} />
      <img src={nightPhoto} alt="" className={img} style={{ opacity: dark ? 1 : 0 }} />
    </Shape>
  );
};

const Founder = () => {
  const { company } = useCompany();
  return (
    <section className="sec grid items-end gap-10 md:grid-cols-[48fr_52fr] md:gap-[5vw]">
      <FounderPhoto className="mr-[var(--gut)] md:mr-0" />
      <div className="px-[var(--gut)] md:pl-0 md:pb-10">
        <h2 className="t-1">
          You always <br /> know who <br /> to call
        </h2>
        <p className="copy mt-7">
          Newton Mwangi founded Nexora and leads it. You sign with a registered Kenyan company, and get a proper invoice and a KRA eTIMS receipt.
        </p>
        <Ring href={company.phoneHref} icon={Phone} className="mt-7">
          Call {company.phone}
        </Ring>
      </div>
    </section>
  );
};

export default Founder;
