import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import ProjectRequestFeature from '../features/project-request/ProjectRequestFeature';
import { projectRequestConfig } from '../features/project-request/projectRequest.config';
import { SERVICES, serviceUrl } from '../lib/services';
import {
  DEFAULT_FOOTER,
  DEFAULT_HEADER,
  DEFAULT_STYLES,
  loadGlobalStyles,
  loadSetting,
  styleVars,
} from '../lib/content';

// Services dropdown: each item opens its own service page (src/lib/services.js).
const SERVICES_SUBMENU = SERVICES.map(s => ({ label: s.menu, url: serviceUrl(s) }));
// Old homepage anchors (still saved in the footer settings) open the matching service page.
const OLD_SERVICE_ANCHORS = { '/#web': 'website-development', '/#commerce': 'ecommerce', '/#apps': 'custom-applications', '/#automation': 'business-automation', '/#growth': 'seo-marketing', '/#care': 'website-management', '/#services': '' };
const fixServiceUrl = url => (url in OLD_SERVICE_ANCHORS ? `/services${OLD_SERVICE_ANCHORS[url] ? '/' + OLD_SERVICE_ANCHORS[url] : ''}` : url);

// "My Work" holds client work and the software I built (the old AI + Development pages live here now).
const WORK_SUBMENU = [
  { label: 'Jill & The Beanstalk', url: '/work/jill-and-the-beanstalk' },
  { label: 'Wheels Automotive', url: '/work/wheels-automotive' },
  { label: 'WordPress Websites', url: '/work/wordpress-websites' },
  { label: 'JustConsignIn', url: '/ai-development/justconsignin' },
  { label: 'Website Admin & Site Builder', url: '/ai-development/website-admin-visual-builder' },
  { label: 'Wheels Design Studio', url: '/ai-development/wheels-design-studio' },
  { label: 'Social Automation & Media Studio', url: '/ai-development/social-automation-media-studio' },
];

const RESOURCES_SUBMENU = [
  { label: 'Shopify Tips & Guides', url: '/shopify-studio/tips' },
];

const ABOUT_SUBMENU = [
  { label: 'Skills', url: '/skills' },
  { label: 'Contact', url: '/contact' },
];

const AI_SUBMENU = [
  { label: 'JustConsignIn', url: '/ai-development/justconsignin' },
  { label: 'Website Admin & Visual Site Builder', url: '/ai-development/website-admin-visual-builder' },
  { label: 'Wheels Design Studio', url: '/ai-development/wheels-design-studio' },
  { label: 'Social Automation & Media Studio', url: '/ai-development/social-automation-media-studio' },
];

const SOCIAL_NETWORKS = [
  { key: 'linkedin', label: 'LinkedIn' },
  { key: 'github', label: 'GitHub' },
  { key: 'instagram', label: 'Instagram' },
  { key: 'facebook', label: 'Facebook' },
  { key: 'youtube', label: 'YouTube' },
  { key: 'tiktok', label: 'TikTok' },
];

function navItems(config) {
  return Array.from({ length: 7 }, (_, index) => {
    const n = index + 1;
    const rawUrl = config[`nav${n}Url`];
    const url = rawUrl === '/home' ? '/' : rawUrl;
    const item = { label: config[`nav${n}Label`], url };

    if (item.url === '/work') {
      item.children = WORK_SUBMENU;
      item.allLabel = 'All Work';
    }

    if (item.url === '/ai-development') {
      item.children = AI_SUBMENU;
      item.allLabel = 'All AI + Development';
    }

    if (item.url === '/#services' || item.url === '/services') {
      item.url = '/services';
      item.children = SERVICES_SUBMENU;
      item.allLabel = 'All services';
    }

    if (item.url === '/shopify-studio') {
      item.children = STUDIO_NAV.children;
      item.allLabel = STUDIO_NAV.allLabel;
    }

    if (item.url === '/blog') {
      item.children = RESOURCES_SUBMENU;
      item.allLabel = 'Blog';
    }

    if (item.url === '/about') {
      item.children = ABOUT_SUBMENU;
      item.allLabel = 'About me';
    }

    return item;
  }).filter(item => item.label && item.url);
}

