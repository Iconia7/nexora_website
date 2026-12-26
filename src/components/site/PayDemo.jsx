import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion as Motion } from 'framer-motion';
import { Check, RotateCcw } from 'lucide-react';

const EASE = [0.22, 1, 0.36, 1];
const ORDERS = [['1041', 'Achieng', '820'], ['1042', 'Kamau', '2,300']];
const NOTES = {
  ready: 'The order is saved before any money moves, so nothing is lost if the customer stops here.',
  prompt: 'Safaricom sends the request to the customer’s own phone. The business never sees the PIN.',
  sending: 'Safaricom tells the shop the result directly. Nobody reads an SMS.',
  paid: 'The payment matched itself to order 1043. The team can pack it now.',
};
const STATUS = { ready: 'Waiting', prompt: 'Request sent', sending: 'Checking', paid: 'Paid, ready to pack' };

/** A checkout to tap through. Nothing here talks to a payment service. */
const PayDemo = () => {
  const [step, setStep] = useState('ready');
  const [pin, setPin] = useState(0);

  useEffect(() => {
    if (step === 'prompt' && pin < 4) {
      const t = setTimeout(() => setPin(pin + 1), pin ? 260 : 900);
      return () => clearTimeout(t);
    }
    if (step === 'sending') {
      const t = setTimeout(() => setStep('paid'), 1500);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [step, pin]);

  const restart = () => {
    setPin(0);
    setStep('ready');
  };
  const btn = 'w-full rounded-full bg-[#20252b] py-3.5 text-[0.95rem] font-semibold text-white transition-transform active:scale-[0.97]';

  return (
    <section className="bg-panel" style={{ borderBottomLeftRadius: 'clamp(110px, 18vw, 280px)' }}>
      <div className="wrap py-[clamp(64px,8vw,120px)]">
        <h2 className="t-1">Pay for an order yourself</h2>
        <p className="copy mt-2">Tap through what the customer sees and what the business sees. No real money moves.</p>

        <div className="mt-12 grid items-center gap-12 md:grid-cols-[300px_1fr] md:gap-[6vw]">
          <div className="relative mx-auto h-[570px] w-[290px] overflow-hidden rounded-[42px] border-[8px] border-[#20252b] bg-white text-[#20252b] md:mx-0">
            <div className="flex h-full flex-col">
              <div className="bg-[#f3d9bd] px-6 pb-6 pt-10 font-display text-[1.6rem]">Checkout</div>
              <div className="flex flex-1 flex-col px-6 py-6">
                <p className="text-[0.9rem]">Order 1043</p>
                <p className="font-display text-[2.3rem] leading-tight">KES 1,450</p>
                <p className="text-[0.9rem] text-[#565a60]">Two items, delivered today</p>
                <div className="grid flex-1 place-items-center">
                  {step === 'paid' && (
                    <Motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 220, damping: 14 }} className="grid h-24 w-24 place-items-center rounded-full bg-[#971b33] text-white">
                      <Check size={42} />
                    </Motion.div>
                  )}
                </div>
                {step === 'paid' ? (
                  <button type="button" onClick={restart} className={`${btn} flex items-center justify-center gap-2`}><RotateCcw size={16} /> Pay again</button>
                ) : (
                  <button type="button" onClick={() => setStep('prompt')} disabled={step !== 'ready'} className={btn}>Pay with M-Pesa</button>
                )}
              </div>
            </div>

            <AnimatePresence>
              {(step === 'prompt' || step === 'sending') && (
                <Motion.div key="shade" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 flex items-center bg-black/55 p-4">
                  <Motion.div initial={{ y: 40 }} animate={{ y: 0 }} exit={{ y: 40 }} transition={{ duration: 0.4, ease: EASE }} className="w-full rounded-[18px] bg-white p-5">
                    <p className="text-[0.95rem]">Pay KES 1,450 for order 1043? Enter your M-Pesa PIN.</p>
                    <div className="my-6 flex justify-center gap-4" aria-hidden="true">
                      {[0, 1, 2, 3].map((d) => (
                        <span key={d} className={`h-3.5 w-3.5 rounded-full border-2 border-[#20252b] transition-colors ${d < pin ? 'bg-[#20252b]' : ''}`} />
                      ))}
                    </div>
                    <button type="button" disabled={pin < 4 || step === 'sending'} onClick={() => setStep('sending')} className={`${btn} disabled:opacity-40`}>
                      {step === 'sending' ? 'Sending' : 'Send'}
                    </button>
                  </Motion.div>
                </Motion.div>
              )}
            </AnimatePresence>
          </div>

          <div>
            <table className="w-full text-left text-[0.95rem] sm:text-[1.05rem]">
              <thead className="text-muted">
                <tr>{['Order', 'Customer', 'KES', 'Status'].map((h) => <th key={h} scope="col" className="pb-3 pr-3 font-normal">{h}</th>)}</tr>
              </thead>
              <tbody>
                {ORDERS.map(([a, b, c]) => (
                  <tr key={a} className="border-t border-hair">
                    <td className="py-5 pr-3">{a}</td><td className="pr-3">{b}</td><td className="pr-3">{c}</td><td>Paid, packed</td>
                  </tr>
                ))}
                <tr className={`border-t border-hair font-semibold transition-colors duration-700 ${step === 'paid' ? 'text-accent' : ''}`}>
                  <td className="py-5 pr-3">1043</td><td className="pr-3">You</td><td className="pr-3">1,450</td>
                  <td className="relative h-[4.6em] w-[34%] overflow-hidden">
                    <AnimatePresence initial={false}>
                      <Motion.span key={step} className="absolute inset-y-0 flex items-center" initial={{ y: '70%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '-70%', opacity: 0 }} transition={{ duration: 0.45, ease: EASE }}>
                        {STATUS[step]}
                      </Motion.span>
                    </AnimatePresence>
                  </td>
                </tr>
              </tbody>
            </table>
            <p className="mt-6 min-h-[3.4em] max-w-[48ch]" aria-live="polite">{NOTES[step]}</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PayDemo;
