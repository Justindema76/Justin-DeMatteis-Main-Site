import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import SEO from './components/SEO';
import ScrollManager from './components/ScrollManager';
import ManagedPage from './pages/ManagedPage';
import Blog from './pages/Blog';
import BlogPost from './pages/BlogPost';
import WorkPost from './pages/WorkPost';
import AiPost from './pages/AiPost';
import ServicePage, { ServicesIndex } from './pages/ServicePage';

// After a new deploy, a tab that was already open asks for code files that no longer exist.
// Instead of a dead page, load the new version of the site once (the same link the person clicked).
const lazyPage = load => lazy(() => load().catch(error => {
  const key = 'reloadedFor:' + window.location.pathname;
  if (!sessionStorage.getItem(key)) { sessionStorage.setItem(key, '1'); window.location.reload(); return new Promise(() => {}); }
  throw error;
}));
const ShopifyStudioPage = lazyPage(() => import('./features/shopify-studio/ShopifyStudioPage'));
const StudioHome = lazyPage(() => import('./features/shopify-studio/home/StudioHome'));
const studio = kind => <Suspense fallback={<div className="ssp-loading" />}><ShopifyStudioPage kind={kind} /></Suspense>;

export default function App() {
  return <>
    <SEO />
    <ScrollManager />
    <Routes>
      <Route path="/shopify-studio" element={<Suspense fallback={<div className="ssp-loading" />}><StudioHome /></Suspense>} />
      <Route path="/shopify-studio/pricing" element={<Suspense fallback={<div className="ssp-loading" />}><StudioHome page="pricing" /></Suspense>} />
      <Route path="/shopify-studio/case-study" element={<Suspense fallback={<div className="ssp-loading" />}><StudioHome page="case" /></Suspense>} />
      <Route path="/shopify-studio/about" element={<Suspense fallback={<div className="ssp-loading" />}><StudioHome page="about" /></Suspense>} />
      <Route path="/shopify-studio/privacy" element={<Suspense fallback={<div className="ssp-loading" />}><StudioHome page="privacy" /></Suspense>} />
      <Route path="/shopify-studio/terms" element={<Suspense fallback={<div className="ssp-loading" />}><StudioHome page="terms" /></Suspense>} />
      <Route path="/shopify-studio/gallery" element={<Suspense fallback={<div className="ssp-loading" />}><StudioHome page="gallery" /></Suspense>} />
      <Route path="/shopify-studio/tips" element={<Suspense fallback={<div className="ssp-loading" />}><StudioHome page="blog" /></Suspense>} />
      <Route path="/shopify-studio/tips/:slug" element={<Suspense fallback={<div className="ssp-loading" />}><StudioHome page="blog-post" /></Suspense>} />
      <Route path="/shopify-studio/jill-and-the-beanstalk" element={studio('case')} />
      <Route path="/shopify-studio/jill-and-the-beanstalk/:era" element={studio('case')} />
      <Route path="/shopify-studio/:era" element={studio('studio')} />
      <Route element={<Layout />}>
        <Route path="/" element={<ManagedPage pageId="home" />} />
        <Route path="/skills" element={<ManagedPage pageId="skills" />} />
        <Route path="/work" element={<ManagedPage pageId="work" />} />
        <Route path="/work/wordpress-websites" element={<ManagedPage pageId="work-wordpress" />} />
        <Route path="/work/wordpress-websites/:childSlug" element={<WorkPost />} />
        <Route path="/work/:slug" element={<WorkPost />} />
        <Route path="/about" element={<ManagedPage pageId="about" />} />
        <Route path="/ai-development" element={<ManagedPage pageId="ai-development" />} />
        <Route path="/ai-development/:slug" element={<AiPost />} />
        <Route path="/experience" element={<Navigate to="/work" replace />} />
        <Route path="/privacy" element={<Navigate to="/shopify-studio/privacy" replace />} />
        <Route path="/terms" element={<Navigate to="/shopify-studio/terms" replace />} />
        <Route path="/services" element={<ServicesIndex />} />
        <Route path="/services/:slug" element={<ServicePage />} />
        <Route path="/contact" element={<ManagedPage pageId="contact" />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:slug" element={<BlogPost />} />
        <Route path="*" element={<main className="status-page"><h1>Page not found.</h1></main>} />
      </Route>
    </Routes>
  </>;
}
