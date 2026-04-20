import React, { Suspense, useMemo } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useEffect, ReactNode } from 'react';
import { ChakraProvider } from '@chakra-ui/react';
import theme from './theme';
import { AuthSessionProvider, useAuthSession } from './auth/AuthSessionProvider';

// ─── Eagerly loaded (always needed) ─────────────────────────────────────────
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import OnboardingShellAutoPadding from './components/OnboardingShellAutoPadding';
import MobileBottomNav from './components/MobileBottomNav';
import GlobalNDAGate from './components/GlobalNDAGate';
import ProtectedRoute from './components/ProtectedRoute';
import AuthRequiredRoute from './components/AuthRequiredRoute';

// ─── Lazy-loaded pages (code splitting — only loaded when visited) ──────────
const HomePage = React.lazy(() => import('./pages/home/ui'));
const Leadership = React.lazy(() => import('./components/Leadership'));
const Philosophy = React.lazy(() => import('./components/Philosophy'));
const LoginPage = React.lazy(() => import('./pages/login/ui'));
const Contact = React.lazy(() => import('./pages/Contact'));
const Consumers = React.lazy(() => import('./pages/services/consumers'));
const Business = React.lazy(() => import('./pages/services/business'));
const SignupPage = React.lazy(() => import('./pages/signup/ui'));
const Faq = React.lazy(() => import('./pages/faq'));
const Career = React.lazy(() => import('./pages/career'));
const CommunityPage = React.lazy(() => import('./pages/community/ui'));
const CommunityPostPage = React.lazy(() => import('./pages/community/post-ui'));
const ReportDetailPage = React.lazy(() => import('./pages/reports/reportDetail'));
const BenefitsPage = React.lazy(() => import('./pages/benefits'));
const PrivacyPolicy = React.lazy(() => import('./pages/privacy-policy'));
const CareersPrivacyPolicy = React.lazy(() => import('./pages/career-privacy-policy'));
const CaliforniaPrivacyPolicy = React.lazy(() => import('./pages/california-privacy-policy'));
const EUUKPrivacyPolicy = React.lazy(() => import('./pages/eu-uk-privacy-policy'));
const DeleteAccountPage = React.lazy(() => import('./pages/delete-account'));
const Profile = React.lazy(() => import('./pages/profile'));
const AuthCallback = React.lazy(() => import('./pages/AuthCallback'));
const KYCVerificationPage = React.lazy(() => import('./pages/kyc-verification/page'));
const NDARequestModalComponent = React.lazy(() => import('./components/NDARequestModal'));
const UserProfilePage = React.lazy(() => import('./pages/user-profile/page'));
const InvestorProfilePage = React.lazy(() => import('./pages/investor-profile'));
const KYCFormPage = React.lazy(() => import('./pages/kyc-form/page'));
const DiscoverFundA = React.lazy(() => import('./pages/discover-fund-a'));
const SellTheWallPage = React.lazy(() => import('./pages/sell-the-wall'));
const AIPoweredBerkshirePage = React.lazy(() => import('./pages/ai-powered-berkshire'));
const UserRegistration = React.lazy(() => import('./pages/UserRegistration'));
const YourProfilePage = React.lazy(() => import('./pages/your-profile'));
const HushhUserProfilePage = React.lazy(() => import('./pages/hushh-user-profile'));
const ViewPreferencesPage = React.lazy(() => import('./pages/hushh-user-profile/view'));
const PrivacyControlsPage = React.lazy(() => import('./pages/hushh-user-profile/privacy'));
const PublicHushhProfilePage = React.lazy(() => import('./pages/hushhid'));
const PublicInvestorProfilePage = React.lazy(() => import('./pages/investor/PublicInvestorProfile'));
const HushhIDHeroDemo = React.lazy(() => import('./pages/hushhid-hero-demo'));
const FinancialLinkPage = React.lazy(() => import('./pages/onboarding/financial-link/ui'));
const OnboardingStep1 = React.lazy(() => import('./pages/onboarding/step-1/ui'));
const OnboardingStep2 = React.lazy(() => import('./pages/onboarding/step-2/ui'));
const OnboardingStep3 = React.lazy(() => import('./pages/onboarding/step-3/ui'));
const OnboardingStep4 = React.lazy(() => import('./pages/onboarding/step-4/ui'));
const OnboardingStep5 = React.lazy(() => import('./pages/onboarding/step-5/ui'));
const OnboardingStep6 = React.lazy(() => import('./pages/onboarding/step-6/ui'));
const OnboardingStep7 = React.lazy(() => import('./pages/onboarding/step-7/ui'));
const OnboardingReviewStep = React.lazy(() => import('./pages/onboarding/step-8/ui'));
const OnboardingBankDetailsStep = React.lazy(() => import('./pages/onboarding/step-9/ui'));
const VerifyIdentityPage = React.lazy(() => import('./pages/onboarding/verify-identity/ui'));
const VerifyCompletePage = React.lazy(() => import('./pages/onboarding/verify-complete/ui'));
const MeetCeoPage = React.lazy(() => import('./pages/onboarding/meet-ceo/ui'));
const InvestorGuidePage = React.lazy(() => import('./pages/onboarding/InvestorGuide'));
const KYCDemoPage = React.lazy(() => import('./pages/kyc-demo'));
const KycFlowPage = React.lazy(() => import('./pages/kyc-flow'));
const A2APlaygroundPage = React.lazy(() => import('./pages/a2a-playground'));
const ReceiptGeneratorPage = React.lazy(() => import('./pages/receipt-generator'));
const DeveloperDocsPage = React.lazy(() => import('./pages/developer-docs'));
const HushhAIPage = React.lazy(() => import('./hushh-ai/pages'));
const HushhAILoginPage = React.lazy(() => import('./hushh-ai/presentation/pages').then(m => ({ default: m.LoginPage })));
const HushhAISignupPage = React.lazy(() => import('./hushh-ai/presentation/pages').then(m => ({ default: m.SignupPage })));
const KaiApp = React.lazy(() => import('./kai/pages'));
const HushhStudioApp = React.lazy(() => import('./hushh-studio/pages'));
const SignNDAPage = React.lazy(() => import('./pages/sign-nda'));
const DocumentViewerPage = React.lazy(() => import('./pages/document-viewer'));
const NDAAdminPage = React.lazy(() => import('./pages/nda-admin'));
const KaiIndiaApp = React.lazy(() => import('./kai-india/pages'));

