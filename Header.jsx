import { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import Logo from '../common/Logo.jsx';
import { useLang } from '../../context/LanguageContext.jsx';
import { useCart } from '../../context/CartContext.jsx';

const LINKS = [
  ['/', 'nav_home'],
  ['/shop', 'nav_shop'],
  ['/categories', 'nav_categories'],
  ['/brands', 'nav_brands'],
  ['/repair', 'nav_repair'],
  ['/about', 'nav_about'],
  ['/contact', 'nav_contact']
];

export default function Header() {
  const { t, toggle } = useLang();
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => { setOpen(false); }, [location.pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Logo />
        <nav className={`main-nav ${open ? 'is-open' : ''}`} aria-label="Main">
          {LINKS.map(([to, key]) => (
            <NavLink key={to} to={to} end={to === '/'}>{t(key)}</NavLink>
          ))}
          <NavLink to="/cart" className="nav-cart-link">{t('nav_cart')} {count > 0 ? `(${count})` : ''}</NavLink>
        </nav>
        <div className="header-actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={toggle} aria-label="Change language">
            {t('lang_switch')}
          </button>
          <NavLink to="/cart" className="btn btn-primary btn-sm cart-btn" aria-label={`${t('nav_cart')} (${count})`}>
            🛒<span className="cart-label">{t('nav_cart')}</span>
            {count > 0 && <span className="cart-count" data-testid="cart-count">{count}</span>}
          </NavLink>
          <button
            type="button"
            className="hamburger"
            aria-label={open ? t('close') : t('menu')}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            <span /><span /><span />
          </button>
        </div>
      </div>
    </header>
  );
}
