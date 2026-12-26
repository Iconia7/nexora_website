import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion as Motion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchProducts, resolveMediaUrl } from './api';
import Loader from './components/Loader';
import SEO from './components/SEO';
import { Pill } from './components/site/Buttons';
import { Lines, Tilt } from './components/site/Motion';
import PageHero from './components/site/PageHero';
import Shape from './components/site/Reveal';
import { useCompany } from './context/CompanyContext';
import MpesaModal from './MpesaModal';

const SWATCH = { beige: '#d6cfb4', sand: '#d6cfb4', black: '#17181a', white: '#ffffff', burgundy: '#6d1022', navy: '#16233c', grey: '#8d9096' };

// "Nexora 'Source Code' Hoodie (Beige)" is one garment in one colour.
const read = (p) => {
  const colour = p.name.match(/\(([^)]+)\)\s*$/)?.[1] || '';
  const title = p.name.replace(/\s*\([^)]*\)\s*$/, '').replace(/^Nexora\s+/i, '').replace(/['‘’"]/g, '').replace(/T-Shirts?/i, 'tee').replace(/Hoodies?/i, 'hoodie');
  return { ...p, colour, title };
};
const kes = (n) => `KES ${Number(n).toLocaleString()}`;

const Featured = ({ item, colours, onPick, onBuy }) => {
  const [size, setSize] = useState('');
  const [asked, setAsked] = useState(false);
  const sizes = item.sizes?.length ? item.sizes : ['S', 'M', 'L', 'XL', 'XXL'];

  return (
    <section className="grid items-center gap-10 md:grid-cols-2 md:gap-[5vw]">
      <Tilt max={4} className="mr-[var(--gut)] md:mr-0">
        <div className="cut-tr relative aspect-square overflow-hidden bg-[#dcdcdc]">
          <AnimatePresence initial={false}>
            <Motion.img
              key={item.id}
              src={resolveMediaUrl(item.image)}
              alt={item.name}
              initial={{ clipPath: 'inset(100% 0% 0% 0%)', scale: 1.08 }}
              animate={{ clipPath: 'inset(0% 0% 0% 0%)', scale: 1 }}
              exit={{ opacity: 0.99 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 h-full w-full object-cover"
            />
          </AnimatePresence>
        </div>
      </Tilt>
      <div className="px-[var(--gut)] md:pl-0">
        <h2 className="t-1">{item.title}</h2>
        <p className="copy mt-5">{item.tag ? `${item.tag}. ` : ''}Ships in {(item.ships_in || '3-5 Days').toLowerCase().replace('-', ' to ')}.</p>
        <p className="t-2 mt-5">{kes(item.price)}</p>

        {colours.length > 1 && (
          <fieldset className="mt-7">
            <legend className="label">Colour: {item.colour}</legend>
            <div className="flex flex-wrap gap-3">
              {colours.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-label={c.colour}
                  aria-pressed={c.id === item.id}
                  onClick={() => onPick(c)}
                  className={`h-12 w-12 rounded-full border-[3px] border-bg outline outline-2 transition-[outline-color,transform] active:scale-90 ${c.id === item.id ? 'outline-accent' : 'outline-line hover:outline-muted'}`}
                  style={{ background: SWATCH[c.colour.toLowerCase()] || '#999' }}
                />
              ))}
            </div>
          </fieldset>
        )}

        <fieldset className="mt-7">
          <legend className="label">Size</legend>
          <div className="flex flex-wrap gap-2.5">
            {sizes.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={size === s}
                onClick={() => setSize(s)}
                className={`h-[52px] min-w-[58px] rounded-[14px] border px-4 font-semibold transition-colors ${size === s ? 'border-inv bg-inv text-inv-ink' : 'border-line hover:border-ink'}`}
              >
                {s}
              </button>
            ))}
          </div>
          {asked && !size && <p role="alert" className="mt-3 font-semibold text-accent">Choose a size first.</p>}
        </fieldset>

        <Pill onClick={() => (size ? onBuy(item, size) : setAsked(true))} className="mt-8">Order with M-Pesa</Pill>
      </div>
    </section>
  );
};

