import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ChakraProvider } from '@chakra-ui/react';
import { ReactNode } from 'react';
import theme from './theme';
import { AuthSessionProvider, useAuthSession } from './auth/AuthSessionProvider';

// ── Shell components (needed on every page load) ──
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import MobileBottomNav from './components/MobileBottomNav';
import ScrollToTop from './components/ScrollToTop';
import BackToTop from './components/BackToTop';
import GoogleAnalyticsRouteTracker from './components/GoogleAnalyticsRouteTracker';
import OnboardingShellAutoPadding from './components/OnboardingShellAutoPadding';
import GlobalNDAGate from './components/GlobalNDAGate';
import ProtectedRoute from './components/ProtectedRoute';
import AuthRequiredRoute from './components/AuthRequiredRoute';
import LazyLoadErrorBoundary from './components/LazyLoadErrorBoundary';
import PageLoadingFallback from './components/PageLoadingFallback';

// ── Eagerly loaded pages (landing page critical path) ──
import HomePage from './pages/home/ui';
import LoginPage from './pages/login/ui';
import SignupPage from './pages/signup/ui';
import AuthCallback from './pages/AuthCallback';

export { HomePage, LoginPage, SignupPage, AuthCallback };



// ── Lazy-loaded pages ──
// Sub-apps: each is a self-contained product surface with its own deps
export const HushhAIPage = React.lazy(() => import('./hushh-ai/pages'));
export const HushhAILoginPage = React.lazy(() => import('./hushh-ai/presentation/pages').then(m => ({ default: m.LoginPage })));
export const HushhAISignupPage = React.lazy(() => import('./hushh-ai/presentation/pages').then(m => ({ default: m.SignupPage })));
export const KaiApp = React.lazy(() => import('./kai/pages'));
export const KaiIndiaApp = React.lazy(() => import('./kai-india/pages'));
export const HushhStudioApp = React.lazy(() => import('./hushh-studio/pages'));

// Onboarding wizard (auth-gated, 13 steps — no visitor ever sees this on first load)
export const FinancialLinkPage = React.lazy(() => import('./pages/onboarding/financial-link/ui'));
export const OnboardingStep1 = React.lazy(() => import('./pages/onboarding/step-1/ui'));
export const OnboardingStep2 = React.lazy(() => import('./pages/onboarding/step-2/ui'));
export const OnboardingStep3 = React.lazy(() => import('./pages/onboarding/step-3/ui'));
export const OnboardingStep4 = React.lazy(() => import('./pages/onboarding/step-4/ui'));
export const OnboardingStep5 = React.lazy(() => import('./pages/onboarding/step-5/ui'));
export const OnboardingStep6 = React.lazy(() => import('./pages/onboarding/step-6/ui'));
export const OnboardingStep7 = React.lazy(() => import('./pages/onboarding/step-7/ui'));
export const OnboardingReviewStep = React.lazy(() => import('./pages/onboarding/step-8/ui'));
export const OnboardingBankDetailsStep = React.lazy(() => import('./pages/onboarding/step-9/ui'));
export const VerifyIdentityPage = React.lazy(() => import('./pages/onboarding/verify-identity/ui'));
export const VerifyCompletePage = React.lazy(() => import('./pages/onboarding/verify-complete/ui'));
export const MeetCeoPage = React.lazy(() => import('./pages/onboarding/meet-ceo/ui'));
export const InvestorGuidePage = React.lazy(() => import('./pages/onboarding/InvestorGuide'));

// Auth-gated profile & investor pages
export const Profile = React.lazy(() => import('./pages/profile'));
export const HushhUserProfilePage = React.lazy(() => import('./pages/hushh-user-profile'));
export const ViewPreferencesPage = React.lazy(() => import('./pages/hushh-user-profile/view'));
export const PrivacyControlsPage = React.lazy(() => import('./pages/hushh-user-profile/privacy'));
export const UserProfilePage = React.lazy(() => import('./pages/user-profile/page'));
export const YourProfilePage = React.lazy(() => import('./pages/your-profile'));
export const InvestorProfilePage = React.lazy(() => import('./pages/investor-profile'));
export const UserRegistration = React.lazy(() => import('./pages/UserRegistration'));
export const DeleteAccountPage = React.lazy(() => import('./pages/delete-account'));
export const NDARequestModalComponent = React.lazy(() => import('./components/NDARequestModal'));

