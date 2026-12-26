import React, { useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import ReCAPTCHA from 'react-google-recaptcha';
import toast from 'react-hot-toast';
import { MessageCircle } from 'lucide-react';
import { submitContactMessage } from '../../api';
import { useCompany } from '../../context/CompanyContext';
import { useTheme } from '../../context/ThemeContext';
import { Pill, Ring } from './Buttons';

const EMPTY = { name: '', email: '', phone: '', message: '' };

/** One enquiry form for the whole site. `compose` can add context to the message. */
const EnquiryForm = ({ source, service = 'General enquiry', messageLabel = 'Your message', messageOptional = false, submitLabel = 'Send message', compose, whatsapp = false }) => {
  const { company } = useCompany();
  const { theme } = useTheme();
  const id = useId();
  const captcha = useRef(null);
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState('idle');

  const set = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  const text = () => (compose ? compose(form.message) : form.message);

  const submit = async (e) => {
    e.preventDefault();
    if (!captcha.current?.getValue()) {
      toast.error('Tick the box to show you are not a robot.');
      return;
    }
    setStatus('loading');
    try {
      await submitContactMessage({ ...form, message: text(), service, source });
      setStatus('sent');
      setForm(EMPTY);
    } catch (err) {
      console.error('Error sending enquiry:', err);
      setStatus('error');
      captcha.current?.reset();
    }
  };

  if (status === 'sent') {
    return (
      <div role="status" className="rounded-[26px] bg-panel p-8 sm:p-10">
        <h3 className="t-2">Message sent</h3>
        <p className="copy mt-3">You get a reply within one business day.</p>
        <button type="button" onClick={() => setStatus('idle')} className="link mt-5 font-semibold">
          Send another message
        </button>
      </div>
    );
  }

  const field = (name, label, props) => (
    <div>
      <label className="label" htmlFor={`${id}-${name}`}>{label}</label>
      <input id={`${id}-${name}`} name={name} value={form[name]} onChange={set} className="input" {...props} />
    </div>
  );

  return (
    <form onSubmit={submit} className="min-w-0 space-y-6">
      {field('name', 'Your name', { autoComplete: 'name', required: true })}
      <div className="grid gap-6 sm:grid-cols-2">
        {field('email', 'Email', { type: 'email', autoComplete: 'email', required: true })}
        {field('phone', 'Phone (optional)', { type: 'tel', autoComplete: 'tel' })}
      </div>
      <div>
        <label className="label" htmlFor={`${id}-message`}>{messageLabel}</label>
        <textarea id={`${id}-message`} name="message" rows={5} value={form.message} onChange={set} required={!messageOptional} className="input resize-y" />
      </div>
      <div className="min-h-[78px] overflow-x-auto">
        <ReCAPTCHA key={theme} ref={captcha} sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY} theme={theme} />
      </div>
      {status === 'error' && (
        <p role="alert" className="font-semibold text-accent">
          Your message did not go through. Try again, or call {company.phone}.
        </p>
      )}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Pill type="submit" busy={status === 'loading'} disabled={status === 'loading'}>
          {status === 'loading' ? 'Sending' : submitLabel}
        </Pill>
        {whatsapp && (
          <Ring icon={MessageCircle} href={`https://wa.me/${company.whatsapp}?text=${encodeURIComponent(text())}`}>
            Send it on WhatsApp
          </Ring>
        )}
      </div>
      <p className="text-[0.95rem] text-muted">
        We use your details only to answer your message. See our <Link to="/privacy" className="link">privacy policy</Link>.
      </p>
    </form>
  );
};

export default EnquiryForm;
