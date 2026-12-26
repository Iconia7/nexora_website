import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { initiateStkPush, checkPaymentStatus } from './api';
import Loader from './components/Loader';
import { Pill } from './components/site/Buttons';
import Dialog from './components/site/Dialog';

export default function MpesaModal({ isOpen, onClose, total, onPaymentSuccess, item, size }) {
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState('input');

  const handlePay = async () => {
    if (phone.length < 10) {
      toast.error('Please enter a valid phone number (e.g., 0712345678)');
      return;
    }

    setLoading(true);

    try {
      const res = await initiateStkPush({
        phone,
        amount: total,
        product_id: item.id,
        item_name: `${item.name}${size ? ` (${size})` : ''}`,
        item_category: item.category || 'Merchandise',
        size,
        customer_name: name,
        customer_email: email,
      });

      const data = res.data;

      if (data.ResponseCode === '0') {
        const checkoutID = data.CheckoutRequestID;
        setStep('success');
        checkStatus(checkoutID);
      } else {
        toast.error('STK Push Failed: ' + (data.errorMessage || 'Unknown Error'));
        setLoading(false);
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.error || 'M-Pesa did not respond. Try again.');
      setLoading(false);
    }
  };

  const checkStatus = async (checkoutID) => {
    let attempts = 0;
    const maxAttempts = 20;

    const interval = setInterval(async () => {
      attempts++;
      try {
        const res = await checkPaymentStatus(checkoutID);
        const data = res.data;

        if (data.status === 'PAID' || data.status === 'COMPLETED') {
          clearInterval(interval);
          onPaymentSuccess({
            receipt: data.mpesa_receipt || data.checkout_request_id,
            phone,
          });
          onClose();
        } else if (data.status === 'FAILED') {
          clearInterval(interval);
          toast.error('Payment Failed');
          setStep('input');
          setLoading(false);
        }
      } catch (error) {
        console.log('Polling error', error);
      }

      if (attempts >= maxAttempts) {
        clearInterval(interval);
        toast.error('Timeout. Did you enter your PIN?');
        setStep('input');
        setLoading(false);
      }
    }, 3000);
  };

  return (
    <Dialog open={isOpen} onClose={onClose} label="Pay with M-Pesa">
      <div className="p-6 pt-8 sm:p-10">
        {step === 'input' ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handlePay();
            }}
          >
            <h2 className="t-2 pr-14">Pay with M-Pesa</h2>
            <p className="mt-3 text-muted">{item.name}, size {size}</p>
            <p className="t-1 mt-5">KES {Number(total).toLocaleString()}</p>
            <label htmlFor="mpesa-name" className="label mt-7">Your name</label>
            <input id="mpesa-name" name="name" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} className="input" />
            <label htmlFor="mpesa-email" className="label mt-5">Email for your receipt</label>
            <input id="mpesa-email" name="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input" />
            <label htmlFor="mpesa-phone" className="label mt-5">M-Pesa phone number</label>
            <input id="mpesa-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="0712345678" value={phone} onChange={(e) => setPhone(e.target.value)} className="input" />
            <p className="mt-3 text-[0.95rem] text-muted">Safaricom sends a prompt to this phone. You approve it with your M-Pesa PIN.</p>
            <Pill type="submit" busy={loading} disabled={loading} className="mt-7">{loading ? 'Sending' : 'Send the prompt'}</Pill>
          </form>
        ) : (
          <div role="status">
            <h2 className="t-2 pr-14">Check your phone</h2>
            <p className="copy mt-4">
              We sent an M-Pesa prompt to <strong className="text-ink">{phone}</strong>. Enter your PIN to finish the order.
            </p>
            <div className="mt-8"><Loader label="Waiting for M-Pesa" /></div>
          </div>
        )}
      </div>
    </Dialog>
  );
}
