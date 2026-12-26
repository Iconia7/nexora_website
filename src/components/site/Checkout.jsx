import React, { useRef, useState } from 'react';
import { CheckCircle } from 'lucide-react';
import ReCAPTCHA from 'react-google-recaptcha';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import { usePaystackPayment } from 'react-paystack';
import { checkOrderStatus, initiateStkPush, notifyPricingOrder } from '../../api';
import ncsLogoDark from '../../assets/ncs_logo_dark_bg.png';
import { useCompany } from '../../context/CompanyContext';
import { useTheme } from '../../context/ThemeContext';
import { Pill } from './Buttons';

const KRA_PIN_REGEX = /^[AP]\d{9}[A-Z]$/i;

const loadLogoDataUrl = (src) =>
  new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        resolve({
          dataUrl: canvas.toDataURL('image/png'),
          width: canvas.width,
          height: canvas.height,
        });
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });

const METHODS = [
  { key: 'mpesa', label: 'M-Pesa', note: 'We send an M-Pesa request to your phone. Enter your PIN to pay.' },
  { key: 'card', label: 'Card', note: 'Pay with Visa or Mastercard through Paystack.' },
  { key: 'invoice', label: 'Invoice', note: 'A PDF proforma invoice downloads now, and a copy goes to your email.' },
];

