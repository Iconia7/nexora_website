import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion as Motion } from 'framer-motion';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { Pill } from './site/Buttons';
import Logo from './site/Logo';

const LINKS = [
  { to: '/', label: 'Home', match: /^\/$/ },
  { to: '/projects', label: 'Work', match: /^\/projects/ },
  { to: '/services', label: 'Services', match: /^\/services/ },
  { to: '/pricing', label: 'Pricing', match: /^\/pricing/ },
  { to: '/about', label: 'About', match: /^\/(about|team)/ },
];
const MORE = [
  { to: '/blogs', label: 'Insights' },
  { to: '/shop', label: 'Store' },
  { to: '/careers', label: 'Careers' },
  { to: '/contact', label: 'Contact' },
];

export const ThemeToggle = ({ className = '' }) => {
  const { dark, toggle } = useTheme();
  const Icon = dark ? Sun : Moon;
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? 'Switch to day' : 'Switch to night'}
      className={`glass relative grid h-[52px] w-[52px] flex-none place-items-center overflow-hidden rounded-full ${className}`}
    >
      <AnimatePresence initial={false}>
        {/* One sets while the other rises */}
        <Motion.span
          key={dark ? 'sun' : 'moon'}
          className="absolute"
          initial={{ y: 40, rotate: 60 }}
          animate={{ y: 0, rotate: 0 }}
          exit={{ y: -40, rotate: -60 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <Icon size={20} strokeWidth={1.7} />
        </Motion.span>
      </AnimatePresence>
    </button>
  );
};

const Navbar = () => {
  const { pathname } = useLocation();
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 6) return;
      setHidden(y > last && y > 160);
      last = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.documentElement.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <>
      <div
        className={`fixed z-50 flex items-center justify-between gap-3 transition-transform duration-500 ease-build focus-within:translate-y-0 ${hidden && !open ? '-translate-y-[calc(100%+var(--frame)+30px)]' : ''}`}
        style={{ top: 'calc(var(--frame) + clamp(10px, 1.2vw, 18px))', left: 'calc(var(--frame) + clamp(10px, 1.6vw, 24px))', right: 'calc(var(--frame) + clamp(10px, 1.6vw, 24px))' }}
      >
        <div className="lg:flex-1">
          <Link to="/" aria-label="Nexora home" className="glass inline-flex h-[56px] items-center rounded-[18px] px-4">
            <Logo className="h-9 sm:h-10" />
          </Link>
        </div>

        <nav aria-label="Main" className="glass hidden rounded-full p-1.5 lg:flex">
          {LINKS.map((l) => {
            const active = l.match.test(pathname);
            return (
              <NavLink key={l.to} to={l.to} className={`relative rounded-full px-6 py-2.5 font-medium leading-none transition-colors duration-300 ${active ? 'text-inv-ink' : 'hover:text-accent'}`}>
                {active && (
                  <Motion.span layoutId="nav-active" className="absolute inset-0 rounded-full bg-inv" transition={{ type: 'spring', stiffness: 300, damping: 30 }} />
                )}
                <span className="relative">{l.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="flex items-center justify-end gap-2.5 lg:flex-1">
          <ThemeToggle />
          <Pill to="/start" className="!hidden sm:!inline-flex">Start a project</Pill>
          <button
            type="button"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="grid h-[52px] w-[52px] place-items-center rounded-full bg-inv text-inv-ink lg:hidden"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <Motion.div
            initial={{ clipPath: 'circle(0% at calc(100% - 50px) 50px)' }}
            animate={{ clipPath: 'circle(150% at calc(100% - 50px) 50px)' }}
            exit={{ clipPath: 'circle(0% at calc(100% - 50px) 50px)' }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-40 flex flex-col justify-between overflow-y-auto bg-bg px-[var(--gut)] pb-10 pt-32 lg:hidden"
          >
            <nav aria-label="Mobile" className="flex flex-col gap-1">
              {LINKS.map((l) => (
                <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className={`font-display text-[clamp(2.2rem,10vw,3.4rem)] leading-tight ${l.match.test(pathname) ? 'text-accent' : ''}`}>
                  {l.label}
                </Link>
              ))}
            </nav>
            <div className="mt-10">
              <div className="mb-8 flex flex-wrap gap-x-6 gap-y-3 font-semibold">
                {MORE.map((l) => (
                  <Link key={l.to} to={l.to} onClick={() => setOpen(false)}>{l.label}</Link>
                ))}
              </div>
              <Pill to="/start" onClick={() => setOpen(false)}>Start a project</Pill>
            </div>
          </Motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
