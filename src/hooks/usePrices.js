import { useEffect, useState } from 'react';
import { fetchPricing } from '../api';

const CATEGORY = { website: /website/i, app: /mobile/i, design: /ui\/?ux/i, brand: /graphic|brand/i, social: /social/i };

export const toNumber = (price) => {
  const n = parseInt(String(price ?? '').replace(/,/g, ''), 10);
  return Number.isFinite(n) ? n : null;
};
export const kes = (n) => `KES ${Number(n).toLocaleString('en-KE')}`;

// Shown until the API answers. `system` has no plan in the API.
const STARTING = { website: 30000, app: 80000, system: 120000, design: 15000, brand: 5000 };

let request;

/** Live plans plus the lowest price per service. */
export default function usePrices() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    request ??= fetchPricing().catch((err) => {
      request = undefined;
      throw err;
    });
    request
      .then((res) => active && setPlans(res.data || []))
      .catch((err) => console.error('Error fetching pricing:', err))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const plansFor = (key) =>
    plans
      .filter((p) => CATEGORY[key]?.test(p.category))
      .map((p) => ({ ...p, amount: toNumber(p.price) }))
      .sort((a, b) => (a.amount ?? Infinity) - (b.amount ?? Infinity));

  const from = (key) => plansFor(key)[0]?.amount ?? STARTING[key] ?? null;

  return { plans, plansFor, from, loading };
}
