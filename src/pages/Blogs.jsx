import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion as Motion } from 'framer-motion';
import { fetchBlogCategories, fetchBlogs, resolveMediaUrl } from '../api';
import Loader from '../components/Loader';
import SEO from '../components/SEO';
import { Lines } from '../components/site/Motion';
import Newsletter from '../components/site/Newsletter';
import PageHero from '../components/site/PageHero';
import Shape from '../components/site/Reveal';
import { useCompany } from '../context/CompanyContext';

const Blogs = () => {
  const { company: COMPANY } = useCompany();
  const [params] = useSearchParams();
  const [blogs, setBlogs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [ready, setReady] = useState(false);
  const [search, setSearch] = useState(() => params.get('search') || '');
  const [category, setCategory] = useState(() => params.get('category') || 'All');

  useEffect(() => {
    Promise.all([fetchBlogs(), fetchBlogCategories()])
      .then(([b, c]) => {
        setBlogs(b.data || []);
        setCategories((c.data || []).map((x) => x.name));
      })
      .catch((err) => console.error('Error fetching blogs:', err))
      .finally(() => setReady(true));
  }, []);

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return blogs.filter((b) => (category === 'All' || b.category === category) && (!q || `${b.title} ${b.excerpt} ${b.intro} ${b.category}`.toLowerCase().includes(q)));
  }, [blogs, search, category]);

  return (
    <>
      <SEO
        title={`Insights & Software Engineering Blog | ${COMPANY.legalName}`}
        description={`Engineering perspectives, web architecture trends, Flutter tutorials, and digital strategy written by the team at ${COMPANY.legalName}.`}
        url="/blogs"
        image="/ncs.png"
        keywords={[
          'tech blog Kenya',
          'software tutorials',
          'Flutter development tutorials',
          'web design insights',
          'Nexora blog',
        ]}
        breadcrumbs={[
          { name: 'Home', item: '/' },
          { name: 'Insights', item: '/blogs' },
        ]}
        schema={{
          '@context': 'https://schema.org',
          '@type': 'Blog',
          name: `${COMPANY.legalName} Insights & Engineering Blog`,
          description: `Articles, insights, and software engineering guides from ${COMPANY.legalName}.`,
          url: `${COMPANY.siteUrl}/blogs`,
          publisher: {
            '@type': 'Organization',
            '@id': `${COMPANY.siteUrl}/#organization`,
            name: COMPANY.legalName,
            logo: {
              '@type': 'ImageObject',
              url: `${COMPANY.siteUrl}/icon-512.png`,
              width: 512,
              height: 512,
            },
          },
        }}
      />
      <PageHero title={['What we learn', 'while building']} view="lake" />

      <section className="pb-[clamp(64px,9vw,136px)] pt-[clamp(44px,5vw,80px)]">
        <div className="wrap flex flex-col gap-7 md:flex-row md:items-end md:justify-between">
          <div className="no-bar -mx-[var(--gut)] flex gap-7 overflow-x-auto px-[var(--gut)]">
            {['All', ...categories].map((c) => (
              <button key={c} type="button" aria-pressed={category === c} onClick={() => setCategory(c)} className="opt min-h-[44px] flex-none text-[1.35rem]">{c}</button>
            ))}
          </div>
          <div className="w-full flex-none md:w-[300px]">
            <label className="label" htmlFor="blog-search">Search articles</label>
            <input id="blog-search" type="search" value={search} onChange={(e) => setSearch(e.target.value)} className="input" />
          </div>
        </div>

        {!ready && <div className="py-24"><Loader /></div>}
        {ready && shown.length === 0 && (
          <div className="wrap pt-16" role="status">
            <p className="t-2">{blogs.length ? 'Nothing matches that' : 'No articles yet'}</p>
            {blogs.length > 0 && (
              <button type="button" className="link mt-4 min-h-[44px] font-semibold" onClick={() => { setSearch(''); setCategory('All'); }}>Show all articles</button>
            )}
          </div>
        )}

        <ul className="mt-14 space-y-14 md:mt-20">
          <AnimatePresence mode="popLayout">
            {shown.map((b, i) => (
              <Motion.li key={b.id} layout="position" exit={{ opacity: 0 }}>
                <Link to={`/blogs/${b.id}`} className="group grid items-center gap-6 md:grid-cols-[47fr_53fr] md:gap-[5vw]">
                  <Shape
                    src={b.image && resolveMediaUrl(b.image)}
                    shape={i % 2 ? 'cut-br' : 'cut-tr'}
                    className="mr-[var(--gut)] aspect-[16/9] md:mr-0"
                    imgClass="object-cover transition-[filter] duration-500 group-hover:brightness-110"
                  />
                  <div className="px-[var(--gut)] md:pl-0">
                    <p className="text-muted">{b.category}</p>
                    <h2 className="t-2 mt-2">
                      <span className="bg-[linear-gradient(var(--accent),var(--accent))] bg-[length:0%_2px] bg-[0_96%] bg-no-repeat transition-[background-size] duration-700 ease-build group-hover:bg-[length:100%_2px]">{b.title}</span>
                    </h2>
                    {b.excerpt && <p className="copy mt-4">{b.excerpt}</p>}
                  </div>
                </Link>
              </Motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </section>

      <section className="sec wrap grid gap-10 rounded-tr-[clamp(90px,15vw,230px)] bg-panel md:grid-cols-2 md:items-center md:gap-[6vw]">
        <div>
          <Lines lines={['New articles', 'by email']} />
          <p className="copy mt-5">We write when we have learned something worth sharing.</p>
        </div>
        <Newsletter submitLabel="Sign me up" done="You are on the list. The next article comes to you." />
      </section>
      <div className="h-[clamp(48px,7vw,110px)]" />
    </>
  );
};

export default Blogs;