// Secondary public pages (not on landing critical path)
export const Leadership = React.lazy(() => import('./components/Leadership'));
export const Philosophy = React.lazy(() => import('./components/Philosophy'));
export const Contact = React.lazy(() => import('./pages/Contact'));
export const Faq = React.lazy(() => import('./pages/faq'));
export const Career = React.lazy(() => import('./pages/career'));
export const BenefitsPage = React.lazy(() => import('./pages/benefits'));
export const Consumers = React.lazy(() => import('./pages/services/consumers'));
export const Business = React.lazy(() => import('./pages/services/business'));
export const CommunityPage = React.lazy(() => import('./pages/community/ui'));
export const CommunityPostPage = React.lazy(() => import('./pages/community/post-ui'));
export const ReportDetailPage = React.lazy(() => import('./pages/reports/reportDetail'));
export const PrivacyPolicy = React.lazy(() => import('./pages/privacy-policy'));
export const CareersPrivacyPolicy = React.lazy(() => import('./pages/career-privacy-policy'));
export const CaliforniaPrivacyPolicy = React.lazy(() => import('./pages/california-privacy-policy'));
export const EUUKPrivacyPolicy = React.lazy(() => import('./pages/eu-uk-privacy-policy'));
export const PublicHushhProfilePage = React.lazy(() => import('./pages/hushhid'));
export const PublicInvestorProfilePage = React.lazy(() => import('./pages/investor/PublicInvestorProfile'));
export const HushhIDHeroDemo = React.lazy(() => import('./pages/hushhid-hero-demo'));
export const DiscoverFundA = React.lazy(() => import('./pages/discover-fund-a'));
export const SellTheWallPage = React.lazy(() => import('./pages/sell-the-wall'));
export const AIPoweredBerkshirePage = React.lazy(() => import('./pages/ai-powered-berkshire'));
export const KYCVerificationPage = React.lazy(() => import('./pages/kyc-verification/page'));
export const KYCFormPage = React.lazy(() => import('./pages/kyc-form/page'));
export const KYCDemoPage = React.lazy(() => import('./pages/kyc-demo'));
export const KycFlowPage = React.lazy(() => import('./pages/kyc-flow'));
export const A2APlaygroundPage = React.lazy(() => import('./pages/a2a-playground'));
export const ReceiptGeneratorPage = React.lazy(() => import('./pages/receipt-generator'));
export const DeveloperDocsPage = React.lazy(() => import('./pages/developer-docs'));
export const SignNDAPage = React.lazy(() => import('./pages/sign-nda'));
export const DocumentViewerPage = React.lazy(() => import('./pages/document-viewer'));
export const NDAAdminPage = React.lazy(() => import('./pages/nda-admin'));
// const HushhHackathonPage = React.lazy(() => import('./pages/hushh-hackathon/ui'));
export const MetricsPage = React.lazy(() => import('./pages/metrics'));
const NotFound = React.lazy(() => import('./pages/NotFound'));


// ── Route Layout Configuration ──
interface RouteConfig {
  path: string;
  showNavbar?: boolean;
  showFooter?: boolean;
  showMobileNav?: boolean;
  noMarginTop?: boolean;
}

const ROUTE_LAYOUTS: RouteConfig[] = [
  { path: '/', showNavbar: false, showFooter: false, showMobileNav: false, noMarginTop: true },
  { path: '/Login', showNavbar: false, showFooter: false, showMobileNav: false, noMarginTop: true },
  { path: '/Signup', showNavbar: false, showFooter: false, showMobileNav: false, noMarginTop: true },
  { path: '/profile', showNavbar: false, showFooter: false, showMobileNav: false, noMarginTop: true },
  { path: '/discover-fund-a', showNavbar: false, showFooter: false, showMobileNav: false, noMarginTop: true },
  { path: '/delete-account', showNavbar: false, showFooter: false, showMobileNav: false, noMarginTop: true },
  { path: '/hushh-ai', showNavbar: false, showFooter: false, showMobileNav: false, noMarginTop: true },
  { path: '/kai', showNavbar: false, showFooter: false, showMobileNav: false, noMarginTop: true },
  { path: '/studio', showNavbar: false, showFooter: false, showMobileNav: false, noMarginTop: true },
  { path: '/onboarding', showNavbar: false, showFooter: false, showMobileNav: false, noMarginTop: true },
  { path: '/kyc-flow', showNavbar: false, showFooter: false, showMobileNav: false, noMarginTop: true },
  { path: '/kyc-demo', showNavbar: false, showFooter: false, showMobileNav: false, noMarginTop: true },
  { path: '/a2a-playground', showNavbar: false, showFooter: false, showMobileNav: false, noMarginTop: true },
  { path: '/investor/', showNavbar: false, showFooter: false, showMobileNav: false, noMarginTop: true },
  { path: '/community', showNavbar: false, showFooter: false, showMobileNav: false, noMarginTop: true },
  { path: '/metrics', showNavbar: false, showFooter: false, showMobileNav: false, noMarginTop: true },
  { path: '/metric', showNavbar: false, showFooter: false, showMobileNav: false, noMarginTop: true },
  { path: '/sign-nda', showNavbar: false, showFooter: false, showMobileNav: false, noMarginTop: true },
  { path: '/document-viewer', showNavbar: false, showFooter: false, showMobileNav: false, noMarginTop: true },
  { path: '/hushh-user-profile', showNavbar: false, showFooter: false, showMobileNav: false, noMarginTop: true },
  { path: '/auth/callback', noMarginTop: true },
  { path: '/user-registration', noMarginTop: true },
  { path: '/investor-guide', noMarginTop: true },
  { path: '/signUp', noMarginTop: true },
  { path: '/solutions', noMarginTop: true },
];