// Google Analytics configuration
const GA_TRACKING_ID = 'G-R58S9WWPM0';

// Shared loading fallback for Suspense boundaries
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="text-center">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-cyan-400 mx-auto"></div>
      <p className="mt-3 text-sm text-gray-500">Loading…</p>
    </div>
  </div>
);

// Simple 404 page
const NotFoundPage = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50">
    <div className="text-center px-6">
      <h1 className="text-6xl font-bold text-gray-300 mb-4">404</h1>
      <h2 className="text-xl font-semibold text-gray-700 mb-2">Page Not Found</h2>
      <p className="text-gray-500 mb-6">The page you're looking for doesn't exist or has been moved.</p>
      <a
        href="/"
        className="inline-block px-6 py-3 bg-cyan-500 text-white rounded-full font-medium hover:bg-cyan-600 transition-colors"
      >
        Go Home
      </a>
    </div>
  </div>
);

// ─── Paths that should NOT have the top margin (full-bleed layouts) ──────────
const NO_MARGIN_PATHS = new Set([
  '/', '/signup', '/login', '/signUp', '/solutions', '/user-registration',
  '/investor-guide', '/discover-fund-a', '/delete-account', '/profile',
]);
const NO_MARGIN_PREFIXES = [
  '/auth/callback', '/onboarding', '/kyc-flow', '/kyc-demo', '/a2a-playground',
  '/hushh-ai', '/kai', '/studio', '/hushh-user-profile', '/sign-nda',
  '/document-viewer', '/investor-profile', '/investor/', '/community',
];

