import React, { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig, motion as Motion, useReducedMotion } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import AnalyticsTracker from './components/AnalyticsTracker';
import Footer from './components/Footer';
import Loader from './components/Loader';
import Navbar from './components/Navbar';
import PrivacyNotice from './components/PrivacyNotice';
import WhatsAppButton from './components/WhatsAppButton';
import Logo from './components/site/Logo';
import { CompanyProvider } from './context/CompanyContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';

const Home = lazy(() => import('./pages/Home'));
const About = lazy(() => import('./pages/About'));
const Services = lazy(() => import('./pages/Services'));
const ServiceDetails = lazy(() => import('./pages/ServiceDetails'));
const Projects = lazy(() => import('./pages/Projects'));
const ProjectDetails = lazy(() => import('./pages/ProjectDetails'));
const Blogs = lazy(() => import('./pages/Blogs'));
const BlogDetails = lazy(() => import('./pages/BlogDetails'));
const Pricing = lazy(() => import('./pages/Pricing'));
const Start = lazy(() => import('./pages/Start'));
const Team = lazy(() => import('./pages/Team'));
const TeamDetails = lazy(() => import('./pages/TeamDetails'));
const Careers = lazy(() => import('./pages/Careers'));
const Contact = lazy(() => import('./pages/Contact'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const Terms = lazy(() => import('./pages/Terms'));
const ComingSoon = lazy(() => import('./pages/ComingSoon'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Shop = lazy(() => import('./Shop'));

const COVER_MS = 520;

/**
 * Page changes pass behind a curved wall: it rises over the old page, the new
 * page is swapped in, and it carries on up. Same-page changes skip it.
 */
const Stage = () => {
  const location = useLocation();
  const still = useReducedMotion();
  const { dark } = useTheme();
  const [shown, setShown] = useState(location);
  const covering = !still && location.pathname !== shown.pathname;

  useEffect(() => {
    if (location === shown) return undefined;
    const moved = location.pathname !== shown.pathname;
    const timer = setTimeout(() => {
      if (moved) window.scrollTo({ top: 0, behavior: 'instant' });
      setShown(location);
    }, moved && !still ? COVER_MS : 0);
    return () => clearTimeout(timer);
  }, [location, shown, still]);

  const bare = shown.pathname === '/coming-soon';

  return (
    <>
      <AnalyticsTracker />
      <Navbar />
      <main className="flex-grow">
        <Suspense fallback={<div className="min-h-screen pt-40"><Loader /></div>}>
          <Routes location={shown}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/services" element={<Services />} />
            <Route path="/services/:id" element={<ServiceDetails />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/projects/:id" element={<ProjectDetails />} />
            <Route path="/blogs" element={<Blogs />} />
            <Route path="/blogs/:id" element={<BlogDetails />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/start" element={<Start />} />
            <Route path="/careers" element={<Careers />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/team" element={<Team />} />
            <Route path="/team/:id" element={<TeamDetails />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/privacy" element={<PrivacyPolicy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/coming-soon" element={<ComingSoon />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      {!bare && <Footer pathname={shown.pathname} />}
      {!bare && <PrivacyNotice />}
      {!bare && shown.pathname !== '/start' && <WhatsAppButton />}

      <Motion.div
        aria-hidden="true"
        initial={false}
        animate={covering ? { y: ['115%', '0%'] } : { y: '-115%' }}
        transition={{ duration: covering ? COVER_MS / 1000 : 0.75, ease: [0.65, 0, 0.2, 1] }}
        className="pointer-events-none fixed inset-0 z-[70] grid place-items-center rounded-bl-[24vw] rounded-tr-[24vw] bg-inv"
      >
        <Logo on={dark ? 'light' : 'dark'} className="h-20" />
      </Motion.div>
    </>
  );
};

const App = () => (
  <ThemeProvider>
    <CompanyProvider>
      <MotionConfig reducedMotion="user">
        <Router>
          <div className="flex min-h-screen flex-col">
            <Stage />
          </div>
        </Router>
        <Toaster
          position="top-center"
          toastOptions={{
            style: { background: 'var(--inv)', color: 'var(--inv-ink)', borderRadius: '99px', padding: '12px 20px', zIndex: 9999 },
          }}
        />
      </MotionConfig>
    </CompanyProvider>
  </ThemeProvider>
);

export default App;
