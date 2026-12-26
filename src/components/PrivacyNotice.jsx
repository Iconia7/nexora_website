import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion as Motion } from 'framer-motion';
import { useCompany } from '../context/CompanyContext';

const PrivacyNotice = () => {
  const { company } = useCompany();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (localStorage.getItem('nexora_cookie_consent')) return undefined;
    const timer = setTimeout(() => setIsVisible(true), 6000);
    return () => clearTimeout(timer);
  }, []);

  const accept = () => {
    localStorage.setItem('nexora_cookie_consent', 'true');
    setIsVisible(false);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <Motion.div
          initial={{ y: '130%' }}
          animate={{ y: 0 }}
          exit={{ y: '130%' }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          role="region"
          aria-label="Cookie notice"
          className="fixed inset-x-3 bottom-3 z-50 rounded-[24px] bg-inv p-6 text-inv-ink sm:left-auto sm:right-5 sm:max-w-[400px]"
        >
          <p className="text-[0.95rem]">
            {company.legalName} uses essential cookies and reCAPTCHA to keep forms safe. Read the{' '}
            <Link to="/privacy" className="underline underline-offset-4">privacy policy</Link>.
          </p>
          <div className="mt-4 flex gap-5 font-semibold">
            <button type="button" onClick={accept} className="rounded-full bg-inv-ink px-6 py-2.5 text-inv">Accept</button>
            <button type="button" onClick={() => setIsVisible(false)}>Not now</button>
          </div>
        </Motion.div>
      )}
    </AnimatePresence>
  );
};

export default PrivacyNotice;
