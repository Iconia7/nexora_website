import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { fetchTeamMembers, resolveMediaUrl } from '../api';
import SEO from '../components/SEO';
import { Ring } from '../components/site/Buttons';
import { FounderPhoto } from '../components/site/Founder';
import { Lines, Tilt } from '../components/site/Motion';
import PageHero from '../components/site/PageHero';
import Shape from '../components/site/Reveal';
import { useCompany } from '../context/CompanyContext';

const isFounder = (m) => /founder/i.test(m.role || '');

const Team = () => {
  const { company: COMPANY } = useCompany();
  const [team, setTeam] = useState([]);

  useEffect(() => {
    fetchTeamMembers()
      .then((res) => setTeam(res.data || []))
      .catch((err) => console.error('Error fetching team:', err));
  }, []);

  const founder = team.find(isFounder);
  const others = team.filter((m) => m !== founder);
  const lead = founder || { name: COMPANY.directors[0].name, role: COMPANY.directors[0].role };
  const first = lead.name.split(' ')[0];

  return (
    <>
      <SEO
        title={`Our Leadership & Engineering Team | ${COMPANY.legalName}`}
        description={`Meet the directors, software engineers, and product designers at ${COMPANY.legalName} building reliable digital products in Kenya.`}
        url="/team"
        image="/ncs.png"
        breadcrumbs={[
          { name: 'Home', item: '/' },
          { name: 'Our Team', item: '/team' },
        ]}
      />
      <PageHero title={['The people', 'who will build it']} view="windows" />

      <section className="sec wrap grid items-center gap-10 md:grid-cols-[44fr_56fr] md:gap-[6vw]">
        <Tilt shape="arch" className="mx-auto w-full max-w-[560px]">
          <FounderPhoto shape="arch" />
        </Tilt>
        <div>
          <Lines lines={lead.name.split(' ')} className="t-hero" />
          <p className="mt-6 text-[1.1rem] font-semibold">{lead.role}</p>
          <p className="copy mt-3">{first} started {COMPANY.shortName} and still leads every project from the first call to launch day.</p>
          {founder && <Ring to={`/team/${founder.id}`} className="mt-6">More about {first}</Ring>}
        </div>
      </section>

      {others.length > 0 && (
        <ul className="wrap grid grid-cols-2 gap-x-4 gap-y-10 pb-[clamp(64px,9vw,136px)] sm:gap-x-6 lg:grid-cols-4">
          {others.map((m, i) => (
            <li key={m.id} className={i % 2 ? 'mt-10 lg:mt-16' : ''}>
              <Link to={`/team/${m.id}`} className="block">
                <Shape src={m.image && resolveMediaUrl(m.image)} alt={m.name} shape="arch" className="aspect-[4/5]">
                  <span className="t-hero grid h-full place-items-center text-muted" aria-hidden="true">{m.name[0]}</span>
                </Shape>
                <h2 className="t-3 mt-5">{m.name}</h2>
                <p className="mt-1 text-muted">{m.role}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <section className="wrap pb-[clamp(64px,9vw,136px)]">
        <Link to="/careers" className="group flex items-center justify-between gap-6 border-y border-line py-8">
          <span className="t-3">Want to work here? See our open roles.</span>
          <span className="round flex-none group-hover:bg-inv group-hover:text-inv-ink"><ArrowRight size={20} /></span>
        </Link>
      </section>
    </>
  );
};

export default Team;