// Shopify Studio always shows in the main menu (before Contact) unless the header
// settings already link to it.
const STUDIO_NAV = {
  label: 'Shopify Studio',
  url: '/shopify-studio',
  allLabel: 'Shopify Studio',
  children: [
    { label: 'Jill & The Beanstalk case study', url: '/shopify-studio/jill-and-the-beanstalk' },
    { label: 'Art store', url: '/shopify-studio/art-store', hard: true },
    { label: 'Rent & Rally', url: '/shopify-studio/rent-and-rally', hard: true },
  ],
};

function withStudio(items) {
  if (items.some(item => item.url?.startsWith('/shopify-studio'))) return items;
  const contact = items.findIndex(item => item.url === '/contact');
  const at = contact === -1 ? items.length : contact;
  return [...items.slice(0, at), STUDIO_NAV, ...items.slice(at)];
}

function SocialIcon({ network }) {
  if (network === 'linkedin') return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 8.3H3.2V21h3.4V8.3ZM4.9 3A2 2 0 1 0 4.9 7a2 2 0 0 0 0-4ZM21 13.7c0-3.8-2-5.6-4.7-5.6-2.2 0-3.2 1.2-3.7 2v-1.8H9.2V21h3.4v-6.3c0-1.7.3-3.3 2.4-3.3 2 0 2 1.9 2 3.4V21H21v-7.3Z"/></svg>;
  if (network === 'github') return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2C6.5 2 2 6.6 2 12.2c0 4.5 2.9 8.3 6.8 9.6.5.1.7-.2.7-.5v-1.9c-2.8.6-3.4-1.2-3.4-1.2-.4-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 0 1.5 1.1 1.5 1.1.9 1.6 2.4 1.1 3 .9.1-.7.3-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.8 1a9.2 9.2 0 0 1 5 0c2-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.8v2.7c0 .3.2.6.7.5A10.2 10.2 0 0 0 22 12.2C22 6.6 17.5 2 12 2Z"/></svg>;
  if (network === 'instagram') return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.3 2h9.4A5.3 5.3 0 0 1 22 7.3v9.4a5.3 5.3 0 0 1-5.3 5.3H7.3A5.3 5.3 0 0 1 2 16.7V7.3A5.3 5.3 0 0 1 7.3 2Zm-.2 2A3.1 3.1 0 0 0 4 7.1v9.8A3.1 3.1 0 0 0 7.1 20h9.8a3.1 3.1 0 0 0 3.1-3.1V7.1A3.1 3.1 0 0 0 16.9 4H7.1Zm10.2 1.5a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z"/></svg>;
  if (network === 'facebook') return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 8h3V4.4c-.5-.1-2-.4-3.8-.4-3.7 0-6.2 2.2-6.2 6.4V14H3v4h4v10h5V18h4l.6-4H12v-3.2C12 9.6 12.3 8 14 8Z" transform="scale(.8) translate(3 -2)"/></svg>;
  if (network === 'youtube') return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.6 7.2a3 3 0 0 0-2.1-2.1C17.7 4.6 12 4.6 12 4.6s-5.7 0-7.5.5a3 3 0 0 0-2.1 2.1A31 31 0 0 0 2 12a31 31 0 0 0 .4 4.8 3 3 0 0 0 2.1 2.1c1.8.5 7.5.5 7.5.5s5.7 0 7.5-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 22 12a31 31 0 0 0-.4-4.8ZM10 15.3V8.7l5.7 3.3L10 15.3Z"/></svg>;
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.6 2h3.2c.3 2.5 1.7 4.3 4.2 5v3.2c-1.6 0-3-.5-4.2-1.3V16c0 4.1-3.3 7.4-7.4 7.4S4 20.1 4 16s3.3-7.4 7.4-7.4c.4 0 .8 0 1.2.1V12a4.1 4.1 0 1 0 2.9 3.9L15.6 2Z"/></svg>;
}

function ManagedLink({ to, children, className = '' }) {
  if (!to) return null;
  if (/^(https?:)?\/\//i.test(to) || to.startsWith('mailto:') || to.startsWith('tel:')) {
    return <a className={className} href={to} target="_blank" rel="noreferrer">{children}</a>;
  }
  return <Link className={className} to={to}>{children}</Link>;
}

