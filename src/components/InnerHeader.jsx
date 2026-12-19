import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Check,
  Globe,
  ShoppingBag,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useOrder } from '../context/OrderContext';
import { POPOVER_MOTION } from '../utils/motionConfig';
import './InnerHeader.scss';

export default function InnerHeader({ activePage, onNavigatePage }) {
  const { lang, setLang, dir, languages, t, toLocalizedDigits } =
    useLanguage();
  const { totalCount, setIsCheckoutOpen, activeOrder, setIsTrackerOpen } =
    useOrder();

  const [isLangOpen, setIsLangOpen] = useState(false);
  const langRef = useRef(null);

  const activeLanguage =
    languages.find((item) => item.code === lang) || languages[0];
  const pageIndex = activePage === 'reservation' ? 1 : 0;

  useEffect(() => {
    if (!isLangOpen) return undefined;

    const handlePointerDown = (event) => {
      if (langRef.current && !langRef.current.contains(event.target)) {
        setIsLangOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsLangOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isLangOpen]);

  const handleSelectLanguage = (code) => {
    setLang(code);
    setIsLangOpen(false);
  };

  return (
    <header className="inner-header-wrapper">
      <nav className="inner-header" aria-label={t.brandName}>
        <div className="inner-header__start">
          <button
            type="button"
            className="inner-header__back-btn"
            onClick={() => onNavigatePage('home')}
          >
            {dir === 'rtl' ? (
              <ArrowRight className="inner-header__back-icon" />
            ) : (
              <ArrowLeft className="inner-header__back-icon" />
            )}
            <span className="inner-header__back-label">
              {t.innerHeader.backToHome}
            </span>
          </button>

          <span className="inner-header__brand">{t.brandShort}</span>
        </div>

        <div
          className="inner-header__page-switch"
          data-active-index={pageIndex}
          role="tablist"
          aria-label="Page switcher"
        >
          <span className="segmented-thumb" role="presentation" aria-hidden="true" />
          <button
            type="button"
            role="tab"
            aria-selected={activePage === 'menu'}
            className={`inner-header__page-btn ${activePage === 'menu' ? 'is-active' : ''}`}
            onClick={() => onNavigatePage('menu')}
          >
            {t.innerHeader.tabMenu}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activePage === 'reservation'}
            className={`inner-header__page-btn ${activePage === 'reservation' ? 'is-active' : ''}`}
            onClick={() => onNavigatePage('reservation')}
          >
            {t.innerHeader.tabReservation}
          </button>
        </div>

        <div className="inner-header__end">
          <button
            type="button"
            className={`inner-header__tracker-btn ${activeOrder ? 'has-order' : ''}`}
            onClick={() => setIsTrackerOpen(true)}
            aria-label={t.innerHeader.trackerBtn}
          >
            {activeOrder ? (
              <span className="inner-header__tracker-dot" aria-hidden="true" />
            ) : null}
            <Activity className="inner-header__tracker-icon" />
            <span className="inner-header__tracker-label">
              {t.innerHeader.trackerBtn}
            </span>
          </button>

          <button
            type="button"
            className="inner-header__cart-btn"
            onClick={() => setIsCheckoutOpen(true)}
            aria-label={t.innerHeader.orderBag}
          >
            <ShoppingBag className="inner-header__cart-icon" />
            <span className="inner-header__cart-label">
              {t.innerHeader.orderBag}
            </span>
            <span className="inner-header__cart-badge">
              {toLocalizedDigits(totalCount)}
            </span>
          </button>

          <div className="inner-header__lang" ref={langRef}>
            <button
              type="button"
              className={`inner-header__lang-trigger ${isLangOpen ? 'is-open' : ''}`}
              onClick={() => setIsLangOpen((prev) => !prev)}
              aria-expanded={isLangOpen}
              aria-haspopup="menu"
              aria-label="Language switcher"
            >
              <Globe className="inner-header__lang-icon" aria-hidden="true" />
              <span className="inner-header__lang-code">
                {activeLanguage.shortLabel}
              </span>
            </button>

            <AnimatePresence>
              {isLangOpen ? (
                <motion.div
                  {...POPOVER_MOTION}
                  className="inner-header__lang-menu"
                  role="menu"
                  aria-label="Language switcher"
                >
                  {languages.map((item) => {
                    const isActive = item.code === lang;
                    return (
                      <button
                        key={item.code}
                        type="button"
                        role="menuitemradio"
                        aria-checked={isActive}
                        className={`inner-header__lang-option ${isActive ? 'is-active' : ''}`}
                        onClick={() => handleSelectLanguage(item.code)}
                      >
                        <span className="inner-header__lang-names">
                          <span className="inner-header__lang-native">
                            {item.nativeName}
                          </span>
                          <span className="inner-header__lang-short">
                            {item.shortLabel}
                          </span>
                        </span>
                        {isActive ? (
                          <Check
                            className="inner-header__lang-check"
                            aria-hidden="true"
                          />
                        ) : null}
                      </button>
                    );
                  })}
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </div>
      </nav>
    </header>
  );
}
