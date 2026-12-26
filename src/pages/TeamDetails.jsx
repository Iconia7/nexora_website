import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { fetchTeamMemberById, resolveMediaUrl } from '../api';
import Loader from '../components/Loader';
import SEO from '../components/SEO';
import { Pill, Ring } from '../components/site/Buttons';
import EnquiryForm from '../components/site/EnquiryForm';
import { FounderPhoto } from '../components/site/Founder';
import { Lines, LitText } from '../components/site/Motion';
import PageHero from '../components/site/PageHero';
import Shape from '../components/site/Reveal';
import { GITHUB_URL } from '../config/site';
import { useCompany } from '../context/CompanyContext';

const TeamDetails = () => {
  const { company: COMPANY } = useCompany();
  const { id } = useParams();
  const [{ loaded, member }, setState] = useState({});

  useEffect(() => {
    let active = true;
    fetchTeamMemberById(id)
      .then((res) => active && setState({ loaded: id, member: res.data }))
      .catch((err) => {
        console.error('Error fetching team member:', err);
        if (active) setState({ loaded: id });
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loaded !== id) return <div className="min-h-screen pt-40"><Loader /></div>;
  if (!member) {
    return (
      <PageHero title="We could not find that person" text="They may have moved on, or the address has a typing mistake." view="garden" tall>
        <Pill to="/team">See the team</Pill>
      </PageHero>
    );
  }

  const founder = /founder/i.test(member.role || '');
  const first = member.name.split(' ')[0];
  const socialEntries = [
    ['LinkedIn', member.linkedin || (founder && COMPANY.socials.linkedin)],
    ['GitHub', founder && GITHUB_URL],
    ['X', member.twitter],
    ['Instagram', member.instagram],
    ['Facebook', member.facebook],
  ].filter(([, url]) => url);

  return (
    <>
      <SEO
        title={`${member.name} — ${member.role} | ${COMPANY.legalName}`}
        description={`Meet ${member.name}, ${member.role} at ${COMPANY.legalName}. Dedicated to engineering and design excellence.`}
        url={`/team/${member.id}`}
        image={member.image ? resolveMediaUrl(member.image) : undefined}
        breadcrumbs={[
          { name: 'Home', item: '/' },
          { name: 'Our Team', item: '/team' },
          { name: member.name, item: `/team/${member.id}` },
        ]}
        schema={{
          '@context': 'https://schema.org',
          '@type': 'Person',
          name: member.name,
          jobTitle: member.role,
          description: member.bio || `${member.role} at ${COMPANY.legalName}`,
          url: `${COMPANY.siteUrl}/team/${member.id}`,
          ...(member.image ? { image: resolveMediaUrl(member.image) } : {}),
          worksFor: { '@id': `${COMPANY.siteUrl}/#organization` },
          ...(Array.isArray(member.skills) && member.skills.length > 0
            ? { knowsAbout: member.skills.map((s) => s.name) }
            : {}),
          sameAs: socialEntries.map(([, url]) => url).filter(Boolean),
        }}
      />
      <PageHero title={member.name.split(' ')} text={member.role} size="t-hero" view="garden" />

      <section className="sec grid items-start gap-10 md:grid-cols-[46fr_54fr] md:gap-[6vw]">
        <div className="mr-[var(--gut)] md:sticky md:top-28 md:mr-0">
          {founder ? <FounderPhoto /> : (
            <Shape src={member.image && resolveMediaUrl(member.image)} alt={member.name} shape="cut-tr" className="aspect-[4/5]">
              <span className="t-hero grid h-full place-items-center text-muted" aria-hidden="true">{first[0]}</span>
            </Shape>
          )}
        </div>
        <div className="px-[var(--gut)] md:pl-0">
          <LitText className="t-2">{founder ? `${first} founded ${COMPANY.shortName} and works with clients from the first conversation to launch.` : `${first} is part of the team at ${COMPANY.shortName}.`}</LitText>
          {member.bio && <p className="copy mt-7 !max-w-[62ch]">{member.bio}</p>}
          {member.skills?.length > 0 && (
            <>
              <h2 className="t-3 mt-12">What {first} works on</h2>
              <ul className="rows rows-end mt-5">
                {member.skills.map((s) => <li key={s.id || s.name} className="py-4">{s.name}</li>)}
              </ul>
            </>
          )}
          {socialEntries.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
              {socialEntries.map(([label, url]) => <Ring key={label} href={url} icon={ArrowUpRight}>{label}</Ring>)}
            </div>
          )}
        </div>
      </section>

      <section className="sec wrap grid gap-10 bg-panel md:grid-cols-2 md:gap-[6vw]">
        <div>
          <Lines lines={['Write to', first]} />
          <p className="copy mt-5">Your message goes straight to {first}.</p>
        </div>
        <EnquiryForm source="Team Profile Page" service={`Direct Message for ${member.name}`} />
      </section>
    </>
  );
};

export default TeamDetails;