export default function Layout() {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dismissedDropdown, setDismissedDropdown] = useState('');
  const [header, setHeader] = useState(DEFAULT_HEADER);
  const [footer, setFooter] = useState(DEFAULT_FOOTER);
  const [styles, setStyles] = useState(DEFAULT_STYLES);
  const [social, setSocial] = useState({});
  const [projectRequest, setProjectRequest] = useState(projectRequestConfig);

  useEffect(() => {
    Promise.all([
      loadSetting('global_header', DEFAULT_HEADER),
      loadSetting('global_footer', DEFAULT_FOOTER),
      loadGlobalStyles(),
      loadSetting('social_links', {}),
      loadSetting('global_project-request', projectRequestConfig),
    ]).then(([headerValue, footerValue, styleValue, socialValue, projectRequestValue]) => {
      setHeader(headerValue);
      setFooter(footerValue);
      setStyles(styleValue);
      setSocial(socialValue || {});
      setProjectRequest(projectRequestValue || projectRequestConfig);
    });
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    const active = document.activeElement;
    if (active instanceof HTMLElement) active.blur();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname]);

  const closeDropdown = url => {
    setDismissedDropdown(url || '');
    setMenuOpen(false);
    const active = document.activeElement;
    if (active instanceof HTMLElement) active.blur();
  };

  const links = useMemo(() => withStudio(navItems(header)), [header]);
  const activeSocial = useMemo(
    // Only icons ticked for the main site (admin → Social Links). No saved choice = main site, as before.
    () => SOCIAL_NETWORKS.filter(network => social?.[network.key]?.url && social?.[network.key]?.enabled !== false && social?.[network.key]?.sections?.main !== false),
    [social]
  );
  const brandFirst = header.brandFirst || DEFAULT_HEADER.brandFirst || 'Justin';
  const brandSecond = header.brandSecond || DEFAULT_HEADER.brandSecond || 'DeMatteis';
  const headerSocialStyle = {
    '--header-social-icon-color': header.socialIconColor || '#415162',
    '--header-social-icon-background': header.socialIconBackground || 'var(--site-surface,#fff)',
    '--header-social-icon-border': header.socialIconBorder || 'var(--site-border,#DCE4EC)',
    '--header-social-icon-hover-color': header.socialIconHoverColor || '#ffffff',
    '--header-social-icon-hover-background': header.socialIconHoverBackground || 'var(--site-primary,#2F6BFF)',
  };
  const footerSocialStyle = {
    '--footer-social-icon-color': footer.socialIconColor || '#ffffff',
    '--footer-social-icon-background': footer.socialIconBackground || 'rgba(255,255,255,.04)',
    '--footer-social-icon-border': footer.socialIconBorder || 'rgba(255,255,255,.18)',
    '--footer-social-icon-hover-color': footer.socialIconHoverColor || '#ffffff',
    '--footer-social-icon-hover-background': footer.socialIconHoverBackground || 'var(--site-primary,#2F6BFF)',
  };
  const footerColumn1 = [1,2,3,4]
    .map(i => ({ label: footer[`link${i}Label`], url: fixServiceUrl(footer[`link${i}Url`]) }))
    .filter(item => item.label && item.url);
  const footerColumn2 = [5,6,7,8]
    .map(i => ({ label: footer[`link${i}Label`], url: fixServiceUrl(footer[`link${i}Url`]) }))
    .filter(item => item.label && item.url);

  return <div className="site-shell" style={styleVars(styles)}>
    <header className={`site-nav site-nav-${header.background || 'white'}`}>
      <div className="shared-wrap nav-inner">
        <Link to="/" className="brand" aria-label={`${brandFirst} ${brandSecond} home`}>
          {header.logo && <img className="brand-logo" src={header.logo} alt="" />}
          <span className="brand-text">
            <span style={{color: header.brandFirstColor || DEFAULT_HEADER.brandFirstColor}}>{brandFirst}</span>{' '}
            <em style={{color: header.brandSecondColor || DEFAULT_HEADER.brandSecondColor}}>{brandSecond}</em>
          </span>
        </Link>

        <button className="menu-button" type="button" aria-label="Toggle navigation" onClick={() => setMenuOpen(v => !v)}>
          {menuOpen ? '×' : '☰'}
        </button>

        <nav className={menuOpen ? 'nav-links open' : 'nav-links'} aria-label="Main navigation">
          {links.map(item => item.children?.length ? (
            <div
              className={`nav-dropdown${dismissedDropdown === item.url ? ' dismissed' : ''}`}
              key={item.url}
              onMouseLeave={() => {
                if (dismissedDropdown === item.url) setDismissedDropdown('');
              }}
            >
              <NavLink
                to={item.url}
                end={item.url === '/'}
                className={({ isActive }) => `nav-dropdown-parent${!item.url.includes('#') && (isActive || (item.url !== '/' && location.pathname.startsWith(`${item.url}/`))) ? ' active' : ''}`}
                onClick={() => closeDropdown(item.url)}
              >
                {item.label}
                <span className="nav-dropdown-caret" aria-hidden="true">▾</span>
              </NavLink>
              <div className="nav-dropdown-menu" aria-label={`${item.label} pages`}>
                <NavLink to={item.url} end className={item.url.includes('#') ? () => '' : undefined} onClick={() => closeDropdown(item.url)}>{item.allLabel || item.label}</NavLink>
                {item.children.map(child => (
                  child.hard
                    ? <a key={child.url} href={child.url}>{child.label}</a>
                    : <NavLink key={child.url} to={child.url} className={child.url.includes('#') ? () => '' : undefined} onClick={() => closeDropdown(item.url)}>{child.label}</NavLink>
                ))}
              </div>
            </div>
          ) : (
            item.url.includes('#')
              ? <Link key={item.url} to={item.url} onClick={() => setMenuOpen(false)}>{item.label}</Link>
              : <NavLink key={item.url} to={item.url} end={item.url === '/'}>{item.label}</NavLink>
          ))}
          {activeSocial.length > 0 && <div className="nav-social-links" aria-label="Social links" style={headerSocialStyle}>
            {activeSocial.map(network => <a
              key={network.key}
              href={social[network.key].url}
              target="_blank"
              rel="noreferrer"
              aria-label={network.label}
              title={network.label}
            ><SocialIcon network={network.key}/></a>)}
          </div>}
          {header.buttonText && header.buttonUrl && <Link className="nav-cta" to={header.buttonUrl} onClick={() => setMenuOpen(false)}>{header.buttonText}</Link>}
        </nav>
      </div>
    </header>

    <Outlet />

    <ProjectRequestFeature config={projectRequest} />

    <footer className={`site-footer site-footer-${footer.background || 'dark'}`}>
      <div className="shared-wrap footer-grid">
        <div className="footer-brand">
          <ManagedLink to="/" className="footer-brand-link">
            {footer.logo && <img className="footer-logo" src={footer.logo} alt="" />}
            <strong>{footer.brand || 'JUST INNOVATE.'}</strong>
          </ManagedLink>
          <span>{footer.tagline || DEFAULT_FOOTER.tagline}</span>
        </div>

        {footerColumn1.length > 0 && <div className="footer-links">
          <strong>{footer.column1Title || 'Explore'}</strong>
          {footerColumn1.map(item => <ManagedLink key={`${item.label}-${item.url}`} to={item.url}>{item.label}</ManagedLink>)}
        </div>}

        {footerColumn2.length > 0 && <div className="footer-links">
          <strong>{footer.column2Title || 'Connect'}</strong>
          {footerColumn2.map(item => <ManagedLink key={`${item.label}-${item.url}`} to={item.url}>{item.label}</ManagedLink>)}
        </div>}

        <div className="footer-social">
          <strong>{footer.socialTitle || 'Connect'}</strong>
          {footer.socialText && <p>{footer.socialText}</p>}
          {activeSocial.length > 0 && <div className="footer-social-links" aria-label="Social links" style={footerSocialStyle}>
            {activeSocial.map(network => <a
              key={network.key}
              href={social[network.key].url}
              target="_blank"
              rel="noreferrer"
              aria-label={network.label}
              title={network.label}
            ><SocialIcon network={network.key}/></a>)}
          </div>}
        </div>
      </div>
      <div className="shared-wrap footer-bottom">
        <span>© {new Date().getFullYear()} {footer.copyright || DEFAULT_FOOTER.copyright}</span>
        <span className="footer-legal">
          {footer.privacyLabel && footer.privacyUrl && <ManagedLink to={footer.privacyUrl}>{footer.privacyLabel}</ManagedLink>}
          {footer.termsLabel && footer.termsUrl && <ManagedLink to={footer.termsUrl}>{footer.termsLabel}</ManagedLink>}
        </span>
      </div>
    </footer>
  </div>;
}
