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

// ── Lazy-loaded pages ──
// Sub-apps: each is a self-contained product surface with its own deps
const HushhAIPage = React.lazy(() => import('./hushh-ai/pages'));
const HushhAILoginPage = React.lazy(() => import('./hushh-ai/presentation/pages').then(m => ({ default: m.LoginPage })));
const HushhAISignupPage = React.lazy(() => import('./hushh-ai/presentation/pages').then(m => ({ default: m.SignupPage })));
const KaiApp = React.lazy(() => import('./kai/pages'));
const KaiIndiaApp = React.lazy(() => import('./kai-india/pages'));
const HushhStudioApp = React.lazy(() => import('./hushh-studio/pages'));

// Onboarding wizard (auth-gated, 13 steps — no visitor ever sees this on first load)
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

// Auth-gated profile & investor pages
const Profile = React.lazy(() => import('./pages/profile'));
const HushhUserProfilePage = React.lazy(() => import('./pages/hushh-user-profile'));
const ViewPreferencesPage = React.lazy(() => import('./pages/hushh-user-profile/view'));
const PrivacyControlsPage = React.lazy(() => import('./pages/hushh-user-profile/privacy'));
const UserProfilePage = React.lazy(() => import('./pages/user-profile/page'));
const YourProfilePage = React.lazy(() => import('./pages/your-profile'));
const InvestorProfilePage = React.lazy(() => import('./pages/investor-profile'));
const UserRegistration = React.lazy(() => import('./pages/UserRegistration'));
const DeleteAccountPage = React.lazy(() => import('./pages/delete-account'));
const NDARequestModalComponent = React.lazy(() => import('./components/NDARequestModal'));

// Secondary public pages (not on landing critical path)
const Leadership = React.lazy(() => import('./components/Leadership'));
const Philosophy = React.lazy(() => import('./components/Philosophy'));
const Contact = React.lazy(() => import('./pages/Contact'));
const Faq = React.lazy(() => import('./pages/faq'));
const Career = React.lazy(() => import('./pages/career'));
const BenefitsPage = React.lazy(() => import('./pages/benefits'));
const Consumers = React.lazy(() => import('./pages/services/consumers'));
const Business = React.lazy(() => import('./pages/services/business'));
const CommunityPage = React.lazy(() => import('./pages/community/ui'));
const CommunityPostPage = React.lazy(() => import('./pages/community/post-ui'));
const ReportDetailPage = React.lazy(() => import('./pages/reports/reportDetail'));
const PrivacyPolicy = React.lazy(() => import('./pages/privacy-policy'));
const CareersPrivacyPolicy = React.lazy(() => import('./pages/career-privacy-policy'));
const CaliforniaPrivacyPolicy = React.lazy(() => import('./pages/california-privacy-policy'));
const EUUKPrivacyPolicy = React.lazy(() => import('./pages/eu-uk-privacy-policy'));
const PublicHushhProfilePage = React.lazy(() => import('./pages/hushhid'));
const PublicInvestorProfilePage = React.lazy(() => import('./pages/investor/PublicInvestorProfile'));
const HushhIDHeroDemo = React.lazy(() => import('./pages/hushhid-hero-demo'));
const DiscoverFundA = React.lazy(() => import('./pages/discover-fund-a'));
const SellTheWallPage = React.lazy(() => import('./pages/sell-the-wall'));
const AIPoweredBerkshirePage = React.lazy(() => import('./pages/ai-powered-berkshire'));
const KYCVerificationPage = React.lazy(() => import('./pages/kyc-verification/page'));
const KYCFormPage = React.lazy(() => import('./pages/kyc-form/page'));
const KYCDemoPage = React.lazy(() => import('./pages/kyc-demo'));
const KycFlowPage = React.lazy(() => import('./pages/kyc-flow'));
const A2APlaygroundPage = React.lazy(() => import('./pages/a2a-playground'));
const ReceiptGeneratorPage = React.lazy(() => import('./pages/receipt-generator'));
const DeveloperDocsPage = React.lazy(() => import('./pages/developer-docs'));
const SignNDAPage = React.lazy(() => import('./pages/sign-nda'));
const DocumentViewerPage = React.lazy(() => import('./pages/document-viewer'));
const NDAAdminPage = React.lazy(() => import('./pages/nda-admin'));
// const HushhHackathonPage = React.lazy(() => import('./pages/hushh-hackathon/ui'));
const MetricsPage = React.lazy(() => import('./pages/metrics'));

