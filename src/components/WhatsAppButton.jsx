import React, { useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { useCompany } from '../context/CompanyContext';

/**
 * Appears once the visitor is past the header. On phones it steps aside while
 * they read down the page and comes back when they scroll up.
 */
const WhatsAppButton = () => {
  const { company } = useCompany();
  const [shown, setShown] = useState(false);
  const [down, setDown] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) > 6) {
        setDown(y > last);
        last = y;
      }
      const left = document.documentElement.scrollHeight - y - window.innerHeight;
      setShown(y > window.innerHeight * 0.8 && left > 700);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const text = encodeURIComponent(`Hello ${company.legalName}, I am interested in your services.`);
  return (
    <a
      href={`https://wa.me/${company.whatsapp}?text=${text}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      tabIndex={shown ? 0 : -1}
      className={`fixed bottom-5 right-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-inv text-inv-ink transition-transform duration-500 ease-build hover:scale-110 ${shown ? (down ? 'max-md:translate-y-24' : '') : 'translate-y-24'}`}
    >
      <MessageCircle size={24} strokeWidth={1.7} />
    </a>
  );
};

export default WhatsAppButton;