const ReceiptView = ({ transaction, item, size, onBack }) => {
  const { company: COMPANY } = useCompany();
  const [date] = useState(() => new Date().toLocaleString());

  const handleWhatsApp = () => {
    const message = `*${COMPANY.legalName.toUpperCase()} — SHOP RECEIPT*
------------------
*Order Ref:* ${transaction.receipt}
*Item:* ${item.name}
*Size:* ${size}
*Amount:* KES ${item.price}
*Date:* ${new Date().toLocaleString()}
------------------
*Payment Verified.* Please process my delivery to ...(add your location)`;

    const url = `https://wa.me/${COMPANY.whatsapp}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const rows = [
    ['M-Pesa reference', transaction.receipt],
    ['Date', date],
    ['Item', item.name],
    ['Size', size],
  ];

  return (
    <section className="wrap mx-auto min-h-[90svh] max-w-[760px] pb-24 pt-[clamp(130px,14vw,190px)]">
      <h1 className="t-1">Payment received</h1>
      <p className="copy mt-4">Send us this receipt on WhatsApp with your location, and we will arrange delivery.</p>
      <div className="cut-tr-in mt-9 bg-panel p-7 sm:p-10">
        <p className="t-1">{kes(item.price)}</p>
        <dl className="rows mt-7 [&>*]:!border-hair">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-6 py-4">
              <dt className="flex-none text-muted">{k}</dt>
              <dd className="break-words text-right font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="mt-8 flex flex-wrap gap-4">
        <Pill icon={MessageCircle} onClick={handleWhatsApp}>Arrange delivery on WhatsApp</Pill>
        <button type="button" onClick={onBack} className="link min-h-[52px] px-2 font-semibold">Back to the store</button>
      </div>
    </section>
  );
};

export default function Shop() {
  const { company: COMPANY } = useCompany();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pickedId, setPickedId] = useState(null);
  const [buying, setBuying] = useState(null);
  const [paying, setPaying] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const top = useRef(null);

  useEffect(() => {
    fetchProducts()
      .then((res) => setProducts((res.data || []).map(read)))
      .catch((err) => console.error('Error fetching products:', err))
      .finally(() => setLoading(false));
  }, []);

  const item = useMemo(
    () => products.find((p) => p.id === pickedId) || products.find((p) => /hoodie/i.test(p.name) && /beige|sand/i.test(p.colour)) || products[0],
    [products, pickedId]
  );
  const colours = products.filter((p) => p.title === item?.title);

  const show = (p) => {
    setPickedId(p.id);
    top.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <SEO
        title={`Official Store | ${COMPANY.legalName}`}
        description={`Official developer apparel and merchandise from ${COMPANY.legalName}. Fast countrywide delivery in Kenya with direct M-Pesa checkout.`}
        url="/shop"
        image="/ncs.png"
        keywords={[
          'developer merchandise Kenya',
          'coder hoodie Nairobi',
          'Nexora store',
          'tech swag Kenya',
          'programmer t-shirts Kenya',
        ]}
        breadcrumbs={[
          { name: 'Home', item: '/' },
          { name: 'Store', item: '/shop' },
        ]}
        schema={{
          '@context': 'https://schema.org',
          '@type': 'Store',
          name: `${COMPANY.legalName} Official Store`,
          description: `Official developer apparel and merchandise by ${COMPANY.legalName}.`,
          url: `${COMPANY.siteUrl}/shop`,
        }}
      />

      {receipt ? (
        <ReceiptView transaction={receipt.details} item={receipt.item} size={receipt.size} onBack={() => setReceipt(null)} />
      ) : (
        <>
          <PageHero title="Wear the craft" view="windows" narrow />
          <div ref={top} className="scroll-mt-6 pt-[clamp(56px,7vw,110px)]">
            {loading && <div className="py-24"><Loader /></div>}
            {!loading && !item && (
              <p className="t-2 wrap" role="status">The store is empty right now. Ask us on WhatsApp what is coming.</p>
            )}
            {item && (
              <Featured key={item.title} item={item} colours={colours} onPick={(c) => setPickedId(c.id)} onBuy={(p, size) => { setBuying({ item: p, size }); setPaying(true); }} />
            )}
          </div>

          {products.length > 1 && (
            <section className="sec wrap">
              <Lines lines={['More to wear']} />
              <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
                {products.filter((p) => p.id !== item.id).map((p) => (
                  <li key={p.id}>
                    <button type="button" onClick={() => show(p)} className="group block w-full text-left">
                      <Shape src={resolveMediaUrl(p.image)} shape="arch !bg-[#dcdcdc]" className="aspect-[4/5]" imgClass="object-cover" />
                      <span className="t-4 mt-4 block">{p.title}</span>
                      <span className="mt-1 block text-muted">{p.colour && `${p.colour}, `}{kes(p.price)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {buying && (
            <MpesaModal
              isOpen={paying}
              onClose={() => setPaying(false)}
              total={buying.item.price}
              item={buying.item}
              size={buying.size}
              onPaymentSuccess={(details) => {
                setReceipt({ details, ...buying });
                setPaying(false);
                window.scrollTo({ top: 0, behavior: 'instant' });
                toast.success('Payment received');
              }}
            />
          )}
        </>
      )}
    </>
  );
}
