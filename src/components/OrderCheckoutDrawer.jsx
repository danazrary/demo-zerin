import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  CreditCard,
  MapPin,
  Minus,
  Plus,
  QrCode,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useOrder } from '../context/OrderContext';
import { DELIVERY_FEE, DISH_SIZES, DISH_TOPPINGS } from '../data/menuData';
import {
  DRAWER_MOTION_LTR,
  DRAWER_MOTION_RTL,
  MODAL_BACKDROP_MOTION,
} from '../utils/motionConfig';
import './OrderCheckoutDrawer.scss';

const TABLE_NUMBERS = Array.from({ length: 20 }, (_, i) =>
  String(i + 1).padStart(2, '0')
);
const PAYMENT_KEYS = ['fib', 'fastpay', 'cash'];

export default function OrderCheckoutDrawer({ onNavigatePage }) {
  const { lang, dir, t, formatPrice, toLocalizedDigits } = useLanguage();
  const {
    cartItems,
    isCheckoutOpen,
    setIsCheckoutOpen,
    updateQuantity,
    removeItem,
    placeOrder,
    subtotal,
  } = useOrder();

  const [orderMode, setOrderMode] = useState('dine-in');
  const [tableNumber, setTableNumber] = useState('04');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [addressDetails, setAddressDetails] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('fib');
  const [errorMsg, setErrorMsg] = useState('');
  const drawerBodyRef = useRef(null);

  useEffect(() => {
    if (!isCheckoutOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsCheckoutOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCheckoutOpen, setIsCheckoutOpen]);

  const modeIndex = orderMode === 'dine-in' ? 0 : 1;
  const paymentIndex = Math.max(0, PAYMENT_KEYS.indexOf(paymentMethod));
  const deliveryCost =
    orderMode === 'delivery' && cartItems.length > 0 ? DELIVERY_FEE : 0;
  const grandTotal = subtotal + deliveryCost;
  const drawerMotion = dir === 'rtl' ? DRAWER_MOTION_RTL : DRAWER_MOTION_LTR;

  const getSizeLabel = (sizeId) => {
    const found = DISH_SIZES.find((s) => s.id === sizeId);
    return found ? found.label[lang] || found.label['ku-sorani'] : '';
  };

  const getToppingLabel = (toppingId) => {
    const found = DISH_TOPPINGS.find((item) => item.id === toppingId);
    return found ? found.label[lang] || found.label['ku-sorani'] : '';
  };

  const handleSubmitOrder = (event) => {
    event.preventDefault();
    setErrorMsg('');

    if (cartItems.length === 0) return;

    if (orderMode === 'delivery') {
      if (!customerName.trim() || !customerPhone.trim() || !neighborhood.trim()) {
        setErrorMsg(t.checkout.validationError);
        drawerBodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    }

    const itemsSnapshot = cartItems.map((item) => ({
      id: item.cartItemId,
      name: item.dish.name[lang] || item.dish.name['ku-sorani'],
      quantity: item.quantity,
      lineTotal: item.unitPrice * item.quantity,
      sizeLabel: getSizeLabel(item.sizeId),
      note: item.note,
    }));

    placeOrder({
      mode: orderMode,
      tableNumber,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      neighborhood: neighborhood.trim(),
      addressDetails: addressDetails.trim(),
      paymentLabel: t.checkout.paymentMethods[paymentMethod],
      items: itemsSnapshot,
      total: grandTotal,
    });
  };

  return (
    <AnimatePresence>
      {isCheckoutOpen ? (
        <motion.div
          {...MODAL_BACKDROP_MOTION}
          className="checkout-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-drawer-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsCheckoutOpen(false);
          }}
        >
          <motion.aside {...drawerMotion} className="checkout-drawer">
        <header className="checkout-drawer__header">
          <div>
            <h2 id="checkout-drawer-title" className="checkout-drawer__title">
              {t.checkout.title}
            </h2>
            <p className="checkout-drawer__subtitle">{t.checkout.subtitle}</p>
          </div>
          <button
            type="button"
            className="checkout-drawer__close"
            onClick={() => setIsCheckoutOpen(false)}
            aria-label={t.checkout.close}
          >
            <X className="checkout-drawer__close-icon" />
          </button>
        </header>

        <div className="checkout-drawer__mode-wrap">
          <div
            className="checkout-drawer__mode-switch"
            data-active-index={modeIndex}
            role="tablist"
            aria-label={t.checkout.title}
          >
            <span className="segmented-thumb" role="presentation" aria-hidden="true" />
            <button
              type="button"
              role="tab"
              aria-selected={orderMode === 'dine-in'}
              className={`checkout-drawer__mode-btn ${orderMode === 'dine-in' ? 'is-active' : ''}`}
              onClick={() => {
                setOrderMode('dine-in');
                setErrorMsg('');
              }}
            >
              <QrCode className="checkout-drawer__mode-icon" />
              <span>{t.checkout.modeDineIn}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={orderMode === 'delivery'}
              className={`checkout-drawer__mode-btn ${orderMode === 'delivery' ? 'is-active' : ''}`}
              onClick={() => {
                setOrderMode('delivery');
                setErrorMsg('');
              }}
            >
              <Truck className="checkout-drawer__mode-icon" />
              <span>{t.checkout.modeDelivery}</span>
            </button>
          </div>
        </div>

        <AnimatePresence>
          {errorMsg ? (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="checkout-drawer__top-error"
              role="alert"
            >
              <AlertCircle className="checkout-drawer__error-icon" />
              <span className="checkout-drawer__error-text">{errorMsg}</span>
              <button
                type="button"
                className="checkout-drawer__error-close"
                onClick={() => setErrorMsg('')}
                aria-label={t.checkout.close}
              >
                <X className="checkout-drawer__error-close-icon" />
              </button>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <div ref={drawerBodyRef} className="checkout-drawer__body">
          {cartItems.length === 0 ? (
            <div className="checkout-empty">
              <div className="checkout-empty__icon-wrap" aria-hidden="true">
                <ShoppingBag className="checkout-empty__icon" />
              </div>
              <h3 className="checkout-empty__title">
                {t.checkout.emptyTitle}
              </h3>
              <p className="checkout-empty__body">{t.checkout.emptyBody}</p>
              <button
                type="button"
                className="checkout-empty__btn"
                onClick={() => {
                  setIsCheckoutOpen(false);
                  onNavigatePage('menu');
                }}
              >
                {t.checkout.browseMenu}
              </button>
            </div>
          ) : (
            <form
              id="zerin-checkout-form"
              className="checkout-drawer__content"
              onSubmit={handleSubmitOrder}
            >
              <ul className="checkout-list">
                {cartItems.map((item) => {
                  const dishName =
                    item.dish.name[lang] || item.dish.name['ku-sorani'];
                  const sizeLabel = getSizeLabel(item.sizeId);
                  const toppingNames = item.toppingIds
                    .map(getToppingLabel)
                    .filter(Boolean);

                  return (
                    <li key={item.cartItemId} className="checkout-item">
                      <img
                        src={item.dish.image}
                        alt={dishName}
                        width={70}
                        height={70}
                        loading="lazy"
                        decoding="async"
                        className="checkout-item__img"
                      />
                      <div className="checkout-item__info">
                        <div className="checkout-item__top">
                          <h4 className="checkout-item__title">{dishName}</h4>
                          <button
                            type="button"
                            className="checkout-item__remove"
                            onClick={() => removeItem(item.cartItemId)}
                            aria-label={t.checkout.removeItem}
                          >
                            <Trash2 className="checkout-item__remove-icon" />
                          </button>
                        </div>

                        <p className="checkout-item__meta">
                          {sizeLabel}
                          {toppingNames.length > 0
                            ? ` • ${toppingNames.join('، ')}`
                            : ''}
                        </p>

                        {item.note ? (
                          <p className="checkout-item__note">
                            {t.checkout.ticketNote}: {item.note}
                          </p>
                        ) : null}

                        <div className="checkout-item__bottom">
                          <span className="checkout-item__price">
                            {formatPrice(item.unitPrice * item.quantity)}
                          </span>
                          <div className="checkout-item__qty">
                            <button
                              type="button"
                              className="checkout-item__qty-btn"
                              onClick={() =>
                                updateQuantity(item.cartItemId, -1)
                              }
                              aria-label="-"
                            >
                              <Minus className="checkout-item__qty-icon" />
                            </button>
                            <span className="checkout-item__qty-val">
                              {toLocalizedDigits(item.quantity)}
                            </span>
                            <button
                              type="button"
                              className="checkout-item__qty-btn"
                              onClick={() => updateQuantity(item.cartItemId, 1)}
                              aria-label="+"
                            >
                              <Plus className="checkout-item__qty-icon" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {orderMode === 'dine-in' ? (
                <div className="checkout-panel">
                  <label
                    htmlFor="checkout-table-select"
                    className="checkout-panel__label"
                  >
                    <QrCode className="checkout-panel__label-icon" />
                    <span>{t.checkout.tableLabel}</span>
                  </label>
                  <select
                    id="checkout-table-select"
                    className="checkout-panel__select"
                    value={tableNumber}
                    onChange={(e) => setTableNumber(e.target.value)}
                  >
                    {TABLE_NUMBERS.map((num) => (
                      <option key={num} value={num}>
                        {t.checkout.tablePrefix} {toLocalizedDigits(num)}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="checkout-panel">
                  <div className="checkout-panel__field">
                    <label
                      htmlFor="checkout-name"
                      className="checkout-panel__label"
                    >
                      {t.checkout.nameLabel}
                    </label>
                    <input
                      id="checkout-name"
                      type="text"
                      className="checkout-panel__input"
                      value={customerName}
                      onChange={(e) => {
                        setCustomerName(e.target.value);
                        if (errorMsg) setErrorMsg('');
                      }}
                      placeholder={t.checkout.namePlaceholder}
                    />
                  </div>

                  <div className="checkout-panel__field">
                    <label
                      htmlFor="checkout-phone"
                      className="checkout-panel__label"
                    >
                      {t.checkout.phoneLabel}
                    </label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      className="checkout-panel__input"
                      value={customerPhone}
                      onChange={(e) => {
                        setCustomerPhone(e.target.value);
                        if (errorMsg) setErrorMsg('');
                      }}
                      placeholder={t.checkout.phonePlaceholder}
                    />
                  </div>

                  <div className="checkout-panel__field">
                    <label
                      htmlFor="checkout-neighborhood"
                      className="checkout-panel__label"
                    >
                      <MapPin className="checkout-panel__label-icon" />
                      <span>{t.checkout.neighborhoodLabel}</span>
                    </label>
                    <input
                      id="checkout-neighborhood"
                      type="text"
                      className="checkout-panel__input"
                      value={neighborhood}
                      onChange={(e) => {
                        setNeighborhood(e.target.value);
                        if (errorMsg) setErrorMsg('');
                      }}
                      placeholder={t.checkout.neighborhoodPlaceholder}
                    />
                    <div className="checkout-panel__area-chips">
                      {t.neighborhoods.map((area) => {
                        const isSelected = neighborhood.trim() === area;
                        return (
                          <button
                            key={area}
                            type="button"
                            className={`checkout-panel__area-chip ${isSelected ? 'is-selected' : ''}`}
                            onClick={() => {
                              setNeighborhood(area);
                              if (errorMsg) setErrorMsg('');
                            }}
                          >
                            {area}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="checkout-panel__field">
                    <label
                      htmlFor="checkout-address-details"
                      className="checkout-panel__label"
                    >
                      <span>{t.checkout.addressDetailsLabel}</span>
                    </label>
                    <textarea
                      id="checkout-address-details"
                      rows={2}
                      className="checkout-panel__textarea"
                      value={addressDetails}
                      onChange={(e) => setAddressDetails(e.target.value)}
                      placeholder={t.checkout.addressDetailsPlaceholder}
                    />
                  </div>

                  <div className="checkout-panel__field">
                    <span className="checkout-panel__label">
                      <CreditCard className="checkout-panel__label-icon" />
                      <span>{t.checkout.paymentLabel}</span>
                    </span>
                    <div
                      className="checkout-panel__payment-switch"
                      data-active-index={paymentIndex}
                      role="radiogroup"
                      aria-label={t.checkout.paymentLabel}
                    >
                      <span className="segmented-thumb" role="presentation" aria-hidden="true" />
                      {PAYMENT_KEYS.map((methodKey) => {
                        const isActive = paymentMethod === methodKey;
                        return (
                          <button
                            key={methodKey}
                            type="button"
                            role="radio"
                            aria-checked={isActive}
                            className={`checkout-panel__pay-btn ${isActive ? 'is-active' : ''}`}
                            onClick={() => setPaymentMethod(methodKey)}
                          >
                            {t.checkout.paymentMethods[methodKey]}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </form>
          )}
        </div>

        {cartItems.length > 0 ? (
          <footer className="checkout-drawer__footer">
            <div className="checkout-summary">
              <div className="checkout-summary__row">
                <span>{t.checkout.subtotal}</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="checkout-summary__row">
                <span>{t.checkout.deliveryFee}</span>
                <span>
                  {orderMode === 'delivery'
                    ? formatPrice(DELIVERY_FEE)
                    : t.checkout.freeDelivery}
                </span>
              </div>
              <div className="checkout-summary__row checkout-summary__row--total">
                <span>{t.checkout.total}</span>
                <strong>{formatPrice(grandTotal)}</strong>
              </div>
            </div>

            <button
              type="submit"
              form="zerin-checkout-form"
              className="checkout-drawer__submit"
            >
              {t.checkout.submitBtn}
            </button>
          </footer>
        ) : null}
      </motion.aside>
    </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
