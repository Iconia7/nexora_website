import React, { useEffect, useState } from 'react';
import { motion as Motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

const useActive = (items) => {
  const key = items.map((i) => i.id).join();
  const [active, setActive] = useState(items[0]?.id);
  useEffect(() => {
    const seen = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-15% 0px -70% 0px' }
    );
    key.split(',').forEach((id) => {
      const el = document.getElementById(id);
      if (el) seen.observe(el);
    });
    return () => seen.disconnect();
  }, [key]);
  return active;
};

/** Page contents: a sticky list with a moving marker, or a fold-out on phones. */
const Contents = ({ items, children }) => {
  const active = useActive(items);
  return (
    <>
      <details className="group rounded-[20px] bg-panel lg:hidden">
        <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between px-5 font-semibold [&::-webkit-details-marker]:hidden">
          On this page
          <ChevronDown size={20} className="transition-transform duration-300 group-open:rotate-180" />
        </summary>
        <ul className="px-5 pb-4">
          {items.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} onClick={(e) => e.currentTarget.closest('details').removeAttribute('open')} className="flex min-h-[44px] items-center text-muted">
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </details>
      <nav aria-label="On this page" className="sticky top-28 hidden lg:block">
        <ul>
          {items.map((s) => (
            <li key={s.id} className="relative">
              {active === s.id && <Motion.span layoutId="contents-mark" className="absolute inset-y-0 left-0 w-[2px] bg-accent" />}
              <a href={`#${s.id}`} aria-current={active === s.id ? 'true' : undefined} className={`block py-2.5 pl-5 transition-colors hover:text-ink ${active === s.id ? 'text-ink' : 'text-muted'}`}>
                {s.label}
              </a>
            </li>
          ))}
        </ul>
        {children && <div className="mt-7 pl-5">{children}</div>}
      </nav>
    </>
  );
};

export default Contents;
