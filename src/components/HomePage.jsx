import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CalendarCheck,
  Car,
  ChefHat,
  Clock,
  Coffee,
  Crown,
  ExternalLink,
  MapPin,
  Phone,
  Quote,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  Utensils,
  UtensilsCrossed,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { HOME_SECTIONS, RESTAURANT_COORDS } from '../data/menuData';
import {
  APPLE_EASE,
  SECTION_REVEAL,
  STAGGER_CONTAINER,
  STAGGER_ITEM,
} from '../utils/motionConfig';
import './HomePage.scss';

const LocationMap = lazy(() => import('./LocationMap'));

const HERO_IMAGE_SMALL =
  'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=750&q=75';
const HERO_IMAGE_LARGE =
  'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80';
const HERO_IMAGE_SRCSET = `${HERO_IMAGE_SMALL} 750w, ${HERO_IMAGE_LARGE} 1200w`;

const ABOUT_ICONS = {
  chef: ChefHat,
  fresh: UtensilsCrossed,
  coffee: Coffee,
};

const FEATURE_ICONS = {
  vip: Crown,
  meat: ShieldCheck,
  delivery: Truck,
  parking: Car,
};

export default function HomePage({
  activeSection,
  onActiveSectionChange,
  onNavigatePage,
  onScrollToSection,
  forceLoadMap = false,
}) {
  const { t } = useLanguage();

  const [shouldLoadMap, setShouldLoadMap] = useState(forceLoadMap);
  const mapSlotRef = useRef(null);

  useEffect(() => {
    if (forceLoadMap || activeSection === 'home-location') {
      setShouldLoadMap(true);
    }
  }, [forceLoadMap, activeSection]);

  useEffect(() => {
    if (shouldLoadMap) return undefined;
    const node = mapSlotRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setShouldLoadMap(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoadMap(true);
          observer.disconnect();
        }
      },
      { rootMargin: '250px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [shouldLoadMap]);

  // Scroll-spy for the 5 Home sections
  useEffect(() => {
    let rafId = null;

    const detectActiveSection = () => {
      rafId = null;
      const triggerY = window.innerHeight * 0.34;
      let current = HOME_SECTIONS[0];

      for (const id of HOME_SECTIONS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= triggerY) {
          current = id;
        }
      }

      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40;
      if (nearBottom) {
        current = HOME_SECTIONS[HOME_SECTIONS.length - 1];
      }

      onActiveSectionChange(current);
    };

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(detectActiveSection);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    detectActiveSection();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [onActiveSectionChange]);

  const handleScrollCueClick = () => {
    const currentIndex = HOME_SECTIONS.indexOf(activeSection);
    const nextIndex = Math.min(
      HOME_SECTIONS.length - 1,
      Math.max(0, currentIndex + 1)
    );
    onScrollToSection(HOME_SECTIONS[nextIndex]);
  };

  const isAtLastSection = activeSection === 'home-location';
  const googleMapsUrl = `https://www.google.com/maps?q=${RESTAURANT_COORDS[0]},${RESTAURANT_COORDS[1]}`;

  return (
    <div className="home-page">
      {/* SECTION 1: HERO */}
      <section id="home-hero" className="home-hero">
        <div className="home-hero__grid">
          <motion.div
            className="home-hero__content"
            initial={{ opacity: 1, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: APPLE_EASE }}
          >
            <div className="home-hero__status-pill">
              <span className="home-hero__status-dot" aria-hidden="true" />
              <span>{t.home.hero.statusBadge}</span>
            </div>

            <h1 className="home-hero__title">{t.home.hero.headline}</h1>

            <p className="home-hero__description">{t.home.hero.description}</p>

            <div className="home-hero__actions">
              <button
                type="button"
                className="home-hero__btn-primary"
                onClick={() => onNavigatePage('menu')}
              >
                <Utensils className="home-hero__btn-icon" />
                <span>{t.home.hero.btnMenu}</span>
              </button>

              <button
                type="button"
                className="home-hero__btn-secondary"
                onClick={() => onNavigatePage('reservation')}
              >
                <CalendarCheck className="home-hero__btn-icon" />
                <span>{t.home.hero.btnReserve}</span>
              </button>

              <button
                type="button"
                className="home-hero__btn-secondary"
                onClick={() => {
                  setShouldLoadMap(true);
                  onScrollToSection('home-location');
                }}
              >
                <MapPin className="home-hero__btn-icon" />
                <span>{t.home.hero.btnLocation}</span>
              </button>
            </div>
          </motion.div>

          <motion.div
            className="home-hero__visual"
            initial={{ opacity: 1, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: APPLE_EASE }}
          >
            <div className="home-hero__image-frame">
              <img
                src={HERO_IMAGE_LARGE}
                srcSet={HERO_IMAGE_SRCSET}
                sizes="(max-width: 60rem) 92vw, 48vw"
                width={1200}
                height={800}
                fetchpriority="high"
                decoding="sync"
                alt={t.home.hero.imageAlt}
                className="home-hero__image"
              />
            </div>

            <div className="home-hero__float-card home-hero__float-card--rating">
              <span>{t.home.hero.ratingCard}</span>
            </div>

            <div className="home-hero__float-card home-hero__float-card--location">
              <MapPin className="home-hero__float-icon" />
              <span>{t.home.hero.locationCard}</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SECTION 2: ABOUT THE RESTAURANT */}
      <motion.section
        id="home-about"
        className="home-section"
        {...SECTION_REVEAL}
      >
        <div className="home-section__head">
          <div>
            <span className="home-section__eyebrow">
              <Sparkles className="home-section__eyebrow-icon" />
              <span>{t.home.about.eyebrow}</span>
            </span>
            <h2 className="home-section__title">{t.home.about.title}</h2>
            <p className="home-section__subtitle">{t.home.about.subtitle}</p>
          </div>
          <button
            type="button"
            className="home-section__order-cta"
            onClick={() => onNavigatePage('menu')}
          >
            <Utensils className="home-section__cta-icon" />
            <span>{t.home.about.cta}</span>
          </button>
        </div>

        <motion.div
          className="about-grid"
          variants={STAGGER_CONTAINER}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
        >
          {t.home.about.cards.map((card) => {
            const IconComp = ABOUT_ICONS[card.id] || ChefHat;
            return (
              <motion.article
                key={card.id}
                variants={STAGGER_ITEM}
                className="glass-story-card"
              >
                <div className="glass-story-card__icon-wrap" aria-hidden="true">
                  <IconComp className="glass-story-card__icon" />
                </div>
                <h3 className="glass-story-card__title">{card.title}</h3>
                <p className="glass-story-card__body">{card.body}</p>
              </motion.article>
            );
          })}
        </motion.div>
      </motion.section>

      {/* SECTION 3: GUEST REVIEWS */}
      <motion.section
        id="home-reviews"
        className="home-section"
        {...SECTION_REVEAL}
      >
        <div className="home-section__head">
          <div>
            <span className="home-section__eyebrow">
              <Star className="home-section__eyebrow-icon" />
              <span>{t.home.reviews.eyebrow}</span>
            </span>
            <h2 className="home-section__title">{t.home.reviews.title}</h2>
            <p className="home-section__subtitle">{t.home.reviews.subtitle}</p>
          </div>

          <div className="reviews-summary-pill">
            <strong className="reviews-summary-pill__score">
              {t.home.reviews.ratingScore}
            </strong>
            <span className="reviews-summary-pill__meta">
              {t.home.reviews.ratingMeta}
            </span>
          </div>
        </div>

        <motion.div
          className="reviews-grid"
          variants={STAGGER_CONTAINER}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
        >
          {t.home.reviews.items.map((review) => (
            <motion.article
              key={review.id}
              variants={STAGGER_ITEM}
              className="review-glass-card"
            >
              <div className="review-glass-card__top">
                <div className="review-glass-card__stars" role="img" aria-label="5 stars">
                  {[0, 1, 2, 3, 4].map((idx) => (
                    <Star
                      key={idx}
                      className="review-glass-card__star"
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <Quote
                  className="review-glass-card__quote-icon"
                  aria-hidden="true"
                />
              </div>

              <p className="review-glass-card__quote">{review.quote}</p>

              <div className="review-glass-card__footer">
                <strong className="review-glass-card__name">
                  {review.name}
                </strong>
                <span className="review-glass-card__visit">
                  {review.visit}
                </span>
              </div>
            </motion.article>
          ))}
        </motion.div>

        <div className="home-section__bottom-cta">
          <button
            type="button"
            className="home-section__order-cta"
            onClick={() => onNavigatePage('menu')}
          >
            <Utensils className="home-section__cta-icon" />
            <span>{t.home.reviews.cta}</span>
          </button>
        </div>
      </motion.section>

      {/* SECTION 4: KEY HIGHLIGHTS & FACILITIES */}
      <motion.section
        id="home-features"
        className="home-section"
        {...SECTION_REVEAL}
      >
        <div className="home-section__head">
          <div>
            <span className="home-section__eyebrow">
              <Crown className="home-section__eyebrow-icon" />
              <span>{t.home.features.eyebrow}</span>
            </span>
            <h2 className="home-section__title">{t.home.features.title}</h2>
            <p className="home-section__subtitle">{t.home.features.subtitle}</p>
          </div>
          <button
            type="button"
            className="home-section__order-cta"
            onClick={() => onNavigatePage('menu')}
          >
            <Utensils className="home-section__cta-icon" />
            <span>{t.home.features.cta}</span>
          </button>
        </div>

        <motion.div
          className="features-grid"
          variants={STAGGER_CONTAINER}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
        >
          {t.home.features.items.map((item) => {
            const IconComp = FEATURE_ICONS[item.id] || Crown;
            return (
              <motion.article
                key={item.id}
                variants={STAGGER_ITEM}
                className="feature-glass-card"
              >
                <div
                  className="feature-glass-card__icon-wrap"
                  aria-hidden="true"
                >
                  <IconComp className="feature-glass-card__icon" />
                </div>
                <h3 className="feature-glass-card__title">{item.title}</h3>
                <p className="feature-glass-card__body">{item.body}</p>
              </motion.article>
            );
          })}
        </motion.div>
      </motion.section>

      {/* SECTION 5: DEDICATED LOCATION & ADDRESS */}
      <motion.section
        id="home-location"
        className="home-section home-section--last"
        {...SECTION_REVEAL}
      >
        <div className="home-section__head">
          <div>
            <span className="home-section__eyebrow">
              <MapPin className="home-section__eyebrow-icon" />
              <span>{t.home.location.eyebrow}</span>
            </span>
            <h2 className="home-section__title">{t.home.location.title}</h2>
            <p className="home-section__subtitle">{t.home.location.subtitle}</p>
          </div>
        </div>

        <div className="location-split-glass">
          <div className="location-split-glass__info">
            <div className="location-split-glass__title-row">
              <span className="location-split-glass__badge" aria-hidden="true">
                <MapPin className="location-split-glass__badge-icon" />
              </span>
              <h3 className="location-split-glass__heading">
                {t.home.location.cardTitle}
              </h3>
            </div>

            <div className="location-split-glass__rows">
              <div className="location-split-glass__row">
                <MapPin className="location-split-glass__row-icon" />
                <div>
                  <span className="location-split-glass__label">
                    {t.home.location.addressLabel}
                  </span>
                  <strong className="location-split-glass__val">
                    {t.home.location.addressDetail}
                  </strong>
                </div>
              </div>

              <div className="location-split-glass__row">
                <Clock className="location-split-glass__row-icon" />
                <div>
                  <span className="location-split-glass__label">
                    {t.home.location.hoursLabel}
                  </span>
                  <strong className="location-split-glass__val">
                    {t.home.location.hoursValue}
                  </strong>
                </div>
              </div>

              <div className="location-split-glass__row">
                <Phone className="location-split-glass__row-icon" />
                <div>
                  <span className="location-split-glass__label">
                    {t.home.location.phoneLabel}
                  </span>
                  <strong className="location-split-glass__val" dir="ltr">
                    {t.home.location.phoneValue}
                  </strong>
                </div>
              </div>
            </div>

            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="location-split-glass__maps-btn"
            >
              <span>{t.home.location.googleMapsBtn}</span>
              <ExternalLink className="location-split-glass__maps-icon" />
            </a>
          </div>

          <div ref={mapSlotRef} className="location-split-glass__map">
            {shouldLoadMap ? (
              <Suspense
                fallback={
                  <div
                    className="location-split-glass__map-placeholder"
                    role="region"
                    aria-label={t.home.location.cardTitle}
                  />
                }
              >
                <LocationMap
                  popupTitle={t.home.location.popupTitle}
                  popupSubtitle={t.home.location.popupSubtitle}
                  ariaLabel={t.home.location.cardTitle}
                />
              </Suspense>
            ) : (
              <div
                className="location-split-glass__map-placeholder"
                role="region"
                aria-label={t.home.location.cardTitle}
              />
            )}
          </div>
        </div>
      </motion.section>

      {/* FIXED BOTTOM SCROLL CUE */}
      <button
        type="button"
        className="home-scroll-cue"
        data-hidden={isAtLastSection ? 'true' : 'false'}
        onClick={handleScrollCueClick}
        tabIndex={isAtLastSection ? -1 : 0}
        aria-hidden={isAtLastSection}
      >
        {t.home.hero.scrollCue}
      </button>
    </div>
  );
}
