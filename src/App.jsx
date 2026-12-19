import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { LanguageProvider } from './context/LanguageContext';
import { OrderProvider, useOrder } from './context/OrderContext';
import HomeHeader from './components/HomeHeader';
import HomePage from './components/HomePage';
import Footer from './components/Footer';
import './App.scss';

const InnerHeader = lazy(() => import('./components/InnerHeader'));
const MenuPage = lazy(() => import('./components/MenuPage'));
const ReservationPage = lazy(() => import('./components/ReservationPage'));
const DishDetailModal = lazy(() => import('./components/DishDetailModal'));
const OrderCheckoutDrawer = lazy(
  () => import('./components/OrderCheckoutDrawer')
);
const OrderTrackerModal = lazy(() => import('./components/OrderTrackerModal'));

function AppOverlays({ onNavigatePage }) {
  const { selectedDish, isCheckoutOpen, isTrackerOpen } = useOrder();

  const [hasLoadedDishModal, setHasLoadedDishModal] = useState(false);
  const [hasLoadedCheckout, setHasLoadedCheckout] = useState(false);
  const [hasLoadedTracker, setHasLoadedTracker] = useState(false);

  useEffect(() => {
    if (selectedDish) setHasLoadedDishModal(true);
  }, [selectedDish]);

  useEffect(() => {
    if (isCheckoutOpen) setHasLoadedCheckout(true);
  }, [isCheckoutOpen]);

  useEffect(() => {
    if (isTrackerOpen) setHasLoadedTracker(true);
  }, [isTrackerOpen]);

  return (
    <>
      {hasLoadedDishModal ? (
        <Suspense fallback={null}>
          <DishDetailModal />
        </Suspense>
      ) : null}
      {hasLoadedCheckout ? (
        <Suspense fallback={null}>
          <OrderCheckoutDrawer onNavigatePage={onNavigatePage} />
        </Suspense>
      ) : null}
      {hasLoadedTracker ? (
        <Suspense fallback={null}>
          <OrderTrackerModal onNavigatePage={onNavigatePage} />
        </Suspense>
      ) : null}
    </>
  );
}

export default function App() {
  const [activePage, setActivePage] = useState('home');
  const [activeHomeSection, setActiveHomeSection] = useState('home-hero');
  const [forceLoadMap, setForceLoadMap] = useState(false);

  const handleNavigatePage = useCallback((page) => {
    setActivePage(page);
    if (page === 'home') {
      setActiveHomeSection('home-hero');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleScrollToSection = useCallback(
    (sectionId) => {
      if (sectionId === 'home-location') {
        setForceLoadMap(true);
      }

      if (activePage !== 'home') {
        setActivePage('home');
        window.requestAnimationFrame(() => {
          document
            .getElementById(sectionId)
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        return;
      }

      document
        .getElementById(sectionId)
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    [activePage]
  );

  return (
    <LanguageProvider>
      <OrderProvider>
        <div className="app-shell">
          {activePage === 'home' ? (
            <HomeHeader
              activeSection={activeHomeSection}
              onNavigatePage={handleNavigatePage}
              onScrollToSection={handleScrollToSection}
            />
          ) : (
            <Suspense fallback={<div className="app-header-fallback" />}>
              <InnerHeader
                activePage={activePage}
                onNavigatePage={handleNavigatePage}
              />
            </Suspense>
          )}

          <main className="app-main">
            {activePage === 'home' ? (
              <HomePage
                activeSection={activeHomeSection}
                onActiveSectionChange={setActiveHomeSection}
                onNavigatePage={handleNavigatePage}
                onScrollToSection={handleScrollToSection}
                forceLoadMap={forceLoadMap}
              />
            ) : (
              <Suspense fallback={<div className="app-route-fallback" />}>
                {activePage === 'menu' ? <MenuPage /> : <ReservationPage />}
              </Suspense>
            )}
          </main>

          <Footer
            onNavigatePage={handleNavigatePage}
            onScrollToSection={handleScrollToSection}
          />
          <AppOverlays onNavigatePage={handleNavigatePage} />
        </div>
      </OrderProvider>
    </LanguageProvider>
  );
}