/** Pays the full plan price, or issues a proforma invoice. */
const Checkout = ({ plan: selectedPlan }) => {
  const { company: COMPANY, formatAddress } = useCompany();
  const { theme } = useTheme();
  const [paymentMethod, setPaymentMethod] = useState('mpesa');
  const [orderLoading, setOrderLoading] = useState(false);
  const [status, setStatus] = useState('idle');
  const [pendingRef, setPendingRef] = useState('');
  const captchaRef = useRef(null);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', mpesaCode: '', requiresEtims: false, kraPin: '' });

  const [cardRef, setCardRef] = useState(() => `NCS-${crypto.randomUUID()}`);

  const onPaystackSuccess = (reference) => {
    finalizeOrder('Paid via Card', reference.reference, 'card');
  };

  const onPaystackClose = () => {
    toast('Payment window closed.');
    setCardRef(`NCS-${crypto.randomUUID()}`);
    setOrderLoading(false);
  };

  const PAYSTACK_PAGE_LINK = 'https://paystack.shop/pay/x259a1rre3';
  const PAYSTACK_PUBLIC_KEY = 'pk_live_6cdd6363ff6f142ba84eb1cd87d1117f41c8c2fc';

  const paystackConfig = {
    reference: cardRef,
    email: formData.email,
    amount: selectedPlan ? parseInt(String(selectedPlan.price).replace(/,/g, ''), 10) * 100 : 0,
    publicKey: PAYSTACK_PUBLIC_KEY,
    currency: 'KES',
  };

  const initializePayment = usePaystackPayment(paystackConfig);

  const validateContactAndTax = () => {
    if (!formData.name || !formData.email || !formData.phone) {
      toast.error('Please fill in your contact details first.');
      return false;
    }
    if (formData.requiresEtims) {
      const cleanedPin = formData.kraPin.trim().toUpperCase();
      if (!cleanedPin) {
        toast.error('Please enter your Company / Buyer KRA PIN for eTIMS.');
        return false;
      }
      if (!KRA_PIN_REGEX.test(cleanedPin)) {
        toast.error('Enter a valid KRA PIN (e.g. P051234567X or A001234567X).');
        return false;
      }
    }
    return true;
  };

  const handleCardPay = () => {
    if (!validateContactAndTax()) return;
    setOrderLoading(true);
    initializePayment(onPaystackSuccess, onPaystackClose);
  };

  const generatePDF = async (docType, paymentDetails) => {
    const doc = new jsPDF();
    const date = new Date().toLocaleDateString('en-KE', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const isReceipt = docType === 'Receipt';
    const buyerPin = formData.requiresEtims ? formData.kraPin.trim().toUpperCase() : '';
    const isNumericPrice = selectedPlan.price !== 'Custom' && selectedPlan.price !== 'Quote Based';
    const amountLabel = isNumericPrice ? `KES ${selectedPlan.price}` : String(selectedPlan.price);

    // 1. Branded Deep Navy Header with Embedded NCS Logo + Crimson Accent Rule
    doc.setFillColor(2, 2, 48);
    doc.rect(0, 0, 210, 44, 'F');
    doc.setFillColor(167, 0, 42);
    doc.rect(0, 44, 210, 2.2, 'F');

    const logoInfo = await loadLogoDataUrl(ncsLogoDark);
    if (logoInfo?.dataUrl) {
      const targetW = 54;
      const targetH = Number(((logoInfo.height / logoInfo.width) * targetW).toFixed(2));
      doc.addImage(logoInfo.dataUrl, 'PNG', 18, 12, targetW, targetH);
    } else {
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.text(COMPANY.legalName.toUpperCase(), 18, 24);
    }

    // Right-aligned corporate header details
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10.5);
    doc.setFont('helvetica', 'bold');
    doc.text(COMPANY.legalName, 192, 16, { align: 'right' });

    doc.setTextColor(215, 222, 238);
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'normal');
    doc.text(formatAddress(), 192, 22, { align: 'right' });
    doc.text(`${COMPANY.email}  |  ${COMPANY.phone}`, 192, 27.5, { align: 'right' });
    const regLine = [
      COMPANY.registrationNumber ? `Reg: ${COMPANY.registrationNumber}` : '',
      COMPANY.kraPin ? `KRA PIN: ${COMPANY.kraPin}` : '',
    ]
      .filter(Boolean)
      .join('  |  ');
    if (regLine) {
      doc.text(regLine, 192, 33, { align: 'right' });
    } else {
      doc.text(COMPANY.siteUrl.replace(/^https?:\/\//, ''), 192, 33, { align: 'right' });
    }

    // 2. Document Title & Status Pill
    doc.setTextColor(14, 16, 36);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text(isReceipt ? 'OFFICIAL RECEIPT' : 'PROFORMA INVOICE', 192, 60, { align: 'right' });

    if (isReceipt) {
      doc.setFillColor(236, 253, 245);
      doc.roundedRect(156, 64, 36, 8, 2, 2, 'F');
      doc.setTextColor(4, 120, 87);
      doc.setFontSize(9.5);
      doc.setFont('helvetica', 'bold');
      doc.text('STATUS: PAID', 174, 69.5, { align: 'center' });
    } else {
      doc.setFillColor(252, 232, 236);
      doc.roundedRect(150, 64, 42, 8, 2, 2, 'F');
      doc.setTextColor(167, 0, 42);
      doc.setFontSize(9.5);
      doc.setFont('helvetica', 'bold');
      doc.text('STATUS: UNPAID', 171, 69.5, { align: 'center' });
    }

    doc.setTextColor(75, 80, 104);
    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'normal');
    doc.text(`Date: ${date}`, 192, 80, { align: 'right' });
    doc.text(`Reference: ${paymentDetails.ref}`, 192, 85.5, { align: 'right' });

    // 3. Bill To
    doc.setTextColor(167, 0, 42);
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'bold');
    doc.text('BILL TO', 18, 58);

    doc.setTextColor(14, 16, 36);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(formData.name.toUpperCase(), 18, 65);

    doc.setTextColor(75, 80, 104);
    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'normal');
    doc.text(formData.email, 18, 71);
    doc.text(formData.phone, 18, 76.5);
    if (buyerPin) {
      doc.setTextColor(2, 2, 48);
      doc.setFont('helvetica', 'bold');
      doc.text(`Buyer KRA PIN (eTIMS): ${buyerPin}`, 18, 82.5);
    }

    // 4. Line Items Table
    const tableTop = 96;
    doc.setFillColor(246, 247, 251);
    doc.setDrawColor(230, 232, 240);
    doc.rect(18, tableTop, 174, 10, 'FD');

    doc.setTextColor(14, 16, 36);
    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'bold');
    doc.text('SERVICE DESCRIPTION', 22, tableTop + 6.5);
    doc.text('AMOUNT', 188, tableTop + 6.5, { align: 'right' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(14, 16, 36);
    doc.text(`${selectedPlan.plan} (${selectedPlan.category})`, 22, tableTop + 19);
    doc.setFont('helvetica', 'bold');
    doc.text(amountLabel, 188, tableTop + 19, { align: 'right' });

    let nextY = tableTop + 26;
    if (isReceipt) {
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 106, 128);
      doc.text(
        `Paid via: ${paymentDetails.method === 'card' ? 'Visa / Mastercard (Paystack)' : 'M-Pesa (Safaricom)'}`,
        22,
        nextY
      );
      doc.text(`Transaction ID: ${paymentDetails.mpesaCode}`, 22, nextY + 5.5);
      nextY += 13;
    }

    // 5. Total Bar
    doc.setDrawColor(2, 2, 48);
    doc.setLineWidth(0.6);
    doc.line(18, nextY + 4, 192, nextY + 4);
    doc.setLineWidth(0.2);

    doc.setFontSize(11.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(14, 16, 36);
    doc.text(isReceipt ? 'TOTAL PAID:' : 'TOTAL AMOUNT DUE:', 110, nextY + 13);
    doc.setTextColor(isReceipt ? 4 : 167, isReceipt ? 120 : 0, isReceipt ? 87 : 42);
    doc.text(amountLabel, 188, nextY + 13, { align: 'right' });

    let cursorY = nextY + 24;

    // 6. KRA eTIMS Notice (when requested)
    if (buyerPin) {
      doc.setFillColor(246, 247, 251);
      doc.setDrawColor(2, 2, 48);
      doc.roundedRect(18, cursorY, 174, 20, 2, 2, 'FD');
      doc.setFillColor(167, 0, 42);
      doc.rect(18, cursorY, 2.5, 20, 'F');

      doc.setTextColor(2, 2, 48);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.text('KRA eTIMS TAX INVOICE / RECEIPT REQUESTED', 24, cursorY + 6.5);

      doc.setTextColor(75, 80, 104);
      doc.setFontSize(8.2);
      doc.setFont('helvetica', 'normal');
      doc.text(
        `Buyer KRA PIN ${buyerPin} recorded. This instant PDF is a commercial ${isReceipt ? 'payment receipt' : 'proforma invoice'}.`,
        24,
        cursorY + 12
      );
      doc.text(
        'Our accounts desk will email your signed KRA eTIMS tax invoice (with CU Number & QR code) upon confirmation.',
        24,
        cursorY + 16.5
      );
      cursorY += 27;
    }

    // 7. Payment Instructions (Proforma Invoice)
    if (!isReceipt) {
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(230, 232, 240);
      doc.roundedRect(18, cursorY, 174, 52, 2, 2, 'FD');
      doc.setFillColor(2, 2, 48);
      doc.rect(18, cursorY, 2.5, 52, 'F');

      doc.setTextColor(2, 2, 48);
      doc.setFontSize(9.5);
      doc.setFont('helvetica', 'bold');
      doc.text('OFFICIAL PAYMENT INSTRUCTIONS', 24, cursorY + 8);

      // Left column — M-Pesa
      doc.setFontSize(8.8);
      doc.setTextColor(14, 16, 36);
      doc.setFont('helvetica', 'bold');
      doc.text('KENYA (M-PESA PAYBILL)', 24, cursorY + 16);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(75, 80, 104);
      doc.text('Paybill: 4041463', 24, cursorY + 22);
      doc.text(`Account: ${selectedPlan.plan.substring(0, 12).toUpperCase()}`, 24, cursorY + 27.5);

      // Right column — KCB Bank
      doc.setDrawColor(230, 232, 240);
      doc.line(102, cursorY + 12, 102, cursorY + 34);

      doc.setTextColor(14, 16, 36);
      doc.setFont('helvetica', 'bold');
      doc.text('BANK TRANSFER (LOCAL & INT\'L)', 108, cursorY + 16);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(75, 80, 104);
      doc.text('Bank: KCB Bank', 108, cursorY + 22);
      doc.text(`Account Name: ${COMPANY.legalName}`, 108, cursorY + 27.5);
      doc.text('Account No: 1358337365   |   SWIFT: KCBLKENX', 108, cursorY + 33);

      // Bottom strip — Paystack
      doc.line(24, cursorY + 38, 186, cursorY + 38);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(14, 16, 36);
      doc.text('PAY ONLINE (CARD):', 24, cursorY + 45.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(167, 0, 42);
      doc.text(PAYSTACK_PAGE_LINK, 62, cursorY + 45.5);
      cursorY += 59;
    }

    doc.setFontSize(9.5);
    doc.setTextColor(75, 80, 104);
    doc.text(`Thank you for doing business with ${COMPANY.legalName}.`, 18, Math.min(cursorY + 6, 265));

    // 8. Corporate Ltd Footer
    doc.setDrawColor(230, 232, 240);
    doc.line(18, 275, 192, 275);
    doc.setFontSize(7.8);
    doc.setTextColor(122, 127, 150);
    doc.text(
      `${COMPANY.legalName} — Private Limited Company incorporated in the Republic of Kenya under the Companies Act, 2015.`,
      18,
      281
    );
    doc.text(`${formatAddress()}  |  ${COMPANY.email}  |  ${COMPANY.phone}`, 18, 286);

    return doc;
  };

  const handleChange = (e) => {
    const { name, type, value, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : name === 'kraPin' ? value.toUpperCase() : value,
    }));
  };

  const handleInvoice = (e) => {
    e.preventDefault();

    if (!validateContactAndTax()) return;

    const token = captchaRef.current?.getValue();
    if (!token) {
      toast.error('Please verify that you are not a robot.');
      return;
    }

    setOrderLoading(true);
    finalizeOrder('Pending Invoice', 'N/A', 'invoice');
  };

  const handleMpesaPay = async (e) => {
    e.preventDefault();

    if (!validateContactAndTax()) return;

    const token = captchaRef.current?.getValue();
    if (!token) {
      toast.error('Please verify that you are not a robot.');
      return;
    }

    if (selectedPlan.price === 'Custom' || selectedPlan.price === 'Quote Based') {
      toast.error('For Custom plans, please generate an Invoice.');
      setPaymentMethod('invoice');
      return;
    }

    setOrderLoading(true);
    const cleanPrice = parseInt(String(selectedPlan.price).replace(/,/g, ''), 10);
    const accountRefName = selectedPlan.plan.substring(0, 12);

    try {
      const res = await initiateStkPush({
        phone: formData.phone,
        plan_id: selectedPlan.id,
        amount: cleanPrice,
        plan_name: selectedPlan.plan,
        item_name: selectedPlan.plan,
        item_category: selectedPlan.category || 'Service Package',
        customer_name: formData.name,
        customer_email: formData.email,
        accountRef: accountRefName,
        requires_etims: formData.requiresEtims,
        customer_kra_pin: formData.requiresEtims ? formData.kraPin.trim().toUpperCase() : '',
      });

      if (res.data.ResponseCode === '0') {
        toast.success(`STK Push sent to ${formData.phone}. Enter PIN!`);
        const checkoutID = res.data.CheckoutRequestID;
        pollPaymentStatus(checkoutID);
      } else {
        toast.error('STK Push Failed: ' + res.data.errorMessage);
        setOrderLoading(false);
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.error || 'M-Pesa did not respond. Try again.');
      setOrderLoading(false);
    }
  };

  const pollPaymentStatus = async (checkoutID) => {
    let attempts = 0;
    const maxAttempts = 20;

    const interval = setInterval(async () => {
      attempts++;
      try {
        const res = await checkOrderStatus(checkoutID);

        if (res.data.status === 'PAID' || res.data.status === 'COMPLETED') {
          clearInterval(interval);
          await finalizeOrder('Paid via M-Pesa', res.data.mpesa_receipt || res.data.checkout_request_id);
        } else if (res.data.status === 'FAILED') {
          clearInterval(interval);
          toast.error('Payment failed or cancelled.');
          setOrderLoading(false);
        }
      } catch {
        // continue polling
      }

      if (attempts >= maxAttempts) {
        clearInterval(interval);
        toast.error('Payment Timeout. Please try again.');
        setOrderLoading(false);
      }
    }, 3000);
  };

  const orderDetails = (method, ref) => ({
    plan_id: selectedPlan.id,
    customer_name: formData.name,
    customer_email: formData.email,
    customer_phone: formData.phone,
    item_name: selectedPlan.plan,
    item_category: selectedPlan.category || 'General',
    amount: selectedPlan.price,
    payment_method: method,
    doc_type: method === 'card' ? 'Receipt' : 'Invoice',
    ref_code: ref,
    paystack_link: PAYSTACK_PAGE_LINK,
    requires_etims: formData.requiresEtims,
    customer_kra_pin: formData.requiresEtims ? formData.kraPin.trim().toUpperCase() : '',
  });

  const confirmCard = async (ref) => {
    for (let attempt = 0; attempt < 4; attempt += 1) {
      if (attempt) await new Promise((resolve) => setTimeout(resolve, 2500));
      try {
        const res = await notifyPricingOrder(orderDetails('card', ref));
        if (res.data.payment_status !== 'PENDING') return true;
      } catch (err) {
        console.warn('Card payment not confirmed yet:', err);
      }
    }
    return false;
  };

  const finalizeOrder = async (paymentStatus, receiptRef = 'N/A', methodUsed = 'mpesa') => {
    try {
      if (methodUsed === 'card') {
        // The receipt is only issued once our server has confirmed the money with Paystack.
        const confirmed = await confirmCard(receiptRef);
        if (!confirmed) {
          setPendingRef(receiptRef);
          setStatus('pending');
          setOrderLoading(false);
          return;
        }
      }

      const isPaid = paymentStatus.includes('Paid');
      const docType = isPaid ? 'Receipt' : 'Invoice';
      const refNumber = isPaid ? receiptRef : `INV-${Math.floor(Math.random() * 10000)}`;

      const pdfDoc = await generatePDF(docType, {
        ref: refNumber,
        mpesaCode: receiptRef,
        method: methodUsed,
      });

      pdfDoc.save(`Nexora_${docType}_${selectedPlan.plan.replace(/\s/g, '_')}.pdf`);

      // For M-Pesa, the backend callback already dispatches the receipt via Zoho SMTP.
      // Card payments were confirmed above. Invoices are recorded and emailed here.
      if (methodUsed === 'invoice') {
        try {
          await notifyPricingOrder(orderDetails('invoice', refNumber));
        } catch (notifyErr) {
          console.warn('Billing email notification skipped:', notifyErr);
        }
      }

      setStatus('success');
      toast.success(isPaid ? 'Payment Confirmed! Receipt Downloaded.' : 'Invoice Generated & Downloaded!');
            setOrderLoading(false);
    } catch (error) {
      console.error('Save Error', error);
      toast.error('Order saved, check your email but PDF generation failed.');
      setOrderLoading(false);
    }
  };

  const priceLabel = `${/^[\d,.]+$/.test(selectedPlan.price) ? 'KES ' : ''}${selectedPlan.price}`;
  const pay = { mpesa: handleMpesaPay, card: handleCardPay, invoice: handleInvoice }[paymentMethod];
  const payLabel = { mpesa: 'Pay with M-Pesa', card: 'Pay with card', invoice: 'Get the invoice' }[paymentMethod];
  const field = (name, label, props) => (
    <div>
      <label className="label" htmlFor={`co-${name}`}>{label}</label>
      <input id={`co-${name}`} name={name} value={formData[name]} onChange={handleChange} className="input" {...props} />
    </div>
  );

  return (
    <div className="grid md:grid-cols-[0.75fr_1fr]">
      <div className="flex flex-col justify-between gap-10 bg-panel p-7 sm:p-9 md:rounded-br-[120px]">
        <div>
          <h2 className="t-2 !text-[2.2rem] pr-12 md:pr-0">{selectedPlan.plan}</h2>
          <p className="mt-2 text-muted">{selectedPlan.category}</p>
        </div>
        <div>
          <p className="text-muted">Full price, paid now</p>
          <p className="t-2 !text-[2.4rem]">{priceLabel}</p>
          <p className="mt-4 text-[0.95rem] text-muted">Billed by {COMPANY.legalName}</p>
        </div>
      </div>

      <div className="p-7 sm:p-9">
        {status === 'success' ? (
          <div className="flex h-full flex-col justify-center py-10" role="status">
            <CheckCircle size={44} strokeWidth={1.4} className="text-accent" />
            <h3 className="t-2 mt-5">{paymentMethod === 'invoice' ? 'Invoice ready' : 'Payment received'}</h3>
            <p className="copy mt-3">
              Your PDF has downloaded and a copy is on its way to {formData.email}.
              {formData.requiresEtims && formData.kraPin && ' Our accounts desk will email your signed KRA eTIMS invoice.'}
            </p>
          </div>
        ) : status === 'pending' ? (
          <div className="flex h-full flex-col justify-center py-10" role="status">
            <h3 className="t-2 pr-14">We are checking your payment</h3>
            <p className="copy mt-3">
              Paystack has not confirmed it to us yet. Do not pay again. We will check it and write to you at {formData.email}.
            </p>
            <p className="mt-5 text-muted">Your payment reference</p>
            <p className="break-all font-semibold">{pendingRef}</p>
            <p className="mt-5">Questions? Call {COMPANY.phone}.</p>
          </div>
        ) : (
          <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); pay(e); }}>
            <div role="group" aria-label="How to pay" className="flex gap-7 pr-14 text-[1.35rem]">
              {METHODS.map((m) => (
                <button key={m.key} type="button" aria-pressed={paymentMethod === m.key} onClick={() => setPaymentMethod(m.key)} className="opt">{m.label}</button>
              ))}
            </div>
            <p className="text-[0.95rem] text-muted">{METHODS.find((m) => m.key === paymentMethod).note}</p>
            {field('name', 'Name or company', { autoComplete: 'name' })}
            {field('email', 'Billing email', { type: 'email', autoComplete: 'email' })}
            {field('phone', 'Phone', { type: 'tel', autoComplete: 'tel', placeholder: '07XX XXX XXX' })}
            <label className="flex cursor-pointer items-start gap-3">
              <input type="checkbox" name="requiresEtims" checked={formData.requiresEtims} onChange={handleChange} className="mt-1.5 h-4 w-4 accent-[var(--accent)]" />
              <span>I need a KRA eTIMS tax invoice</span>
            </label>
            {formData.requiresEtims && field('kraPin', 'KRA PIN', { maxLength: 11, placeholder: 'P051234567X' })}
            <div className="min-h-[78px] overflow-x-auto">
              <ReCAPTCHA key={theme} ref={captchaRef} sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY} theme={theme} />
            </div>
            <Pill type="submit" busy={orderLoading} disabled={orderLoading}>{payLabel}</Pill>
          </form>
        )}
      </div>
    </div>
  );
};

export default Checkout;