// Content wrapper component that applies conditional margin
const ContentWrapper = ({ children }: { children: ReactNode }) => {
  const location = useLocation();
  const isHomePage = location.pathname === '/' || location.pathname === '/signUp' || location.pathname === '/solutions';
  const isAuthCallback = location.pathname.startsWith('/auth/callback');
  const isUserRegistration = location.pathname === '/user-registration';
  const isOnboarding = location.pathname.startsWith('/onboarding');
  const isKycFlow = location.pathname.startsWith('/kyc-flow');
  const isKycDemo = location.pathname.startsWith('/kyc-demo');
  const isA2APlayground = location.pathname.startsWith('/a2a-playground');
  const isInvestorGuide = location.pathname === '/investor-guide';
  const isHushhAI = location.pathname.startsWith('/hushh-ai');
  const isKai = location.pathname.startsWith('/kai');
  const isStudio = location.pathname.startsWith('/studio');
  const isHushhUserProfile = location.pathname.startsWith('/hushh-user-profile');
  const isSignNda = location.pathname.startsWith('/sign-nda');
  const isDocumentViewer = location.pathname.startsWith('/document-viewer');
  const isInvestorProfile = location.pathname.startsWith('/investor-profile');
  const isPublicInvestorProfile = location.pathname.startsWith('/investor/');
  const isDiscoverFundA = location.pathname === '/discover-fund-a';
  const isCommunity = location.pathname.startsWith('/community');
  const isDeleteAccount = location.pathname === '/delete-account';
  const isLogin = location.pathname.toLowerCase() === '/login';
  const isSignup = location.pathname.toLowerCase() === '/signup';
  const isProfile = location.pathname === '/profile';
  // const isHushhHackathon = location.pathname === '/hushh-hackathon';
  const isMetrics = location.pathname === '/metrics' || location.pathname === '/metric';

  return (
    <div className={`${isHomePage || isAuthCallback || isUserRegistration || isOnboarding || isKycFlow || isKycDemo || isA2APlayground || isInvestorGuide || isHushhAI || isKai || isStudio || isHushhUserProfile || isSignNda || isDocumentViewer || isInvestorProfile || isPublicInvestorProfile || isDiscoverFundA || isCommunity || isDeleteAccount || isLogin || isSignup || isProfile || isHushhHackathon || isMetrics ? '' : 'mt-20'}`}>
      {children}
    </div>
  );
};

// Layout visibility hook - determines which components to show based on route
const useLayoutVisibility = () => {
  const location = useLocation();
  const isHomePage = location.pathname === '/';
  const isHushhAI = location.pathname.startsWith('/hushh-ai');
  const isKai = location.pathname.startsWith('/kai');
  const isStudio = location.pathname.startsWith('/studio');
  const isOnboarding = location.pathname.startsWith('/onboarding');
  const isProfile = location.pathname === '/profile';
  const isFundA = location.pathname === '/discover-fund-a';
  const isCommunity = location.pathname.startsWith('/community');
  const isDeleteAccount = location.pathname === '/delete-account';
  const isLogin = location.pathname.toLowerCase() === '/login';
  const isSignup = location.pathname.toLowerCase() === '/signup';
  const isSignNda = location.pathname.startsWith('/sign-nda');
  const isDocumentViewer = location.pathname.startsWith('/document-viewer');
  const isHushhUserProfile = location.pathname.startsWith('/hushh-user-profile');

  // All pages using HushhTechHeader — hide old global Navbar/Footer
  const isKycFlow = location.pathname.startsWith('/kyc-flow');
  const isKycDemo = location.pathname.startsWith('/kyc-demo');
  const isA2APlayground = location.pathname.startsWith('/a2a-playground');
  const isPublicInvestorProfile = location.pathname.startsWith('/investor/');
  // const isHushhHackathon = location.pathname === '/hushh-hackathon';
  const isMetrics = location.pathname === '/metrics' || location.pathname === '/metric';
  const hideOld = isHushhAI || isKai || isStudio || isHomePage || isOnboarding || isProfile || isFundA || isCommunity || isDeleteAccount || isLogin || isSignup || isSignNda || isDocumentViewer || isHushhUserProfile || isKycFlow || isKycDemo || isA2APlayground || isPublicInvestorProfile || isMetrics;
  return {
    showNavbar: !hideOld,
    showFooter: !hideOld,
    showMobileNav: !hideOld,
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
