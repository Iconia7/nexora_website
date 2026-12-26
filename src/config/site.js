// Copy and imagery for the redesigned site. Prices come from the live pricing
// API wherever the API has them (see hooks/usePrices.js).
import mbizna from '../assets/site/mbizna.webp';
import dita from '../assets/site/dita.webp';
import kadi from '../assets/site/kadi.webp';
import keja from '../assets/site/keja.webp';
import { resolveMediaUrl } from '../api';
import { PHOTOS } from './photos';

export const WORK = [
  {
    key: 'mbizna',
    match: /m-?bizna/i,
    name: 'M-Bizna',
    image: mbizna,
    focus: '72% 50%',
    wide: '0% 50%',
    line: 'Point of sale that matches M-Pesa payments by itself',
    short: 'Point of sale and stock for small businesses. M-Pesa payments match themselves to orders.',
    lead: 'Every M-Pesa payment finds its own order, with nobody checking messages.',
    demo: true,
    story: {
      title: ['The money', 'arrived in one', 'place and the', 'orders in another'],
      text: [
        'Customers paid on M-Pesa while orders sat in a separate list. Matching the two by hand was slow, and slow matching held up deliveries.',
        'We built a shop and back office that talk to Safaricom directly. The payment request goes to the customer’s phone, and the order updates itself the moment they pay.',
      ],
    },
  },
  {
    key: 'dita',
    match: /\bdita\b/i,
    name: 'DITA',
    image: dita,
    focus: '100% 50%',
    line: 'A campus companion for students',
    short: 'Student membership with a scannable card, a dashboard and campus events, all in one app that students open between classes.',
    lead: 'The app students open between classes.',
  },
  {
    key: 'kadi',
    match: /\bkadi\b/i,
    name: 'Kadi KE',
    image: kadi,
    focus: '92% 50%',
    line: 'The card game every Kenyan knows',
    short: 'The card game every Kenyan knows, with Go Fish alongside. Play online, over LAN, or offline against bots.',
    lead: 'The card game every Kenyan knows, on your phone.',
  },
  {
    key: 'keja',
    match: /keja/i,
    name: 'Keja Hunter',
    image: keja,
    focus: '50% 40%',
    line: 'House hunting made for Kenya',
    short: 'House hunting made for Kenya, from first search to a place you can call home.',
    lead: 'House hunting made for Kenya.',
  },
];

/** Adds the live project id and admin picture to each featured product, when the API has them. */
export const withProjects = (projects) =>
  WORK.map((w) => {
    const p = projects.find((x) => w.match.test(x.title));
    return { ...w, id: p?.id, live: resolveMediaUrl(p?.image) };
  });

/** "DITA App - The Ultimate Student Companion" reads better as "DITA App". */
export const shortTitle = (title = '') => WORK.find((w) => w.match.test(title))?.name || title.split(/\s[-–—]\s|:\s/)[0];

