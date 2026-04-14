import { Suspense, useEffect, ReactNode, useMemo } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import OnboardingShellAutoPadding from './components/OnboardingShellAutoPadding';
import { ChakraProvider } from '@chakra-ui/react';
import theme from './theme';
import MobileBottomNav from './components/MobileBottomNav';
import GlobalNDAGate from './components/GlobalNDAGate';
import { AuthSessionProvider, useAuthSession } from './auth/AuthSessionProvider';
import AuthRequiredRoute from './components/AuthRequiredRoute';
import ProtectedRoute from './components/ProtectedRoute';
import NDARequestModalComponent from './components/NDARequestModal';
import { APP_ROUTES } from './routes/config';

// Google Analytics configuration
const GA_TRACKING_ID = 'G-R58S9WWPM0';

// Google Analytics setup function
const initializeGoogleAnalytics = () => {
  if (typeof window !== 'undefined' && !window.gtag) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_TRACKING_ID}`;
    document.head.appendChild(script);

    script.onload = () => {
      window.dataLayer = window.dataLayer || [];
      function gtag(...args: any[]) {
        window.dataLayer.push(args);
      }
      window.gtag = gtag;
      gtag('js', new Date());
      gtag('config', GA_TRACKING_ID);
    };
  }
};

/**
 * Helper to match current location against route config
 */
const useCurrentRouteConfig = () => {
  const location = useLocation();
  return useMemo(() => {
    // Exact match first
    let matched = APP_ROUTES.find(r => r.path === location.pathname);
    if (matched) return matched;
    
    // Match dynamic or wildcard routes
    matched = APP_ROUTES.find(r => {
      if (r.path.endsWith('/*')) {
        const base = r.path.slice(0, -2);
        return location.pathname.startsWith(base);
      }
      if (r.path.includes('/:')) {
        const base = r.path.split('/:')[0];
        return location.pathname.startsWith(base);
      }
      return false;
    });
    
    return matched;
  }, [location.pathname]);
};

// Content wrapper component that applies conditional margin
const ContentWrapper = ({ children }: { children: ReactNode }) => {
  const config = useCurrentRouteConfig();
  const hasTopMargin = config?.hasTopMargin ?? false;

  return (
    <div className={hasTopMargin ? 'mt-20' : ''}>
      {children}
    </div>
  );
};

function App() {
  useEffect(() => {
    initializeGoogleAnalytics();
  }, []);

  const AppLayout = () => {
    const config = useCurrentRouteConfig();
    const { session } = useAuthSession();
    
    // Layout visibility defaults
    const showNavbar = config?.showNavbar ?? false;
    const showFooter = config?.showFooter ?? false;
    const showMobileNav = config?.showMobileNav ?? false;

    return (
      <div className="min-h-screen flex flex-col">
        {showNavbar && <Navbar />}
        <ContentWrapper>
          <Routes>
            {APP_ROUTES.map((route) => {
              let element = (
                <Suspense fallback={route.fallback || <div className="min-h-screen bg-transparent" />}>
                  <route.component />
                </Suspense>
              );

              // Special handling for components needing props
              if (route.path === '/nda-form') {
                 element = (
                   <Suspense fallback={<div className="min-h-screen" />}>
                     <NDARequestModalComponent
                        session={session}
                        onSubmit={(result: string) => {
                          console.log("NDA submission result:", result);
                          if (result === "Approved" || result === "Pending" || result === "Requested permission") {
                            window.location.href = "/";
                          }
                        }}
                      />
                   </Suspense>
                 );
              }

              // Wrap in protection if needed
              if (route.protected) {
                element = <ProtectedRoute>{element}</ProtectedRoute>;
              } else if (route.authRequired) {
                element = <AuthRequiredRoute>{element}</AuthRequiredRoute>;
              }

              return (
                <Route
                  key={route.path}
                  path={route.path}
                  element={element}
                />
              );
            })}
          </Routes>
        </ContentWrapper>
        {showFooter && <Footer />}
        {showMobileNav && <MobileBottomNav />}
      </div>
    );
  };

  return (
    <ChakraProvider theme={theme}>
      <AuthSessionProvider>
        <Router>
          <ScrollToTop />
          <OnboardingShellAutoPadding />
          <GlobalNDAGate>
            <AppLayout />
          </GlobalNDAGate>
        </Router>
      </AuthSessionProvider>
    </ChakraProvider>
  );
}

export default App;
