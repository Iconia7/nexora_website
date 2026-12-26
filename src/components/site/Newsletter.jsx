import React, { useId, useRef, useState } from 'react';
import ReCAPTCHA from 'react-google-recaptcha';
import toast from 'react-hot-toast';
import { subscribeNewsletter } from '../../api';
import { useTheme } from '../../context/ThemeContext';
import { Pill } from './Buttons';

/** Email sign-up. The robot check appears once someone starts typing. */
const Newsletter = ({ submitLabel = 'Tell me', done = 'You are on the list.' }) => {
  const id = useId();
  const { theme } = useTheme();
  const captcha = useRef(null);
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (!captcha.current?.getValue()) {
      toast.error('Tick the box to show you are not a robot.');
      return;
    }
    setStatus('loading');
    try {
      const res = await subscribeNewsletter(email);
      setMessage(res.data?.already_subscribed ? 'You are already on the list.' : done);
      setStatus('sent');
    } catch (err) {
      console.error('Error subscribing:', err);
      setStatus('error');
      captcha.current?.reset();
    }
  };

  if (status === 'sent') return <p role="status" className="t-3">{message}</p>;

  return (
    <form onSubmit={submit}>
      <label className="label" htmlFor={id}>Email address</label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input id={id} type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input min-w-0 flex-1" />
        <Pill type="submit" busy={status === 'loading'} disabled={status === 'loading'} className="justify-between">
          {status === 'loading' ? 'Sending' : submitLabel}
        </Pill>
      </div>
      {email && (
        <div className="mt-4 min-h-[78px] overflow-x-auto">
          <ReCAPTCHA key={theme} ref={captcha} sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY} theme={theme} />
        </div>
      )}
      {status === 'error' && <p role="alert" className="mt-3 font-semibold text-accent">That did not go through. Check the address and try again.</p>}
    </form>
  );
};

export default Newsletter;
