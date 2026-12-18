import { useCallback, useState } from 'react';
import { LanguageProvider } from './context/LanguageContext';
import { OrderProvider } from './context/OrderContext';
import HomeHeader from './components/HomeHeader';
import InnerHeader from './components/InnerHeader';
import HomePage from './components/HomePage';
import MenuPage from './components/MenuPage';
import ReservationPage from './components/ReservationPage';
import Footer from './components/Footer';
import DishDetailModal from './components/DishDetailModal';
import OrderCheckoutDrawer from './components/OrderCheckoutDrawer';
import OrderTrackerModal from './components/OrderTrackerModal';
import './App.scss';

export default function App() {
  const [activePage, setActivePage] = useState('home');
  const [activeHomeSection, setActiveHomeSection] = useState('home-hero');

  const handleNavigatePage = useCallback((page) => {
    setActivePage(page);
    if (page === 'home') {
      setActiveHomeSection('home-hero');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleScrollToSection = useCallback(
    (sectionId) => {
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
            <InnerHeader
              activePage={activePage}
              onNavigatePage={handleNavigatePage}
            />
          )}

          <main className="app-main">
            {activePage === 'home' ? (
              <HomePage
                activeSection={activeHomeSection}
                onActiveSectionChange={setActiveHomeSection}
                onNavigatePage={handleNavigatePage}
                onScrollToSection={handleScrollToSection}
              />
            ) : activePage === 'menu' ? (
              <MenuPage />
            ) : (
              <ReservationPage />
            )}
          </main>

          <Footer
            onNavigatePage={handleNavigatePage}
            onScrollToSection={handleScrollToSection}
          />
          <DishDetailModal />
          <OrderCheckoutDrawer onNavigatePage={handleNavigatePage} />
          <OrderTrackerModal onNavigatePage={handleNavigatePage} />
        </div>
      </OrderProvider>
    </LanguageProvider>
  );
}
