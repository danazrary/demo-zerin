import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  Bike,
  CheckCircle2,
  ChefHat,
  Clock,
  PackageCheck,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useOrder } from '../context/OrderContext';
import { MODAL_BACKDROP_MOTION, MODAL_SHEET_MOTION } from '../utils/motionConfig';
import './OrderTrackerModal.scss';

const ACCEPTANCE_KEYS = ['pending', 'accepted', 'rejected'];
const STAGE_BASE_MINUTES = [22, 15, 8, 4];
const STAGE_ICONS = [CheckCircle2, ChefHat, PackageCheck, Bike];

export default function OrderTrackerModal({ onNavigatePage }) {
  const { lang, t, formatPrice, toLocalizedDigits } = useLanguage();
  const {
    activeOrder,
    isTrackerOpen,
    setIsTrackerOpen,
    acceptanceStatus,
    setAcceptanceStatus,
    orderStage,
    advanceDemoStage,
    startDemoOrder,
  } = useOrder();

  const [secondsLeft, setSecondsLeft] = useState(STAGE_BASE_MINUTES[0] * 60);

  // Sync countdown baseline whenever stage or order changes
  useEffect(() => {
    const baseMinutes = STAGE_BASE_MINUTES[orderStage] ?? 22;
    setSecondsLeft(baseMinutes * 60);
  }, [orderStage, activeOrder?.createdAt]);

  // Live ticking countdown while accepted & modal open
  useEffect(() => {
    if (!isTrackerOpen || !activeOrder || acceptanceStatus !== 'accepted') {
      return undefined;
    }

    const timerId = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [isTrackerOpen, activeOrder, acceptanceStatus]);

  useEffect(() => {
    if (!isTrackerOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsTrackerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isTrackerOpen, setIsTrackerOpen]);

  const acceptanceIndex = Math.max(0, ACCEPTANCE_KEYS.indexOf(acceptanceStatus));
  const minsRemaining = Math.ceil(secondsLeft / 60);
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  const arrivalDate = new Date(Date.now() + secondsLeft * 1000);
  const arrivalClock = `${String(arrivalDate.getHours()).padStart(2, '0')}:${String(arrivalDate.getMinutes()).padStart(2, '0')}`;

  return (
    <AnimatePresence>
      {isTrackerOpen ? (
        <motion.div
          {...MODAL_BACKDROP_MOTION}
          className="tracker-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="order-tracker-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsTrackerOpen(false);
          }}
        >
          <motion.div {...MODAL_SHEET_MOTION} className="tracker-modal">
        <header className="tracker-modal__header">
          <div className="tracker-modal__title-wrap">
            <span className="tracker-modal__header-icon" aria-hidden="true">
              <Activity className="tracker-modal__activity-svg" />
            </span>
            <h2 id="order-tracker-title" className="tracker-modal__title">
              {t.tracker.title}
            </h2>
          </div>

          <button
            type="button"
            className="tracker-modal__close"
            onClick={() => setIsTrackerOpen(false)}
            aria-label={t.tracker.close}
          >
            <X className="tracker-modal__close-icon" />
          </button>
        </header>

        {!activeOrder ? (
          <div className="tracker-empty">
            <div className="tracker-empty__icon-wrap" aria-hidden="true">
              <Sparkles className="tracker-empty__icon" />
            </div>
            <h3 className="tracker-empty__title">{t.tracker.emptyTitle}</h3>
            <p className="tracker-empty__desc">{t.tracker.emptyDesc}</p>
            <div className="tracker-empty__actions">
              <button
                type="button"
                className="tracker-empty__btn-primary"
                onClick={() => startDemoOrder(lang, t.neighborhoods[0])}
              >
                {t.tracker.startDemoBtn}
              </button>
              <button
                type="button"
                className="tracker-empty__btn-secondary"
                onClick={() => {
                  setIsTrackerOpen(false);
                  onNavigatePage('menu');
                }}
              >
                {t.tracker.goToMenuBtn}
              </button>
            </div>
          </div>
        ) : (
          <div className="tracker-modal__body">
            {/* 1. ORDER ACCEPTANCE BANNER */}
            <section
              className="acceptance-banner"
              data-acceptance={acceptanceStatus}
            >
              <div className="acceptance-banner__status-row">
                {acceptanceStatus === 'rejected' ? (
                  <XCircle className="acceptance-banner__icon" />
                ) : acceptanceStatus === 'pending' ? (
                  <Clock className="acceptance-banner__icon" />
                ) : (
                  <CheckCircle2 className="acceptance-banner__icon" />
                )}
                <div>
                  <span className="acceptance-banner__kicker">
                    {t.tracker.acceptanceLabel}
                  </span>
                  <strong className="acceptance-banner__text">
                    {t.tracker.acceptanceStates[acceptanceStatus]}
                  </strong>
                </div>
              </div>

              <div
                className="acceptance-banner__switcher"
                data-active-index={acceptanceIndex}
                role="radiogroup"
                aria-label={t.tracker.acceptanceLabel}
              >
                <span className="segmented-thumb" role="presentation" aria-hidden="true" />
                {ACCEPTANCE_KEYS.map((key) => {
                  const isActive = acceptanceStatus === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      className={`acceptance-banner__switch-btn ${isActive ? 'is-active' : ''}`}
                      onClick={() => setAcceptanceStatus(key)}
                    >
                      {t.tracker.acceptanceTabs[key]}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 2. LIVE ETA COUNTDOWN */}
            <section className="eta-card" data-acceptance={acceptanceStatus}>
              <div className="eta-card__top">
                <div className="eta-card__title-row">
                  <Clock className="eta-card__icon" />
                  <span className="eta-card__label">{t.tracker.etaTitle}</span>
                </div>

                {acceptanceStatus === 'accepted' ? (
                  <span className="eta-card__clock-pill" dir="ltr">
                    {t.tracker.etaClockLabel}: {arrivalClock}
                  </span>
                ) : null}
              </div>

              {acceptanceStatus === 'accepted' ? (
                <div className="eta-card__timer-row">
                  <strong className="eta-card__minutes">
                    {toLocalizedDigits(minsRemaining)}{' '}
                    {t.tracker.etaMinutesUnit}
                  </strong>
                  <span className="eta-card__live-clock" dir="ltr">
                    {mm}:{ss}
                  </span>
                </div>
              ) : (
                <p className="eta-card__status-msg">
                  {acceptanceStatus === 'pending'
                    ? t.tracker.etaPendingMsg
                    : t.tracker.etaRejectedMsg}
                </p>
              )}
            </section>

            {/* 3. 4-STEP LIVE KITCHEN & DELIVERY PROGRESS */}
            <section className="progress-card">
              <h3 className="progress-card__title">
                {t.tracker.progressTitle}
              </h3>

              <ol className="progress-steps">
                {t.tracker.steps.map((stepLabel, idx) => {
                  const IconComp = STAGE_ICONS[idx] || CheckCircle2;
                  let stepState = 'upcoming';
                  if (acceptanceStatus === 'accepted') {
                    if (idx < orderStage) stepState = 'done';
                    else if (idx === orderStage) stepState = 'current';
                  }

                  return (
                    <li
                      key={stepLabel}
                      className="progress-step"
                      data-step-state={stepState}
                    >
                      <span className="progress-step__dot" aria-hidden="true">
                        <IconComp className="progress-step__icon" />
                      </span>
                      <span className="progress-step__label">{stepLabel}</span>
                    </li>
                  );
                })}
              </ol>
            </section>

            {/* ORDER SUMMARY & DEMO STAGE CONTROLS */}
            <section className="tracker-summary">
              <div className="tracker-summary__row">
                <span>{t.tracker.orderCodeLabel}</span>
                <strong dir="ltr">{activeOrder.code}</strong>
              </div>
              <div className="tracker-summary__row">
                <span>
                  {activeOrder.mode === 'dine-in'
                    ? t.tracker.tableLabel
                    : t.tracker.deliveryToLabel}
                </span>
                <strong>
                  {activeOrder.mode === 'dine-in'
                    ? `${t.checkout.tablePrefix} ${toLocalizedDigits(activeOrder.tableNumber)}`
                    : activeOrder.addressDetails
                      ? `${activeOrder.neighborhood} — ${activeOrder.addressDetails}`
                      : activeOrder.neighborhood}
                </strong>
              </div>
              <div className="tracker-summary__row tracker-summary__row--total">
                <span>{t.tracker.totalLabel}</span>
                <strong>{formatPrice(activeOrder.total)}</strong>
              </div>
            </section>

            <button
              type="button"
              className="tracker-modal__demo-btn"
              onClick={advanceDemoStage}
            >
              {t.tracker.demoStageBtn}
            </button>
          </div>
        )}
      </motion.div>
    </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
