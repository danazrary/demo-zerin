import { motion } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';
import { FOOTER_REVEAL } from '../utils/motionConfig';
import './Footer.scss';

export default function Footer({ onNavigatePage, onScrollToSection }) {
  const { t } = useLanguage();

  return (
    <motion.footer className="footer" {...FOOTER_REVEAL}>
      <div className="footer__glass">
        <div className="footer__brand">
          <span className="footer__monogram" aria-hidden="true">
            Z
          </span>
          <div>
            <h2 className="footer__title">{t.brandName}</h2>
            <p className="footer__tagline">{t.footer.tagline}</p>
          </div>
        </div>

        <nav className="footer__links" aria-label="Footer navigation">
          <button
            type="button"
            className="footer__link"
            onClick={() => onNavigatePage('home')}
          >
            {t.homeHeader.drawerLinks.home}
          </button>
          <button
            type="button"
            className="footer__link"
            onClick={() => onNavigatePage('menu')}
          >
            {t.homeHeader.drawerLinks.menu}
          </button>
          <button
            type="button"
            className="footer__link"
            onClick={() => onNavigatePage('reservation')}
          >
            {t.homeHeader.drawerLinks.reservation}
          </button>
          <button
            type="button"
            className="footer__link"
            onClick={() => onScrollToSection('home-location')}
          >
            {t.homeHeader.sections['home-location']}
          </button>
        </nav>

        <p className="footer__rights">{t.footer.rights}</p>
      </div>
    </motion.footer>
  );
}
