import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpDown,
  CakeSlice,
  Check,
  ChevronDown,
  Clock,
  Coffee,
  Flame,
  Plus,
  Search,
  Sparkles,
  Sunrise,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useOrder } from '../context/OrderContext';
import { MENU_ITEMS, MENU_SECTIONS } from '../data/menuData';
import {
  APPLE_EASE,
  HERO_REVEAL,
  POPOVER_MOTION,
  SECTION_REVEAL,
} from '../utils/motionConfig';
import './MenuPage.scss';

const SECTION_ICONS = {
  Sunrise,
  UtensilsCrossed,
  Flame,
  Coffee,
  CakeSlice,
};

const SORT_OPTIONS = [
  { id: 'popular', key: 'popular' },
  { id: 'price-asc', key: 'priceAsc' },
  { id: 'price-desc', key: 'priceDesc' },
];

export default function MenuPage() {
  const { lang, t, formatPrice, toLocalizedDigits } = useLanguage();
  const { setSelectedDish } = useOrder();

  const [activeChapter, setActiveChapter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('popular');
  const [isSortOpen, setIsSortOpen] = useState(false);

  const menuPageRef = useRef(null);
  const chapterBarRef = useRef(null);
  const tabsContainerRef = useRef(null);
  const tabButtonRefs = useRef({});
  const chapterRefs = useRef({});
  const sortRef = useRef(null);
  const spyLockedUntilRef = useRef(0);

  const chapterTabs = useMemo(
    () => [
      { id: 'all', label: t.menu.allTab },
      ...MENU_SECTIONS.map((sec) => ({
        id: sec.id,
        label: sec.tabLabel[lang] || sec.tabLabel['ku-sorani'],
      })),
    ],
    [lang, t.menu.allTab]
  );

  const activeChapterIndex = Math.max(
    0,
    chapterTabs.findIndex((tab) => tab.id === activeChapter)
  );

  const activeSortOption =
    SORT_OPTIONS.find((opt) => opt.id === sortBy) || SORT_OPTIONS[0];

  useEffect(() => {
    if (!isSortOpen) return undefined;

    const handlePointerDown = (event) => {
      if (sortRef.current && !sortRef.current.contains(event.target)) {
        setIsSortOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsSortOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isSortOpen]);

  const filteredAndSortedItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = MENU_ITEMS.filter((item) => {
      if (!q) return true;

      const ingredientsList =
        item.ingredients?.[lang] || item.ingredients?.['ku-sorani'] || [];

      const allText = [
        ...Object.values(item.name),
        ...Object.values(item.description),
        ...ingredientsList,
      ]
        .join(' ')
        .toLowerCase();

      return allText.includes(q);
    });

    const sorted = [...filtered];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else {
      sorted.sort((a, b) => b.popularity - a.popularity);
    }
    return sorted;
  }, [lang, searchQuery, sortBy]);

  const chaptersToRender = useMemo(() => {
    return MENU_SECTIONS.map((section) => ({
      ...section,
      items: filteredAndSortedItems.filter(
        (item) => item.section === section.id
      ),
    })).filter((section) => section.items.length > 0);
  }, [filteredAndSortedItems]);

  useEffect(() => {
    let rafId = null;

    const syncChapterOnScroll = () => {
      rafId = null;
      if (Date.now() < spyLockedUntilRef.current) return;
      if (searchQuery.trim()) return;

      const barRect = chapterBarRef.current?.getBoundingClientRect();
      const triggerY = (barRect ? barRect.bottom : 145) + 28;

      let current = 'all';
      for (const sec of MENU_SECTIONS) {
        const el = chapterRefs.current[sec.id];
        if (!el) continue;
        if (el.getBoundingClientRect().top <= triggerY) {
          current = sec.id;
        }
      }

      setActiveChapter((prev) => (prev === current ? prev : current));
    };

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(syncChapterOnScroll);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    syncChapterOnScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [searchQuery, chaptersToRender.length]);

  useEffect(() => {
    const container = tabsContainerRef.current;
    const activeBtn = tabButtonRefs.current[activeChapter];
    if (!container || !activeBtn) return;

    if (container.scrollWidth <= container.clientWidth + 2) return;

    const containerRect = container.getBoundingClientRect();
    const btnRect = activeBtn.getBoundingClientRect();
    const delta =
      btnRect.left -
      containerRect.left -
      (containerRect.width / 2 - btnRect.width / 2);

    container.scrollTo({
      left: container.scrollLeft + delta,
      behavior: 'smooth',
    });
  }, [activeChapter, lang]);

  const handleTabClick = (tabId) => {
    setActiveChapter(tabId);
    spyLockedUntilRef.current = Date.now() + 750;

    if (tabId === 'all') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const targetEl = chapterRefs.current[tabId];
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleReset = () => {
    setActiveChapter('all');
    setSearchQuery('');
    setSortBy('popular');
  };

  return (
    <section ref={menuPageRef} className="menu-page">
      <motion.div className="menu-page__intro" {...HERO_REVEAL}>
        <span className="menu-page__eyebrow">
          <Sparkles className="menu-page__eyebrow-icon" />
          <span>{t.menu.eyebrow}</span>
        </span>
        <h1 className="menu-page__title">{t.menu.title}</h1>
        <p className="menu-page__subtitle">{t.menu.subtitle}</p>
      </motion.div>

      <div ref={chapterBarRef} className="menu-chapter-bar">
        <div
          ref={tabsContainerRef}
          className="menu-chapter-bar__tabs"
          role="tablist"
          aria-label={t.menu.title}
          data-active-index={activeChapterIndex}
        >
                          <span className="segmented-thumb" role="presentation" aria-hidden="true" />
          {chapterTabs.map((tab) => {
            const isActive = tab.id === activeChapter;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabButtonRefs.current[tab.id] = el;
                }}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`menu-chapter-bar__tab ${isActive ? 'is-active' : ''}`}
                onClick={() => handleTabClick(tab.id)}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="menu-chapter-bar__controls">
          <div className="menu-chapter-bar__search">
            <Search
              className="menu-chapter-bar__search-icon"
              aria-hidden="true"
            />
            <input
              type="search"
              className="menu-chapter-bar__search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.menu.searchPlaceholder}
              aria-label={t.menu.searchPlaceholder}
            />
            {searchQuery ? (
              <button
                type="button"
                className="menu-chapter-bar__clear-btn"
                onClick={() => setSearchQuery('')}
                aria-label={t.menu.clearSearch}
              >
                <X className="menu-chapter-bar__clear-icon" />
              </button>
            ) : null}
          </div>

          <div className="menu-chapter-bar__sort-wrap" ref={sortRef}>
            <button
              type="button"
              className={`menu-chapter-bar__sort-trigger ${isSortOpen ? 'is-open' : ''}`}
              onClick={() => setIsSortOpen((prev) => !prev)}
              aria-haspopup="listbox"
              aria-expanded={isSortOpen}
              aria-label={t.menu.sortLabel}
            >
              <ArrowUpDown
                className="menu-chapter-bar__sort-icon"
                aria-hidden="true"
              />
              <span className="menu-chapter-bar__sort-value">
                {t.menu.sortOptions[activeSortOption.key]}
              </span>
              <ChevronDown
                className="menu-chapter-bar__sort-chevron"
                data-open={isSortOpen ? 'true' : 'false'}
                aria-hidden="true"
              />
            </button>

            <AnimatePresence>
              {isSortOpen ? (
                <motion.div
                  {...POPOVER_MOTION}
                  className="menu-chapter-bar__sort-menu"
                  role="listbox"
                  aria-label={t.menu.sortLabel}
                >
                  {SORT_OPTIONS.map((opt) => {
                    const isActive = opt.id === sortBy;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="option"
                        aria-selected={isActive}
                        className={`menu-chapter-bar__sort-option ${isActive ? 'is-active' : ''}`}
                        onClick={() => {
                          setSortBy(opt.id);
                          setIsSortOpen(false);
                        }}
                      >
                        <span>{t.menu.sortOptions[opt.key]}</span>
                        {isActive ? (
                          <Check
                            className="menu-chapter-bar__sort-check"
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

      {chaptersToRender.length === 0 ? (
        <div className="menu-empty">
          <h2 className="menu-empty__title">{t.menu.emptyTitle}</h2>
          <p className="menu-empty__hint">{t.menu.emptyHint}</p>
          <button
            type="button"
            className="menu-empty__btn"
            onClick={handleReset}
          >
            {t.menu.resetFilters}
          </button>
        </div>
      ) : (
        <div className="menu-chapters">
          {chaptersToRender.map((chapter) => {
            const IconComp = SECTION_ICONS[chapter.icon] || UtensilsCrossed;
            const chapterTitle =
              chapter.title[lang] || chapter.title['ku-sorani'];
            const chapterSubtitle =
              chapter.subtitle[lang] || chapter.subtitle['ku-sorani'];
            const specialNote =
              chapter.specialNote?.[lang] ||
              chapter.specialNote?.['ku-sorani'];

            return (
              <motion.section
                key={chapter.id}
                ref={(el) => {
                  chapterRefs.current[chapter.id] = el;
                }}
                {...SECTION_REVEAL}
                className={`menu-chapter menu-chapter--${chapter.theme || chapter.id}`}
              >
                <header className="menu-chapter__header">
                  <div className="menu-chapter__identity">
                    <span
                      className="menu-chapter__icon-wrap"
                      aria-hidden="true"
                    >
                      <IconComp className="menu-chapter__icon" />
                    </span>
                    <div>
                      <h2 className="menu-chapter__title">{chapterTitle}</h2>
                      <p className="menu-chapter__subtitle">{chapterSubtitle}</p>
                    </div>
                  </div>

                  <div className="menu-chapter__meta">
                    {specialNote ? (
                      <span className="menu-chapter__note">
                        <Sparkles className="menu-chapter__note-icon" />
                        <span>{specialNote}</span>
                      </span>
                    ) : null}
                    <span className="menu-chapter__count">
                      {toLocalizedDigits(chapter.items.length)}{' '}
                      {t.menu.dishCountSuffix}
                    </span>
                  </div>
                </header>

                <div className="menu-rows">
                  {chapter.items.map((dish, dishIdx) => {
                    const dishName = dish.name[lang] || dish.name['ku-sorani'];
                    const dishDesc =
                      dish.description[lang] || dish.description['ku-sorani'];
                    const dishBadge =
                      dish.badge?.[lang] || dish.badge?.['ku-sorani'];

                    return (
                      <motion.article
                        key={dish.id}
                        className="menu-row"
                        initial={{ opacity: 0, y: 28 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.1 }}
                        transition={{
                          duration: 0.48,
                          delay: dishIdx * 0.05,
                          ease: APPLE_EASE,
                        }}
                        whileHover={{ y: -3 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={() => setSelectedDish(dish)}
                      >
                        <img
                          src={dish.image}
                          alt={dishName}
                          width={88}
                          height={88}
                          className="menu-row__thumb"
                          loading="lazy"
                          decoding="async"
                        />

                        <div className="menu-row__main">
                          <div className="menu-row__title-line">
                            <h3 className="menu-row__title">{dishName}</h3>
                            {dishBadge ? (
                              <span className="menu-row__badge">
                                {dishBadge}
                              </span>
                            ) : null}
                          </div>

                          <p className="menu-row__desc">{dishDesc}</p>

                          <div className="menu-row__specs">
                            <span className="menu-row__spec">
                              <Clock className="menu-row__spec-icon" />
                              <span>
                                {toLocalizedDigits(dish.prepTime)}{' '}
                                {t.menu.prepMinutes}
                              </span>
                            </span>
                            <span className="menu-row__spec">
                              {toLocalizedDigits(dish.calories)}{' '}
                              {t.menu.caloriesUnit}
                            </span>
                          </div>
                        </div>

                        <div className="menu-row__action">
                          <span className="menu-row__price">
                            {formatPrice(dish.price)}
                          </span>
                          <button
                            type="button"
                            className="menu-row__btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedDish(dish);
                            }}
                          >
                            <Plus className="menu-row__btn-icon" />
                            <span>{t.menu.selectBtn}</span>
                          </button>
                        </div>
                      </motion.article>
                    );
                  })}
                </div>
              </motion.section>
            );
          })}
        </div>
      )}
    </section>
  );
}
