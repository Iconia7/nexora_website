import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Loader2 } from 'lucide-react';

const Dot = ({ icon, up, busy }) => {
  const Icon = icon || ArrowRight;
  return (
  <span className={`dot ${up ? 'up' : ''}`} aria-hidden="true">
    {busy ? <Loader2 size={18} className="animate-spin" /> : <Icon size={18} strokeWidth={1.8} />}
    {!busy && <Icon size={18} strokeWidth={1.8} />}
  </span>
  );
};

const Shell = ({ to, href, children, ...rest }) => {
  if (to) return <Link to={to} {...rest}>{children}</Link>;
  if (href) {
    const ext = /^https?:/.test(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {};
    return <a href={href} {...ext} {...rest}>{children}</a>;
  }
  return <button type="button" {...rest}>{children}</button>;
};

// Spelled out so Tailwind keeps them.
const VARIANTS = { glass: 'pill-glass', sand: 'pill-sand', sm: 'pill-sm' };

export const Pill = ({ children, icon, variant, busy, className = '', ...rest }) => (
  <Shell className={`pill ${VARIANTS[variant] || ''} ${className}`} {...rest}>
    {children}
    <Dot icon={icon} busy={busy} />
  </Shell>
);

export const Ring = ({ children, icon, className = '', ...rest }) => (
  <Shell className={`ring-link ${className}`} {...rest}>
    <Dot icon={icon} up={icon === ArrowUpRight} />
    {children}
  </Shell>
);
