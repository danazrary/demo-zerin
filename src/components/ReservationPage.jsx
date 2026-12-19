import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  Briefcase,
  Cake,
  Calendar,
  CheckCircle2,
  Clock,
  Crown,
  MessageCircle,
  Sparkles,
  Trees,
  Users,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { OCCASIONS } from '../data/menuData';
import { APPLE_EASE, HERO_REVEAL } from '../utils/motionConfig';
import './ReservationPage.scss';

const ZONES = [
  { id: 'family', icon: Users },
  { id: 'terrace', icon: Trees },
  { id: 'vip', icon: Crown },
];

const GUEST_COUNTS = ['2', '4', '6', '+8'];
const TIME_SLOTS = ['09:00', '12:30', '16:00', '19:00', '21:00', '22:30'];

const OCCASION_ICONS = {
  regular: Sparkles,
  birthday: Cake,
  business: Briefcase,
};

function getDefaultDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function ReservationPage() {
  const { t, toLocalizedDigits } = useLanguage();

  const [zone, setZone] = useState('family');
  const [guests, setGuests] = useState('4');
  const [date, setDate] = useState(getDefaultDate);
  const [timeSlot, setTimeSlot] = useState('19:00');
  const [occasion, setOccasion] = useState('regular');
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isConfirmed, setIsConfirmed] = useState(false);

  const zoneIndex = Math.max(
    0,
    ZONES.findIndex((item) => item.id === zone)
  );
  const occasionIndex = Math.max(0, OCCASIONS.indexOf(occasion));

  const handleConfirm = (event) => {
    event.preventDefault();
    setErrorMsg('');

    if (!guestName.trim() || !guestPhone.trim()) {
      setErrorMsg(t.reservation.validationError);
      return;
    }

    setIsConfirmed(true);
  };

  const passCode = '#ZR-412';
  const displayName = guestName.trim() || t.reservation.passGuestDefault;
  const whatsappMessage = encodeURIComponent(
    `${t.brandName} — ${t.reservation.passHeader} (${passCode})\n` +
      `${t.reservation.nameLabel}: ${displayName}\n` +
      `${t.reservation.passZone}: ${t.reservation.zones[zone]}\n` +
      `${t.reservation.passGuests}: ${guests}\n` +
      `${t.reservation.passDate}: ${date}\n` +
      `${t.reservation.passTime}: ${timeSlot}\n` +
      `${t.reservation.passOccasion}: ${t.reservation.occasions[occasion]}\n` +
      `${t.reservation.passLocation}`
  );
  const whatsappUrl = `https://wa.me/?text=${whatsappMessage}`;

  return (
    <section className="reservation-page">
      <AnimatePresence>
        {errorMsg ? (
          <motion.div
            initial={{ opacity: 0, y: -18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            className="reservation-page__top-alert"
            role="alert"
          >
            <AlertCircle className="reservation-page__alert-icon" />
            <span className="reservation-page__alert-text">{errorMsg}</span>
            <button
              type="button"
              className="reservation-page__alert-close"
              onClick={() => setErrorMsg('')}
              aria-label="Close"
            >
              <X className="reservation-page__alert-close-icon" />
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <motion.div className="reservation-page__intro" {...HERO_REVEAL}>
        <span className="reservation-page__eyebrow">
          <Sparkles className="reservation-page__eyebrow-icon" />
          <span>{t.reservation.eyebrow}</span>
        </span>
        <h1 className="reservation-page__title">{t.reservation.title}</h1>
        <p className="reservation-page__subtitle">{t.reservation.subtitle}</p>
      </motion.div>

      <div className="reservation-layout">
        <motion.form
          className="reservation-card"
          onSubmit={handleConfirm}
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: APPLE_EASE }}
        >
          <AnimatePresence>
            {errorMsg ? (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="reservation-card__error"
                role="alert"
              >
                <AlertCircle className="reservation-card__error-icon" />
                <span>{errorMsg}</span>
              </motion.div>
            ) : null}
          </AnimatePresence>
          <div className="reservation-card__block">
            <span className="reservation-card__label">
              {t.reservation.zoneLabel}
            </span>
            <div
              className="reservation-card__zone-switch"
              data-active-index={zoneIndex}
              role="radiogroup"
              aria-label={t.reservation.zoneLabel}
            >
              <span className="segmented-thumb" role="presentation" aria-hidden="true" />
              {ZONES.map((item) => {
                const IconComp = item.icon;
                const isActive = item.id === zone;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={isActive}
                    className={`reservation-card__zone-btn ${isActive ? 'is-active' : ''}`}
                    onClick={() => {
                      setZone(item.id);
                      setIsConfirmed(false);
                    }}
                  >
                    <IconComp className="reservation-card__zone-icon" />
                    <span>{t.reservation.zones[item.id]}</span>
                  </button>
                );
              })}
            </div>
            <p className="reservation-card__hint">
              {t.reservation.zoneHints[zone]}
            </p>
          </div>

          <div className="reservation-card__block">
            <span className="reservation-card__label">
              {t.reservation.guestsLabel}
            </span>
            <div className="reservation-card__pills">
              {GUEST_COUNTS.map((count) => {
                const isActive = guests === count;
                return (
                  <button
                    key={count}
                    type="button"
                    aria-pressed={isActive}
                    className={`reservation-card__pill ${isActive ? 'is-active' : ''}`}
                    onClick={() => {
                      setGuests(count);
                      setIsConfirmed(false);
                    }}
                  >
                    {toLocalizedDigits(count)} {t.reservation.guestsUnit}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="reservation-card__two-col">
            <div className="reservation-card__block">
              <label htmlFor="res-page-date" className="reservation-card__label">
                <Calendar className="reservation-card__label-icon" />
                <span>{t.reservation.dateLabel}</span>
              </label>
              <input
                id="res-page-date"
                type="date"
                className="reservation-card__input"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setIsConfirmed(false);
                }}
              />
            </div>

            <div className="reservation-card__block">
              <label htmlFor="res-page-name" className="reservation-card__label">
                {t.reservation.nameLabel}
              </label>
              <input
                id="res-page-name"
                type="text"
                className="reservation-card__input"
                value={guestName}
                onChange={(e) => {
                  setGuestName(e.target.value);
                  setIsConfirmed(false);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder={t.reservation.namePlaceholder}
              />
            </div>
          </div>

          <div className="reservation-card__block">
            <span className="reservation-card__label">
              <Clock className="reservation-card__label-icon" />
              <span>{t.reservation.timeLabel}</span>
            </span>
            <div className="reservation-card__pills">
              {TIME_SLOTS.map((slot) => {
                const isActive = timeSlot === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    aria-pressed={isActive}
                    className={`reservation-card__pill ${isActive ? 'is-active' : ''}`}
                    onClick={() => {
                      setTimeSlot(slot);
                      setIsConfirmed(false);
                    }}
                  >
                    {toLocalizedDigits(slot)}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="reservation-card__block">
            <span className="reservation-card__label">
              {t.reservation.occasionLabel}
            </span>
            <div
              className="reservation-card__occasion-switch"
              data-active-index={occasionIndex}
              role="radiogroup"
              aria-label={t.reservation.occasionLabel}
            >
              <span className="segmented-thumb" role="presentation" aria-hidden="true" />
              {OCCASIONS.map((occ) => {
                const IconComp = OCCASION_ICONS[occ] || Sparkles;
                const isActive = occ === occasion;
                return (
                  <button
                    key={occ}
                    type="button"
                    role="radio"
                    aria-checked={isActive}
                    className={`reservation-card__zone-btn ${isActive ? 'is-active' : ''}`}
                    onClick={() => {
                      setOccasion(occ);
                      setIsConfirmed(false);
                    }}
                  >
                    <IconComp className="reservation-card__zone-icon" />
                    <span>{t.reservation.occasions[occ]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="reservation-card__block">
            <label htmlFor="res-page-phone" className="reservation-card__label">
              {t.reservation.phoneLabel}
            </label>
            <input
              id="res-page-phone"
              type="tel"
              className="reservation-card__input"
              value={guestPhone}
              onChange={(e) => {
                setGuestPhone(e.target.value);
                setIsConfirmed(false);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder={t.reservation.phonePlaceholder}
            />
          </div>

          <button type="submit" className="reservation-card__submit">
            {t.reservation.submitBtn}
          </button>
        </motion.form>

        <motion.div
          className="wallet-pass-wrap"
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.72, delay: 0.1, ease: APPLE_EASE }}
        >
          <article className={`wallet-pass ${isConfirmed ? 'is-confirmed' : ''}`}>
            <div className="wallet-pass__top">
              <div className="wallet-pass__brand-row">
                <span className="wallet-pass__monogram" aria-hidden="true">
                  Z
                </span>
                <div>
                  <span className="wallet-pass__kicker">
                    {t.reservation.passHeader}
                  </span>
                  <h2 className="wallet-pass__brand">
                    {t.reservation.passBrand}
                  </h2>
                </div>
              </div>
              <span className="wallet-pass__code" dir="ltr">
                {passCode}
              </span>
            </div>

            <div className="wallet-pass__status">
              <CheckCircle2 className="wallet-pass__status-icon" />
              <span>
                {isConfirmed
                  ? t.reservation.passStatusConfirmed
                  : t.reservation.passStatusPreview}
              </span>
            </div>

            <div className="wallet-pass__guest-box">
              <span className="wallet-pass__guest-label">
                {t.reservation.nameLabel}
              </span>
              <strong className="wallet-pass__guest-name">
                {displayName}
              </strong>
            </div>

            <div className="wallet-pass__details">
              <div className="wallet-pass__detail">
                <span className="wallet-pass__detail-label">
                  {t.reservation.passZone}
                </span>
                <strong className="wallet-pass__detail-val">
                  {t.reservation.zones[zone]}
                </strong>
              </div>
              <div className="wallet-pass__detail">
                <span className="wallet-pass__detail-label">
                  {t.reservation.passGuests}
                </span>
                <strong className="wallet-pass__detail-val">
                  {toLocalizedDigits(guests)} {t.reservation.guestsUnit}
                </strong>
              </div>
              <div className="wallet-pass__detail">
                <span className="wallet-pass__detail-label">
                  {t.reservation.passDate}
                </span>
                <strong className="wallet-pass__detail-val">
                  {toLocalizedDigits(date)}
                </strong>
              </div>
              <div className="wallet-pass__detail">
                <span className="wallet-pass__detail-label">
                  {t.reservation.passTime}
                </span>
                <strong className="wallet-pass__detail-val">
                  {toLocalizedDigits(timeSlot)}
                </strong>
              </div>
              <div className="wallet-pass__detail wallet-pass__detail--wide">
                <span className="wallet-pass__detail-label">
                  {t.reservation.passOccasion}
                </span>
                <strong className="wallet-pass__detail-val">
                  {t.reservation.occasions[occasion]}
                </strong>
              </div>
            </div>

            <div className="wallet-pass__divider" aria-hidden="true" />

            <div className="wallet-pass__footer">
              <span className="wallet-pass__location">
                {t.reservation.passLocation}
              </span>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="wallet-pass__whatsapp-btn"
              >
                <MessageCircle className="wallet-pass__whatsapp-icon" />
                <span>{t.reservation.shareWhatsapp}</span>
              </a>
            </div>
          </article>
        </motion.div>
      </div>
    </section>
  );
}
