import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Clock, Flame, Minus, Plus, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useOrder } from '../context/OrderContext';
import { DISH_SIZES, DISH_TOPPINGS } from '../data/menuData';
import { MODAL_BACKDROP_MOTION, MODAL_SHEET_MOTION } from '../utils/motionConfig';
import './DishDetailModal.scss';

export default function DishDetailModal() {
  const { lang, t, formatPrice, toLocalizedDigits } = useLanguage();
  const { selectedDish, setSelectedDish, addToCart } = useOrder();

  const [sizeId, setSizeId] = useState('medium');
  const [selectedToppings, setSelectedToppings] = useState([]);
  const [note, setNote] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (selectedDish) {
      setSizeId('medium');
      setSelectedToppings([]);
      setNote('');
      setQuantity(1);
    }
  }, [selectedDish]);

  useEffect(() => {
    if (!selectedDish) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSelectedDish(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedDish, setSelectedDish]);

  const dishName = selectedDish
    ? selectedDish.name[lang] || selectedDish.name['ku-sorani']
    : '';
  const dishDesc = selectedDish
    ? selectedDish.description[lang] || selectedDish.description['ku-sorani']
    : '';
  const ingredients = selectedDish
    ? selectedDish.ingredients?.[lang] ||
      selectedDish.ingredients?.['ku-sorani'] ||
      []
    : [];

  const sizeObj = DISH_SIZES.find((s) => s.id === sizeId) || DISH_SIZES[0];
  const sizeIndex = Math.max(
    0,
    DISH_SIZES.findIndex((s) => s.id === sizeId)
  );

  const toppingsTotal = selectedToppings.reduce((sum, id) => {
    const found = DISH_TOPPINGS.find((item) => item.id === id);
    return sum + (found ? found.priceDelta : 0);
  }, 0);

  const unitTotal = selectedDish
    ? selectedDish.price + sizeObj.priceDelta + toppingsTotal
    : 0;
  const grandTotal = unitTotal * quantity;

  const toggleTopping = (id) => {
    setSelectedToppings((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAdd = () => {
    if (!selectedDish) return;
    addToCart(selectedDish, {
      sizeId,
      toppingIds: selectedToppings,
      note,
      quantity,
    });
    setSelectedDish(null);
  };

  return (
    <AnimatePresence>
      {selectedDish ? (
        <motion.div
          {...MODAL_BACKDROP_MOTION}
          className="dish-detail-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="dish-detail-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedDish(null);
          }}
        >
          <motion.div {...MODAL_SHEET_MOTION} className="dish-detail-sheet">
        <button
          type="button"
          className="dish-detail-sheet__close"
          onClick={() => setSelectedDish(null)}
          aria-label={t.dishDetail.close}
        >
          <X className="dish-detail-sheet__close-icon" />
        </button>

        <div className="dish-detail-sheet__media">
          <img
            src={selectedDish.image}
            alt={dishName}
            width={640}
            height={400}
            loading="lazy"
            decoding="async"
            className="dish-detail-sheet__img"
          />
          <div className="dish-detail-sheet__metrics">
            <span className="dish-detail-sheet__metric">
              <Clock className="dish-detail-sheet__metric-icon" />
              <span>
                {toLocalizedDigits(selectedDish.prepTime)}{' '}
                {t.menu.prepMinutes}
              </span>
            </span>
            <span className="dish-detail-sheet__metric">
              <Flame className="dish-detail-sheet__metric-icon" />
              <span>
                {toLocalizedDigits(selectedDish.calories)}{' '}
                {t.menu.caloriesUnit}
              </span>
            </span>
          </div>
        </div>

        <div className="dish-detail-sheet__content">
          <div className="dish-detail-sheet__header">
            <h2 id="dish-detail-title" className="dish-detail-sheet__title">
              {dishName}
            </h2>
            <p className="dish-detail-sheet__desc">{dishDesc}</p>
          </div>

          {ingredients.length > 0 ? (
            <div className="dish-detail-sheet__block">
              <span className="dish-detail-sheet__label">
                {t.dishDetail.ingredientsTitle}
              </span>
              <div className="dish-detail-sheet__ingredients">
                {ingredients.map((item) => (
                  <span key={item} className="dish-detail-sheet__ing-chip">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          <div className="dish-detail-sheet__block">
            <span className="dish-detail-sheet__label">
              {t.dishDetail.sizeTitle}
            </span>
            <div
              className="dish-detail-sheet__size-switch"
              data-active-index={sizeIndex}
              role="radiogroup"
              aria-label={t.dishDetail.sizeTitle}
            >
              <span className="segmented-thumb" role="presentation" aria-hidden="true" />
              {DISH_SIZES.map((size) => {
                const isActive = size.id === sizeId;
                const label = size.label[lang] || size.label['ku-sorani'];
                return (
                  <button
                    key={size.id}
                    type="button"
                    role="radio"
                    aria-checked={isActive}
                    className={`dish-detail-sheet__size-btn ${isActive ? 'is-active' : ''}`}
                    onClick={() => setSizeId(size.id)}
                  >
                    <span>{label}</span>
                    {size.priceDelta > 0 ? (
                      <span className="dish-detail-sheet__delta">
                        +{formatPrice(size.priceDelta)}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="dish-detail-sheet__block">
            <span className="dish-detail-sheet__label">
              {t.dishDetail.toppingsTitle}
            </span>
            <div className="dish-detail-sheet__toppings">
              {DISH_TOPPINGS.map((topping) => {
                const isChecked = selectedToppings.includes(topping.id);
                const label =
                  topping.label[lang] || topping.label['ku-sorani'];

                return (
                  <button
                    key={topping.id}
                    type="button"
                    aria-pressed={isChecked}
                    className={`dish-detail-sheet__topping-btn ${isChecked ? 'is-checked' : ''}`}
                    onClick={() => toggleTopping(topping.id)}
                  >
                    <span
                      className="dish-detail-sheet__topping-check"
                      aria-hidden="true"
                    >
                      {isChecked ? (
                        <Check className="dish-detail-sheet__check-icon" />
                      ) : null}
                    </span>
                    <span className="dish-detail-sheet__topping-name">
                      {label}
                    </span>
                    <span className="dish-detail-sheet__topping-price">
                      +{formatPrice(topping.priceDelta)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="dish-detail-sheet__block">
            <label
              htmlFor="dish-detail-note"
              className="dish-detail-sheet__label"
            >
              {t.dishDetail.noteTitle}
            </label>
            <textarea
              id="dish-detail-note"
              rows={2}
              className="dish-detail-sheet__note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t.dishDetail.notePlaceholder}
            />
          </div>

          <div className="dish-detail-sheet__footer">
            <div
              className="dish-detail-sheet__qty"
              role="group"
              aria-label={t.dishDetail.quantity}
            >
              <button
                type="button"
                className="dish-detail-sheet__qty-btn"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="-"
              >
                <Minus className="dish-detail-sheet__qty-icon" />
              </button>
              <span className="dish-detail-sheet__qty-val">
                {toLocalizedDigits(quantity)}
              </span>
              <button
                type="button"
                className="dish-detail-sheet__qty-btn"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="+"
              >
                <Plus className="dish-detail-sheet__qty-icon" />
              </button>
            </div>

            <button
              type="button"
              className="dish-detail-sheet__submit"
              onClick={handleAdd}
            >
              <span>{t.dishDetail.addToOrder}</span>
              <span className="dish-detail-sheet__submit-price">
                {formatPrice(grandTotal)}
              </span>
            </button>
          </div>
          </div>
        </motion.div>
      </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
