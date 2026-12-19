import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  CalendarCheck,
  Check,
  Globe,
  Home,
  Menu as MenuIcon,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useOrder } from '../context/OrderContext';
import { HOME_SECTIONS } from '../data/menuData';
import { POPOVER_MOTION } from '../utils/motionConfig';
import './HomeHeader.scss';

export default function HomeHeader({
  activeSection,
  onNavigatePage,
  onScrollToSection,
}) {
  const { lang, setLang, languages, t } = useLanguage();
  const { activeOrder, setIsTrackerOpen } = useOrder();

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);
  const headerRef = useRef(null);

  const activeLangIndex = Math.max(
    0,
    languages.findIndex((item) => item.code === lang)
  );

  useEffect(() => {
    if (!isDrawerOpen && !isLangOpen) return undefined;

    const handlePointerDown = (event) => {
      if (headerRef.current && !headerRef.current.contains(event.target)) {
        setIsDrawerOpen(false);
        setIsLangOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsDrawerOpen(false);
        setIsLangOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDrawerOpen, isLangOpen]);

  const handleQuickAction = (action) => {
    setIsDrawerOpen(false);
    if (action === 'home') {
      onScrollToSection('home-hero');
    } else if (action === 'menu') {
      onNavigatePage('menu');
    } else if (action === 'reservation') {
      onNavigatePage('reservation');
    } else if (action === 'tracker') {
      setIsTrackerOpen(true);
    }
  };

  const handleSelectLanguage = (code) => {
    setLang(code);
    setIsLangOpen(false);
  };

  return (
    <header className="home-header-wrapper">
      <div className="home-header" ref={headerRef}>
        <div className="home-header__top-row">
          <div className="home-header__start">
            <button
              type="button"
              className="home-header__brand"
              onClick={() => onScrollToSection('home-hero')}
            >
              <span className="home-header__monogram" aria-hidden="true">
                Z
              </span>
              <span className="home-header__brand-name">{t.brandShort}</span>
            </button>

            <button
              type="button"
              className={`home-header__menu-btn ${isDrawerOpen ? 'is-open' : ''}`}
              onClick={() => {
                setIsDrawerOpen((prev) => !prev);
                setIsLangOpen(false);
              }}
              aria-expanded={isDrawerOpen}
              aria-label={t.homeHeader.openDrawer}
            >
              {isDrawerOpen ? (
                <X className="home-header__menu-icon" />
              ) : (
                <MenuIcon className="home-header__menu-icon" />
              )}
            </button>
          </div>

          <nav className="home-header__spy-nav" aria-label="Home sections">
            {HOME_SECTIONS.map((sectionId) => {
              const isActive = activeSection === sectionId;
              return (
                <button
                  key={sectionId}
                  type="button"
                  data-active={isActive ? 'true' : 'false'}
                  className="home-header__spy-pill"
                  onClick={() => onScrollToSection(sectionId)}
                  aria-current={isActive ? 'location' : undefined}
                >
                  {t.homeHeader.sections[sectionId]}
                </button>
              );
            })}
          </nav>

          <div className="home-header__end">
            {activeOrder ? (
              <button
                type="button"
                className="home-header__tracker-badge"
                onClick={() => setIsTrackerOpen(true)}
                aria-label={t.homeHeader.trackerPill}
              >
                <span className="home-header__tracker-dot" aria-hidden="true" />
                <Activity className="home-header__tracker-icon" />
                <span className="home-header__tracker-label">
                  {t.homeHeader.trackerPill}
                </span>
              </button>
            ) : null}

            <div
              className="home-header__lang-switch"
              role="group"
              aria-label="Language switcher"
              data-active-index={activeLangIndex}
            >
              <span className="segmented-thumb" role="presentation" aria-hidden="true" />
              {languages.map((item) => {
                const isActive = item.code === lang;
                return (
                  <button
                    key={item.code}
                    type="button"
                    className={`home-header__lang-btn ${isActive ? 'is-active' : ''}`}
                    onClick={() => setLang(item.code)}
                    aria-pressed={isActive}
                  >
                    {item.shortLabel}
                  </button>
                );
              })}
            </div>

            <div className="home-header__lang-mobile">
              <button
                type="button"
                className={`home-header__lang-icon-btn ${isLangOpen ? 'is-open' : ''}`}
                onClick={() => {
                  setIsLangOpen((prev) => !prev);
                  setIsDrawerOpen(false);
                }}
                aria-expanded={isLangOpen}
                aria-haspopup="menu"
                aria-label="Language switcher"
              >
                <Globe className="home-header__lang-icon" aria-hidden="true" />
              </button>

              <AnimatePresence>
                {isLangOpen ? (
                  <motion.div
                    {...POPOVER_MOTION}
                    className="home-header__lang-menu"
                    role="menu"
                  >
                    {languages.map((item) => {
                      const isActive = item.code === lang;
                      return (
                        <button
                          key={item.code}
                          type="button"
                          role="menuitemradio"
                          aria-checked={isActive}
                          className={`home-header__lang-option ${isActive ? 'is-active' : ''}`}
                          onClick={() => handleSelectLanguage(item.code)}
                        >
                          <span className="home-header__lang-names">
                            <span className="home-header__lang-native">
                              {item.nativeName}
                            </span>
                            <span className="home-header__lang-short">
                              {item.shortLabel}
                            </span>
                          </span>
                          {isActive ? (
                            <Check
                              className="home-header__lang-check"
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
        </div>

        <AnimatePresence>
          {isDrawerOpen ? (
            <motion.div
              {...POPOVER_MOTION}
              className="home-header__drawer"
              role="menu"
            >
              <div className="home-header__drawer-head">
                <span className="home-header__drawer-title">
                  {t.homeHeader.drawerTitle}
                </span>
              </div>
              <div className="home-header__drawer-list">
                <button
                  type="button"
                  role="menuitem"
                  className="home-header__drawer-item"
                  onClick={() => handleQuickAction('home')}
                >
                  <Home className="home-header__drawer-icon" />
                  <span>{t.homeHeader.drawerLinks.home}</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="home-header__drawer-item"
                  onClick={() => handleQuickAction('menu')}
                >
                  <UtensilsCrossed className="home-header__drawer-icon" />
                  <span>{t.homeHeader.drawerLinks.menu}</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="home-header__drawer-item"
                  onClick={() => handleQuickAction('reservation')}
                >
                  <CalendarCheck className="home-header__drawer-icon" />
                  <span>{t.homeHeader.drawerLinks.reservation}</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="home-header__drawer-item"
                  onClick={() => handleQuickAction('tracker')}
                >
                  <Activity className="home-header__drawer-icon" />
                  <span>{t.homeHeader.drawerLinks.tracker}</span>
                </button>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </header>
  );
}
