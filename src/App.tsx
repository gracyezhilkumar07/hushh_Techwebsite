import React, { ReactNode } from 'react';
import { BrowserRouter as Router, useLocation, useRoutes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import GoogleAnalyticsRouteTracker from './components/GoogleAnalyticsRouteTracker';
import ScrollToTop from './components/ScrollToTop';
import OnboardingShellAutoPadding from './components/OnboardingShellAutoPadding';
import { ChakraProvider } from '@chakra-ui/react';
import theme from './theme';
import MobileBottomNav from './components/MobileBottomNav';
import GlobalNDAGate from './components/GlobalNDAGate';
import { AuthSessionProvider } from './auth/AuthSessionProvider';
import routes from './routes';

const getRouteUiState = (pathname: string) => {
  const normalizedPath = pathname.toLowerCase();
  const hideLegacyLayout =
    normalizedPath === '/' ||
    normalizedPath.startsWith('/auth/callback') ||
    normalizedPath === '/user-registration' ||
    normalizedPath.startsWith('/onboarding') ||
    normalizedPath.startsWith('/kyc-flow') ||
    normalizedPath.startsWith('/kyc-demo') ||
    normalizedPath.startsWith('/a2a-playground') ||
    normalizedPath === '/investor-guide' ||
    normalizedPath.startsWith('/hushh-ai') ||
    normalizedPath.startsWith('/kai') ||
    normalizedPath.startsWith('/studio') ||
    normalizedPath.startsWith('/hushh-user-profile') ||
    normalizedPath.startsWith('/sign-nda') ||
    normalizedPath.startsWith('/document-viewer') ||
    normalizedPath.startsWith('/investor-profile') ||
    normalizedPath.startsWith('/investor/') ||
    normalizedPath === '/discover-fund-a' ||
    normalizedPath.startsWith('/community') ||
    normalizedPath === '/delete-account' ||
    normalizedPath === '/login' ||
    normalizedPath === '/signup' ||
    normalizedPath === '/profile' ||
    normalizedPath === '/hushh-hackathon' ||
    normalizedPath === '/metrics' ||
    normalizedPath === '/metric' ||
    normalizedPath === '/solutions';

  return {
    hideLegacyLayout,
  };
};

// Content wrapper component that applies conditional margin
const ContentWrapper = ({ children }: { children: ReactNode }) => {
  const location = useLocation();
  const { hideLegacyLayout } = getRouteUiState(location.pathname);
  return (
    <div className={hideLegacyLayout ? '' : 'mt-20'}>
      {children}
    </div>
  );
};

// Layout visibility hook - determines which components to show based on route
const useLayoutVisibility = () => {
  const location = useLocation();
  const { hideLegacyLayout } = getRouteUiState(location.pathname);
  return {
    showNavbar: !hideLegacyLayout,
    showFooter: !hideLegacyLayout,
    showMobileNav: !hideLegacyLayout,
  };
};

const AppRoutes = () => {
  return useRoutes(routes);
};

function App() {
  // Inner layout component that uses hooks for conditional rendering
  const AppLayout = () => {
    const { showNavbar, showFooter, showMobileNav } = useLayoutVisibility();
    
    return (
      <div className="min-h-screen flex flex-col">
        {showNavbar && <Navbar />}
        <ContentWrapper>
          <AppRoutes />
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
          <GoogleAnalyticsRouteTracker />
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
