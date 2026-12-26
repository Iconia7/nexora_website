import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Facebook, Link2, Linkedin, Twitter } from 'lucide-react';
import { fetchBlogById, fetchBlogs, resolveMediaUrl } from '../api';
import Loader from '../components/Loader';
import SEO from '../components/SEO';
import { Pill } from '../components/site/Buttons';
import Contents from '../components/site/Contents';
import { Lines, LitText } from '../components/site/Motion';
import PageHero from '../components/site/PageHero';
import Shape from '../components/site/Reveal';
import { useCompany } from '../context/CompanyContext';

const BlogDetails = () => {
  const { company: COMPANY } = useCompany();
  const { id } = useParams();
  const [{ loaded, blog, others = [] }, setState] = useState({});

  useEffect(() => {
    let active = true;
    Promise.all([fetchBlogById(id), fetchBlogs().catch(() => ({ data: [] }))])
      .then(([one, all]) => active && setState({ loaded: id, blog: one.data, others: (all.data || []).filter((b) => b.id !== one.data.id).slice(0, 2) }))
      .catch((err) => {
        console.error('Error fetching article:', err);
        if (active) setState({ loaded: id });
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loaded !== id) return <div className="min-h-screen pt-40"><Loader /></div>;
  if (!blog) {
    return (
      <PageHero title="We could not find that article" text="It may have moved, or the address has a typing mistake." view="garden" tall>
        <Pill to="/blogs">See all articles</Pill>
      </PageHero>
    );
  }

  const url = `${COMPANY.siteUrl}/blogs/${blog.id}`;
  const [u, t] = [encodeURIComponent(url), encodeURIComponent(blog.title)];
  const share = [
    { label: 'Share on X', Icon: Twitter, href: `https://twitter.com/intent/tweet?url=${u}&text=${t}` },
    { label: 'Share on LinkedIn', Icon: Linkedin, href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
    { label: 'Share on Facebook', Icon: Facebook, href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
  ];
  const copy = () =>
    navigator.clipboard.writeText(url).then(() => toast.success('Link copied'), () => toast.error('The link could not be copied.'));
  const sections = (blog.sections || []).map((s, i) => ({ ...s, anchor: `part-${i + 1}` }));

  return (
    <>
      <SEO
        title={`${blog.title} | ${COMPANY.legalName}`}
        description={
          blog.excerpt ||
          blog.intro ||
          `Read ${blog.title}. Software engineering and digital insights from ${COMPANY.legalName}.`
        }
        url={`/blogs/${blog.id}`}
        image={blog.image ? resolveMediaUrl(blog.image) : undefined}
        type="article"
        author={blog.author || COMPANY.legalName}
        publishedTime={blog.created_at || blog.date}
        breadcrumbs={[
          { name: 'Home', item: '/' },
          { name: 'Insights', item: '/blogs' },
          { name: blog.title, item: `/blogs/${blog.id}` },
        ]}
        schema={{
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: blog.title,
          description: blog.excerpt || blog.intro || blog.title,
          articleSection: blog.category || 'Software Engineering',
          inLanguage: 'en-KE',
          image: blog.image
            ? resolveMediaUrl(blog.image)
            : `${COMPANY.siteUrl}/og-image.png`,
          author: {
            '@type': 'Person',
            name: blog.author || COMPANY.legalName,
          },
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
          datePublished: blog.created_at || blog.date || '2026-10-01',
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': `${COMPANY.siteUrl}/blogs/${blog.id}`,
          },
          speakable: {
            '@type': 'SpeakableSpecification',
            cssSelector: ['h1', '.lead'],
          },
        }}
      />
      <PageHero title={blog.title} text={[blog.author, blog.date].filter(Boolean).join(', ')} size="t-2" view="garden" />

      {blog.intro && (
        <section className="wrap pt-[clamp(56px,7vw,110px)]">
          <LitText className="t-2 max-w-[24em] lg:ml-[calc(280px+7vw)]">{blog.intro}</LitText>
        </section>
      )}
      {blog.image && (
        <Shape src={resolveMediaUrl(blog.image)} alt="" shape="cut-br" from="left" className="mr-[var(--gut)] mt-[clamp(40px,5vw,80px)] aspect-[16/10] md:aspect-[21/10]" />
      )}

      <section className="sec wrap grid items-start gap-10 lg:grid-cols-[280px_1fr] lg:gap-[7vw]">
        <div className="lg:h-full">
          {sections.length > 1 && <Contents items={sections.map((s) => ({ id: s.anchor, label: s.title }))} />}
        </div>
        <article className="min-w-0">
          {sections.map((s) => (
            <section key={s.anchor} id={s.anchor} className="mb-12 scroll-mt-28">
              <h2 className="t-3">{s.title}</h2>
              <p className="mt-4 max-w-[68ch] whitespace-pre-line leading-[1.75]">{s.text}</p>
            </section>
          ))}
          <ul className="flex flex-wrap items-center gap-3 border-t border-line pt-8">
            {share.map((s) => (
              <li key={s.label}><a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="round !h-12 !w-12"><s.Icon size={18} /></a></li>
            ))}
            <li><button type="button" onClick={copy} aria-label="Copy the link" className="round !h-12 !w-12"><Link2 size={18} /></button></li>
          </ul>
        </article>
      </section>

      {blog.practices?.length > 0 && (
        <section className="sec wrap rounded-tr-[clamp(90px,15vw,230px)] bg-panel">
          <Lines lines={['In short']} />
          <ul className="mt-9 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(220px,1fr))]">
            {blog.practices.map((p) => (
              <li key={p.id || p.title} className="border-t border-hair py-6">
                <h3 className="t-4">{p.title}</h3>
                <p className="mt-2 max-w-[56ch] text-muted">{p.text}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {others.length > 0 && (
        <section className="sec wrap">
          <Lines lines={['Read next']} />
          <div className="mt-10 grid gap-8 sm:grid-cols-[1.2fr_1fr]">
            {others.map((b, i) => (
              <Link key={b.id} to={`/blogs/${b.id}`} className={i ? 'sm:mt-16' : ''}>
                <Shape src={b.image && resolveMediaUrl(b.image)} shape={i ? 'cut-bl-in' : 'cut-tr-in'} className="aspect-[16/9]" />
                <h3 className="t-3 mt-5">{b.title}</h3>
              </Link>
            ))}
          </div>
        </section>
      )}
      {others.length === 0 && <div className="h-[clamp(48px,7vw,110px)]" />}
    </>
  );
};

export default BlogDetails;