const shouldSkipMargin = (pathname: string): boolean => {
  const lower = pathname.toLowerCase();
  if (NO_MARGIN_PATHS.has(lower) || NO_MARGIN_PATHS.has(pathname)) return true;
  return NO_MARGIN_PREFIXES.some((prefix) => lower.startsWith(prefix));
};

// Content wrapper component that applies conditional margin (memoized)
const ContentWrapper = ({ children }: { children: ReactNode }) => {
  const location = useLocation();
  const skipMargin = useMemo(() => shouldSkipMargin(location.pathname), [location.pathname]);

  return (
    <div className={skipMargin ? '' : 'mt-20'}>
      {children}
    </div>
  );
};

// ─── Paths where old Navbar/Footer/MobileNav are hidden ─────────────────────
const HIDE_CHROME_PATHS = new Set([
  '/', '/profile', '/discover-fund-a', '/delete-account', '/login', '/signup',
]);
const HIDE_CHROME_PREFIXES = [
  '/hushh-ai', '/kai', '/studio', '/onboarding', '/community', '/sign-nda',
  '/document-viewer', '/hushh-user-profile', '/kyc-flow', '/kyc-demo',
  '/a2a-playground', '/investor/',
];

// Layout visibility hook - determines which components to show based on route (memoized)
const useLayoutVisibility = () => {
  const location = useLocation();
  return useMemo(() => {
    const lower = location.pathname.toLowerCase();
    const hideOld =
      HIDE_CHROME_PATHS.has(lower) ||
      HIDE_CHROME_PATHS.has(location.pathname) ||
      HIDE_CHROME_PREFIXES.some((p) => lower.startsWith(p));
    return {
      showNavbar: !hideOld,
      showFooter: !hideOld,
      showMobileNav: !hideOld,
    };
  }, [location.pathname]);
};