export const SERVICES = [
  {
    slug: 'websites',
    match: /website/i,
    need: 'website',
    title: 'Websites',
    image: PHOTOS.websites,
    price: 'website',
    text: 'Company sites, online shops and web apps that load fast and turn visitors into calls.',
    points: ['Company sites and landing pages', 'Online shops with M-Pesa and card', 'Web apps and customer portals', 'Set up to be found on Google'],
    headline: 'Websites that bring you customers',
    noun: 'your website',
    built: 'How a website gets built',
    ask: 'What is the website for?',
    gets: ['Pages planned around what your customers ask first', 'A layout that works on any phone or laptop', 'Contact form and WhatsApp on every page', 'M-Pesa and card checkout if you sell online', 'Set up on Google Search and Analytics', 'A blog and pages your team can edit', 'Hosting, domain and security certificate set up', 'Support after launch, from one to six months'],
  },
  {
    slug: 'mobile-apps',
    match: /mobile/i,
    need: 'app',
    title: 'Mobile apps',
    image: PHOTOS.apps,
    price: 'app',
    text: 'One app for Android and iPhone, published to both stores for you.',
    points: ['Works when the network drops', 'M-Pesa and card payments', 'Notifications your customers will open', 'Published to both stores for you'],
    headline: 'Apps your customers keep on their phones',
    noun: 'your app',
    built: 'How an app gets built',
    ask: 'What should the app do?',
  },
  {
    slug: 'business-systems',
    need: 'system',
    title: 'Business systems',
    image: PHOTOS.systems,
    price: 'system',
    text: 'Dashboards, invoicing and M-Pesa payments shaped around how your team already works.',
    points: ['Dashboards with a login for each role', 'Invoices and reports made for you', 'M-Pesa and SMS built in', 'Connected to the tools you use'],
    headline: 'Systems that fit the way you work',
    noun: 'your system',
    built: 'How a system gets built',
    ask: 'What does your team do by hand today?',
  },
  {
    slug: 'design',
    match: /ui\/?ux/i,
    title: 'Design',
    image: PHOTOS.design,
    text: 'Screens you can click through and test before anyone writes code.',
    points: ['User journeys and wireframes', 'Clickable prototypes', 'Design systems your team can reuse', 'Reviews of products you already have'],
    price: 'design',
    headline: 'Try it before anyone writes code',
    noun: 'your design',
    built: 'How a design comes together',
    ask: 'What are we designing?',
  },
  {
    slug: 'brand-identity',
    match: /graphic|brand/i,
    need: 'brand',
    title: 'Brand identity',
    image: '/images/Burgundy_tee.png',
    price: 'brand',
    text: 'A look people recognise on a sign, an invoice and a phone.',
    points: ['Logo with three concepts to choose from', 'Colours, type and brand guide', 'Business cards and letterheads', 'Pitch decks and social templates'],
    headline: 'A look people recognise',
    noun: 'your brand',
    built: 'How a brand comes together',
    ask: 'What does your business do?',
  },
  {
    slug: 'search-and-growth',
    match: /seo/i,
    title: 'Search and growth',
    image: PHOTOS.growth,
    text: 'Be the business that comes up when people look for what you sell.',
    points: ['Technical health check', 'Pages written to be found', 'Google Analytics and Search Console', 'Ready for AI search answers'],
    headline: 'Be the business that comes up first',
    noun: 'your growth work',
    built: 'How the work runs',
    ask: 'What do people search for when they need you?',
  },
];

/** Live service ids keep the URLs search engines already know. */
export const servicePath = (service, live) => {
  const hit = service.match && live.find((s) => service.match.test(s.title));
  return `/services/${hit ? hit.id : service.slug}`;
};

export const STEPS = [
  { title: 'Discover', text: 'We agree what to build, then put the scope and price in a signed document.', note: 'Free until you sign' },
  { title: 'Design', text: 'You click through real screens and change them before any code is written.', note: '50% deposit starts the work' },
  { title: 'Build', text: 'A working demo every week for you to try and comment on.', note: 'Nothing to pay' },
  { title: 'Launch', text: 'You approve it and it goes live. The code and designs become yours.', note: 'Balance after you approve' },
];

export const GITHUB_URL = 'https://github.com/Iconia7';

const START = { label: 'Start a project', to: '/start' };
const CONTACT = { label: 'Contact us', to: '/contact' };

/** Closing question in the footer, per route. First match wins. */
export const CLOSERS = [
  [/^\/$/, ['What', 'shall we', 'build first?'], START],
  [/^\/projects$/, ['Your product', 'could be', 'the next', 'one here'], START],
  [/^\/projects\/10$/, ['Tired of', 'matching', 'payments', 'by hand?'], { label: 'Get this for your business', to: '/start?need=system' }],
  [/^\/projects\//, ['Want one', 'like this?'], { label: 'Get this for your business', to: '/start' }],
  [/^\/services$/, ['Not sure', 'which one', 'you need?'], { label: 'Tell us the job', to: '/start' }],
  [/^\/services\//, ['Rather', 'just talk?'], CONTACT],
  [/^\/pricing/, ['Want a', 'price for', 'something', 'else?'], { label: 'Describe your project', to: '/start' }],
  [/^\/start/, ['Rather talk', 'it through?'], CONTACT],
  [/^\/about/, ['Come and', 'build with us'], START],
  [/^\/team$/, ['Put this', 'team on', 'your project'], START],
  [/^\/team\//, ['Have a', 'project', 'in mind?'], START],
  [/^\/shop/, ['Need shirts', 'for your', 'own team?'], { label: 'Ask us', to: '/contact' }],
  [/^\/contact/, ['Already', 'know what', 'you need?'], START],
  [/^\/blogs$/, ['Have a', 'question', 'about', 'your own', 'product?'], { label: 'Ask us', to: '/contact' }],
  [/^\/blogs\//, ['Planning', 'something of', 'your own?'], START],
  [/^\/careers/, ['Hiring us', 'instead?'], START],
  [/^\/(privacy|terms)/, ['Clear', 'enough?', 'Let us build.'], START],
];

/** Opening day for /coming-soon, e.g. '2027-03-01T08:00:00+03:00'. Empty hides the countdown. */
export const OPENS_AT = '';
