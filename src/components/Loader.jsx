import React from 'react';
import Logo from './site/Logo';

/** The logo fills from the ground up while a page loads. */
const Loader = ({ label = 'Loading' }) => (
  <div role="status" className="flex min-h-[60svh] items-center justify-center">
    <div className="relative">
      <Logo className="h-14 opacity-20 grayscale" />
      <div className="mark-fill absolute inset-0"><Logo className="h-14" /></div>
    </div>
    <span className="sr-only">{label}</span>
  </div>
);

export default Loader;