// Google Analytics setup function
const initializeGoogleAnalytics = () => {
  // Check if gtag is already loaded
  if (typeof window !== 'undefined' && !window.gtag) {
    // Create script element for gtag
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_TRACKING_ID}`;
    document.head.appendChild(script);

    // Initialize gtag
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

function App() {
  // Initialize Google Analytics
  useEffect(() => {
    initializeGoogleAnalytics();
  }, []);

  // Inner layout component that uses hooks for conditional rendering
  const AppLayout = () => {
    const { showNavbar, showFooter, showMobileNav } = useLayoutVisibility();
    const { session } = useAuthSession();
    
    return (
      <div className="min-h-screen flex flex-col">
        {showNavbar && <Navbar />}
        <ContentWrapper>
          <Routes>
            <Route path="/" element={<Suspense fallback={<PageLoader />}><HomePage /></Suspense>} />
            <Route path="/about/leadership" element={<Suspense fallback={<PageLoader />}><Leadership /></Suspense>} />
            <Route path="/about/philosophy" element={<Suspense fallback={<PageLoader />}><Philosophy /></Suspense>} />
            {/* BUG-2 FIX: Normalized route casing (was /Login) */}
            <Route path="/login" element={<Suspense fallback={<PageLoader />}><LoginPage /></Suspense>} />
            <Route path="/Contact" element={<Suspense fallback={<PageLoader />}><Contact /></Suspense>} />
            <Route path="/benefits" element={<Suspense fallback={<PageLoader />}><BenefitsPage /></Suspense>} />
            <Route path='/services/consumers' element={<Suspense fallback={<PageLoader />}><Consumers /></Suspense>} />
            <Route path='/services/business' element={<Suspense fallback={<PageLoader />}><Business /></Suspense>} />
            {/* BUG-2 FIX: Normalized route casing (was /Signup) */}
            <Route path='/signup' element={<Suspense fallback={<PageLoader />}><SignupPage /></Suspense>} />
            <Route path='/faq' element={<Suspense fallback={<PageLoader />}><Faq /></Suspense>} />
            <Route path='/profile' element={
              <AuthRequiredRoute>
                <Suspense fallback={<PageLoader />}><Profile /></Suspense>
              </AuthRequiredRoute>
            } />
            <Route path="/career" element={<Suspense fallback={<PageLoader />}><Career /></Suspense>} />
            <Route path="/career/*" element={<Suspense fallback={<PageLoader />}><Career /></Suspense>} />
            <Route path='/privacy-policy' element={<Suspense fallback={<PageLoader />}><PrivacyPolicy /></Suspense>} />
            {/* BUG-3 FIX: Fixed typo (was /carrer-privacy-policy) */}
            <Route path='/career-privacy-policy' element={<Suspense fallback={<PageLoader />}><CareersPrivacyPolicy /></Suspense>} />
            {/* BUG-3: Redirect old misspelled URL so existing links don't break */}
            <Route path='/carrer-privacy-policy' element={<Navigate to="/career-privacy-policy" replace />} />
            <Route path="/community" element={
              <Suspense fallback={<PageLoader />}><CommunityPage /></Suspense>
            } />
            <Route path='/california-privacy-policy' element={<Suspense fallback={<PageLoader />}><CaliforniaPrivacyPolicy /></Suspense>} />
            <Route path='/eu-uk-jobs-privacy-policy' element={<Suspense fallback={<PageLoader />}><EUUKPrivacyPolicy /></Suspense>} />
            <Route path='/delete-account' element={
              <AuthRequiredRoute>
                <DeleteAccountPage />
              </AuthRequiredRoute>
            } />
            <Route path="/community/*" element={
              <CommunityPostPage />
            } />
            <Route path="/reports/:id" element={

              <ReportDetailPage />

            } />
            <Route path="/auth/callback" element={<AuthCallback />} />
            {/* Investor Onboarding Guide - Public landing page */}
            <Route path="/investor-guide" element={<InvestorGuidePage />} />
            {/* Financial Link — mandatory pre-step before onboarding */}
            <Route path="/onboarding/financial-link" element={
              <ProtectedRoute>
                <FinancialLinkPage />
              </ProtectedRoute>
            } />
            <Route path="/onboarding/step-1" element={
              <ProtectedRoute>
                <OnboardingStep1 />
              </ProtectedRoute>
            } />
            <Route path="/onboarding/step-2" element={
              <ProtectedRoute>
                <OnboardingStep2 />
              </ProtectedRoute>
            } />
            <Route path="/onboarding/step-3" element={
              <ProtectedRoute>
                <OnboardingStep3 />
              </ProtectedRoute>
            } />
            <Route path="/onboarding/step-4" element={
              <ProtectedRoute>
                <OnboardingStep4 />
              </ProtectedRoute>
            } />
            <Route path="/onboarding/step-5" element={
              <ProtectedRoute>
                <OnboardingStep5 />
              </ProtectedRoute>
            } />
            <Route path="/onboarding/step-6" element={
              <ProtectedRoute>
                <OnboardingStep6 />
              </ProtectedRoute>
            } />
            <Route path="/onboarding/step-7" element={
              <ProtectedRoute>
                <OnboardingStep7 />
              </ProtectedRoute>
            } />
            <Route path="/onboarding/step-8" element={
              <ProtectedRoute>
                <OnboardingReviewStep />
              </ProtectedRoute>
            } />
            <Route path="/onboarding/step-9" element={
              <ProtectedRoute>
                <OnboardingBankDetailsStep />
              </ProtectedRoute>
            } />
            <Route path="/onboarding/verify" element={
              <ProtectedRoute>
                <VerifyIdentityPage />
              </ProtectedRoute>
            } />
            <Route path="/onboarding/verify-complete" element={
              <ProtectedRoute>
                <VerifyCompletePage />
              </ProtectedRoute>
            } />
            <Route path="/onboarding/meet-ceo" element={
              <ProtectedRoute>
                <MeetCeoPage />
              </ProtectedRoute>
            } />
            <Route path="/hushh-user-profile" element={
              <ProtectedRoute>
                <HushhUserProfilePage />
              </ProtectedRoute>
            } />
            <Route path="/hushh-user-profile/view" element={
              <ProtectedRoute>
                <ViewPreferencesPage />
              </ProtectedRoute>
            } />
            <Route path="/hushh-user-profile/privacy" element={
              <ProtectedRoute>
                <PrivacyControlsPage />
              </ProtectedRoute>
            } />
            <Route path="/profile/:id" element={
              <AuthRequiredRoute>
                <ViewPreferencesPage />
              </AuthRequiredRoute>
            } />
            <Route path="/hushhid/:id" element={<PublicHushhProfilePage />} />
            <Route path="/hushhid-hero-demo" element={<HushhIDHeroDemo />} />
            {/* <Route path="/solutions" element={<SolutionsPage />} /> */}
            <Route path='/kyc-verification' element={

              <KYCVerificationPage />

            } />
            <Route path='/kyc-form' element={

              <KYCFormPage />

            } />
            <Route path='/discover-fund-a' element={

              <DiscoverFundA />

            } />
            <Route path='/sell-the-wall' element={

              <SellTheWallPage />

            } />
            <Route path='/ai-powered-berkshire' element={

              <AIPoweredBerkshirePage />

            } />
            <Route path='/user-registration' element={
              <ProtectedRoute>
                <UserRegistration />
              </ProtectedRoute>
            } />
            <Route path='/nda-form' element={
              <AuthRequiredRoute>
                <NDARequestModalComponent
                  session={session}
                  onSubmit={(result: string) => {
                    console.log("NDA submission result:", result);
                    // Handle post-submission actions here
                    if (result === "Approved" || result === "Pending" || result === "Requested permission") {
                      // Redirect to appropriate page on success
                      window.location.href = "/";
                    }
                  }}
                />
              </AuthRequiredRoute>

            } />
            <Route path='/investor-profile' element={
              <ProtectedRoute>
                <InvestorProfilePage />
              </ProtectedRoute>
            } />
            <Route path='/investor/:slug' element={<PublicInvestorProfilePage />} />
            <Route path='/user-profile' element={
              <AuthRequiredRoute>
                <UserProfilePage />
              </AuthRequiredRoute>
            } />
            <Route path='/your-profile' element={
              <AuthRequiredRoute>
                <YourProfilePage />
              </AuthRequiredRoute>
            } />
            <Route path='/kyc-demo' element={<KYCDemoPage />} />
            <Route path='/kyc-flow' element={<KycFlowPage />} />
            <Route path='/a2a-playground' element={<A2APlaygroundPage />} />
            <Route path='/receipt-generator' element={<ReceiptGeneratorPage />} />
            <Route path='/developer-docs' element={<DeveloperDocsPage />} />
            <Route path='/hushh-ai' element={<HushhAIPage />} />
            <Route path='/hushh-ai/login' element={<HushhAILoginPage />} />
            <Route path='/hushh-ai/signup' element={<HushhAISignupPage />} />
            {/* Kai - Financial Intelligence Agent */}
            {/* Real-time AI voice/video financial advisor powered by Gemini 2.0 Flash */}
            <Route path='/kai' element={<KaiApp />} />
            {/* Kai India - Indian Market Intelligence Dashboard */}
            {/* Real-time NSE/BSE market data powered by Gemini 2.5 Flash with Google Search */}
            <Route
              path='/kai-india'
              element={
                <Suspense fallback={<div className="min-h-screen bg-black" />}>
                  <KaiIndiaApp />
                </Suspense>
              }
            />
            {/* Hushh Studio - FREE AI Video Generation */}
            {/* Powered by Google Veo 3.1 - No login required, free for Indian audience */}
            <Route path='/studio' element={<HushhStudioApp />} />
            {/* Global NDA Signing Page */}
            <Route path='/sign-nda' element={<SignNDAPage />} />
            <Route path='/document-viewer' element={<DocumentViewerPage />} />
            {/* NDA Admin Page - Password protected view of all NDA agreements */}
            <Route path='/nda-admin' element={<Suspense fallback={<PageLoader />}><NDAAdminPage /></Suspense>} />
            {/* BUG-5 FIX: 404 catch-all route */}
            <Route path='*' element={<NotFoundPage />} />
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