const getActiveLayout = (pathname: string): RouteConfig | undefined => {
  const normalizedPath = pathname.toLowerCase();
  
  // Sort by length descending to ensure the most specific match wins
  return ROUTE_LAYOUTS
    .sort((a, b) => b.path.length - a.path.length)
    .find(cfg => {
      if (cfg.path === '/') return normalizedPath === '/';
      return normalizedPath === cfg.path || normalizedPath.startsWith(cfg.path + '/');
    });
};


const ContentWrapper = ({ children }: { children: ReactNode }) => {
  const location = useLocation();
  const activeLayout = getActiveLayout(location.pathname.toLowerCase());
  const noMargin = activeLayout?.noMarginTop ?? false;

  return (
    <div className={noMargin ? '' : 'mt-20'}>
      {children}
    </div>
  );
};

const useLayoutVisibility = () => {
  const location = useLocation();
  const activeLayout = getActiveLayout(location.pathname);
  
  return {
    showNavbar: activeLayout?.showNavbar ?? true,
    showFooter: activeLayout?.showFooter ?? true,
    showMobileNav: activeLayout?.showMobileNav ?? true,
  };
};


function App() {
  // Inner layout component that uses hooks for conditional rendering
  const AppLayout = () => {
    const { showNavbar, showFooter, showMobileNav } = useLayoutVisibility();
    const { session } = useAuthSession();
    
    return (
      <div className="min-h-screen flex flex-col">
        {showNavbar && <Navbar />}
        <ContentWrapper>
          <LazyLoadErrorBoundary>
          <Suspense fallback={<PageLoadingFallback />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/about/leadership" element={<Leadership />} />
            <Route path="/about/philosophy" element={<Philosophy />} />
            <Route path="/Login" element={<LoginPage />} />
            <Route path="/Contact" element={<Contact />} />
            <Route path="/benefits" element={<BenefitsPage />} />
            <Route path='/services/consumers' element={<Consumers />} />
            <Route path='/services/business' element={<Business />} />
            <Route path='/Signup' element={<SignupPage />} />
            <Route path='/faq' element={<Faq />} />
            <Route path='/profile' element={
              <AuthRequiredRoute>
                <Profile />
              </AuthRequiredRoute>
            } />
            <Route path="/career" element={<Career />} />
            <Route path="/career/*" element={<Career />} />
            <Route path='/privacy-policy' element={<PrivacyPolicy />} />
            <Route path='/carrer-privacy-policy' element={<CareersPrivacyPolicy />} />
            <Route path="/community" element={
              <CommunityPage />
            } />
            <Route path='/california-privacy-policy' element={<CaliforniaPrivacyPolicy />} />
            <Route path='/eu-uk-jobs-privacy-policy' element={<EUUKPrivacyPolicy />} />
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
            <Route path='/metrics' element={<MetricsPage />} />
            <Route path='/metric' element={<Navigate to='/metrics' replace />} />
            <Route path='/hushh-ai' element={<HushhAIPage />} />
            <Route path='/hushh-ai/login' element={<HushhAILoginPage />} />
            <Route path='/hushh-ai/signup' element={<HushhAISignupPage />} />
            {/* Kai - Financial Intelligence Agent */}
            {/* Real-time AI voice/video financial advisor powered by Gemini 2.0 Flash */}
            <Route path='/kai' element={<KaiApp />} />
            {/* Kai India - Indian Market Intelligence Dashboard */}
            {/* Real-time NSE/BSE market data powered by Gemini 2.5 Flash with Google Search */}
            <Route path='/kai-india' element={<KaiIndiaApp />} />
            {/* Hushh Studio - FREE AI Video Generation */}
            {/* Powered by Google Veo 3.1 - No login required, free for Indian audience */}
            <Route path='/studio' element={<HushhStudioApp />} />
            {/* Global NDA Signing Page */}
            <Route path='/sign-nda' element={<SignNDAPage />} />
            <Route path='/document-viewer' element={<DocumentViewerPage />} />
            {/* NDA Admin Page - Password protected view of all NDA agreements */}
            <Route path='/nda-admin' element={<NDAAdminPage />} />
            {/* Catch-all 404 Route */}
            <Route path="*" element={<NotFound />} />
          </Routes>

          </Suspense>
          </LazyLoadErrorBoundary>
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
          <BackToTop />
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
