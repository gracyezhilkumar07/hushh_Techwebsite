import React, { Suspense, lazy, useEffect, ReactNode } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { ChakraProvider, Spinner } from '@chakra-ui/react';
import ReactGA from 'react-ga4';
import Navbar from './components/Navbar';
import CookieConsent from './components/CookieConsent';
import HomePage from './pages/home/ui';
import Leadership from './components/Leadership';
import Philosophy from './components/Philosophy';
import Footer from './components/Footer';
import LoginPage from './pages/login/ui'
import Contact from './pages/Contact';
import ScrollToTop from './components/ScrollToTop';
import OnboardingShellAutoPadding from './components/OnboardingShellAutoPadding';
import theme from './theme';
import Consumers from './pages/services/consumers';
import Business from './pages/services/business';
import SignupPage from './pages/signup/ui';
import Faq from './pages/faq';
import Career from './pages/career';
import NDARequestModalComponent from './components/NDARequestModal';
import ProtectedRoute from './components/ProtectedRoute';
import KaiApp from './kai/pages';
import HushhStudioApp from './hushh-studio/pages';
import GlobalNDAGate from './components/GlobalNDAGate';
import { AuthSessionProvider, useAuthSession } from './auth/AuthSessionProvider';
import AuthRequiredRoute from './components/AuthRequiredRoute';
import MobileBottomNav from './components/MobileBottomNav';

// Lazy-loaded page components
const CommunityPage = lazy(() => import('./pages/community/ui'));
const CommunityPostPage = lazy(() => import('./pages/community/post-ui'));
const ReportDetailPage = lazy(() => import('./pages/reports/reportDetail'));
const BenefitsPage = lazy(() => import('./pages/benefits'));
const PrivacyPolicy = lazy(() => import('./pages/privacy-policy'));
const CareersPrivacyPolicy = lazy(() => import('./pages/career-privacy-policy'));
const CaliforniaPrivacyPolicy = lazy(() => import('./pages/california-privacy-policy'));
const EUUKPrivacyPolicy = lazy(() => import('./pages/eu-uk-privacy-policy'));
const DeleteAccountPage = lazy(() => import('./pages/delete-account'));
const Profile = lazy(() => import('./pages/profile'));
const AuthCallback = lazy(() => import('./pages/AuthCallback'));
const KYCVerificationPage = lazy(() => import('./pages/kyc-verification/page'));
const UserProfilePage = lazy(() => import('./pages/user-profile/page'));
const InvestorProfilePage = lazy(() => import('./pages/investor-profile'));
const KYCFormPage = lazy(() => import('./pages/kyc-form/page'));
const DiscoverFundA = lazy(() => import('./pages/discover-fund-a'));
const SellTheWallPage = lazy(() => import('./pages/sell-the-wall'));
const AIPoweredBerkshirePage = lazy(() => import('./pages/ai-powered-berkshire'));
const UserRegistration = lazy(() => import('./pages/UserRegistration'));
const YourProfilePage = lazy(() => import('./pages/your-profile'));
const HushhUserProfilePage = lazy(() => import('./pages/hushh-user-profile'));
const ViewPreferencesPage = lazy(() => import('./pages/hushh-user-profile/view'));
const PrivacyControlsPage = lazy(() => import('./pages/hushh-user-profile/privacy'));
const PublicHushhProfilePage = lazy(() => import('./pages/hushhid'));
const PublicInvestorProfilePage = lazy(() => import('./pages/investor/PublicInvestorProfile'));
const HushhIDHeroDemo = lazy(() => import('./pages/hushhid-hero-demo'));
const FinancialLinkPage = lazy(() => import('./pages/onboarding/financial-link/ui'));
const OnboardingStep1 = lazy(() => import('./pages/onboarding/step-1/ui'));
const OnboardingStep2 = lazy(() => import('./pages/onboarding/step-2/ui'));
const OnboardingStep3 = lazy(() => import('./pages/onboarding/step-3/ui'));
const OnboardingStep4 = lazy(() => import('./pages/onboarding/step-4/ui'));
const OnboardingStep5 = lazy(() => import('./pages/onboarding/step-5/ui'));
const OnboardingStep6 = lazy(() => import('./pages/onboarding/step-6/ui'));
const OnboardingStep7 = lazy(() => import('./pages/onboarding/step-7/ui'));
const OnboardingReviewStep = lazy(() => import('./pages/onboarding/step-8/ui'));
const OnboardingBankDetailsStep = lazy(() => import('./pages/onboarding/step-9/ui'));
const VerifyIdentityPage = lazy(() => import('./pages/onboarding/verify-identity/ui'));
const VerifyCompletePage = lazy(() => import('./pages/onboarding/verify-complete/ui'));
const MeetCeoPage = lazy(() => import('./pages/onboarding/meet-ceo/ui'));
const InvestorGuidePage = lazy(() => import('./pages/onboarding/InvestorGuide'));
const KYCDemoPage = lazy(() => import('./pages/kyc-demo'));
const KycFlowPage = lazy(() => import('./pages/kyc-flow'));
const A2APlaygroundPage = lazy(() => import('./pages/a2a-playground'));
const ReceiptGeneratorPage = lazy(() => import('./pages/receipt-generator'));
const DeveloperDocsPage = lazy(() => import('./pages/developer-docs'));
const HushhAIPage = lazy(() => import('./hushh-ai/pages'));
const HushhAILoginPage = lazy(() => import('./hushh-ai/presentation/pages').then(m => ({ default: m.LoginPage })));
const HushhAISignupPage = lazy(() => import('./hushh-ai/presentation/pages').then(m => ({ default: m.SignupPage })));
const SignNDAPage = lazy(() => import('./pages/sign-nda'));
const DocumentViewerPage = lazy(() => import('./pages/document-viewer'));
const NDAAdminPage = lazy(() => import('./pages/nda-admin'));

const KaiIndiaApp = lazy(() => import('./kai-india/pages'));

// Google Analytics tracking ID
const GA_TRACKING_ID = 'G-R58S9WWPM0';

// Hook to fire a pageview on every route change
const usePageTracking = () => {
  const location = useLocation();
  useEffect(() => {
    ReactGA.send({ hitType: 'pageview', page: location.pathname + location.search });
  }, [location]);
};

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

  return (
    <div className={`app-page-shell ${isHomePage || isAuthCallback || isUserRegistration || isOnboarding || isKycFlow || isKycDemo || isA2APlayground || isInvestorGuide || isHushhAI || isKai || isStudio || isHushhUserProfile || isSignNda || isDocumentViewer || isInvestorProfile || isPublicInvestorProfile || isDiscoverFundA || isCommunity || isDeleteAccount || isLogin || isSignup || isProfile ? '' : 'mt-20'}`}>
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
  const hideOld = isHushhAI || isKai || isStudio || isHomePage || isOnboarding || isProfile || isFundA || isCommunity || isDeleteAccount || isLogin || isSignup || isSignNda || isDocumentViewer || isHushhUserProfile || isKycFlow || isKycDemo || isA2APlayground || isPublicInvestorProfile;
  return {
    showNavbar: !hideOld,
    showFooter: !hideOld,
    showMobileNav: !hideOld,
  };
};

function App() {
  // Initialize Google Analytics once on mount
  useEffect(() => {
    ReactGA.initialize(GA_TRACKING_ID);
  }, []);

  // Inner layout component that uses hooks for conditional rendering
  const AppLayout = () => {
    const { showNavbar, showFooter, showMobileNav } = useLayoutVisibility();
    const { session } = useAuthSession();
    usePageTracking(); // fires a pageview on every route change
    const location = useLocation();

    const SuspenseFallback = () => (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Spinner size="xl" color="hushh-blue" thickness="4px" />
      </div>
    );

    return (
      <div className="min-h-screen min-h-dvh w-full flex flex-col overflow-x-hidden">
        {showNavbar && <Navbar />}
        <ContentWrapper>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/about/leadership" element={<Leadership />} />
            <Route path="/about/philosophy" element={<Philosophy />} />
            <Route path="/Login" element={<LoginPage />} />
            <Route path="/Contact" element={<Contact />} />
            <Route path="/benefits" element={<Suspense fallback={<SuspenseFallback />}><BenefitsPage /></Suspense>} />
            <Route path='/services/consumers' element={<Consumers />} />
            <Route path='/services/business' element={<Business />} />
            <Route path='/Signup' element={<SignupPage />} />
            <Route path='/faq' element={<Faq />} />
            <Route path='/profile' element={
              <AuthRequiredRoute>
                <Suspense fallback={<SuspenseFallback />}><Profile /></Suspense>
              </AuthRequiredRoute>
            } />
            <Route path="/career" element={<Career />} />
            <Route path="/career/*" element={<Career />} />
            <Route path='/privacy-policy' element={<Suspense fallback={<SuspenseFallback />}><PrivacyPolicy /></Suspense>} />
            <Route path='/carrer-privacy-policy' element={<Suspense fallback={<SuspenseFallback />}><CareersPrivacyPolicy /></Suspense>} />
            <Route path="/community" element={
              <Suspense fallback={<SuspenseFallback />}><CommunityPage /></Suspense>
            } />
            <Route path='/california-privacy-policy' element={<Suspense fallback={<SuspenseFallback />}><CaliforniaPrivacyPolicy /></Suspense>} />
            <Route path='/eu-uk-jobs-privacy-policy' element={<Suspense fallback={<SuspenseFallback />}><EUUKPrivacyPolicy /></Suspense>} />
            <Route path='/delete-account' element={
              <AuthRequiredRoute>
                <Suspense fallback={<SuspenseFallback />}><DeleteAccountPage /></Suspense>
              </AuthRequiredRoute>
            } />
            <Route path="/community/*" element={
              <Suspense fallback={<SuspenseFallback />}><CommunityPostPage /></Suspense>
            } />
            <Route path="/reports/:id" element={
              <Suspense fallback={<SuspenseFallback />}><ReportDetailPage /></Suspense>
            } />
            <Route path="/auth/callback" element={<Suspense fallback={<SuspenseFallback />}><AuthCallback /></Suspense>} />
            {/* Investor Onboarding Guide - Public landing page */}
            <Route path="/investor-guide" element={<Suspense fallback={<SuspenseFallback />}><InvestorGuidePage /></Suspense>} />
            {/* Financial Link — mandatory pre-step before onboarding */}
            <Route path="/onboarding/financial-link" element={
              <ProtectedRoute>
                <Suspense fallback={<SuspenseFallback />}><FinancialLinkPage /></Suspense>
              </ProtectedRoute>
            } />
            <Route path="/onboarding/step-1" element={
              <ProtectedRoute>
                <Suspense fallback={<SuspenseFallback />}><OnboardingStep1 /></Suspense>
              </ProtectedRoute>
            } />
            <Route path="/onboarding/step-2" element={
              <ProtectedRoute>
                <Suspense fallback={<SuspenseFallback />}><OnboardingStep2 /></Suspense>
              </ProtectedRoute>
            } />
            <Route path="/onboarding/step-3" element={
              <ProtectedRoute>
                <Suspense fallback={<SuspenseFallback />}><OnboardingStep3 /></Suspense>
              </ProtectedRoute>
            } />
            <Route path="/onboarding/step-4" element={
              <ProtectedRoute>
                <Suspense fallback={<SuspenseFallback />}><OnboardingStep4 /></Suspense>
              </ProtectedRoute>
            } />
            <Route path="/onboarding/step-5" element={
              <ProtectedRoute>
                <Suspense fallback={<SuspenseFallback />}><OnboardingStep5 /></Suspense>
              </ProtectedRoute>
            } />
            <Route path="/onboarding/step-6" element={
              <ProtectedRoute>
                <Suspense fallback={<SuspenseFallback />}><OnboardingStep6 /></Suspense>
              </ProtectedRoute>
            } />
            <Route path="/onboarding/step-7" element={
              <ProtectedRoute>
                <Suspense fallback={<SuspenseFallback />}><OnboardingStep7 /></Suspense>
              </ProtectedRoute>
            } />
            <Route path="/onboarding/step-8" element={
              <ProtectedRoute>
                <Suspense fallback={<SuspenseFallback />}><OnboardingReviewStep /></Suspense>
              </ProtectedRoute>
            } />
            <Route path="/onboarding/step-9" element={
              <ProtectedRoute>
                <Suspense fallback={<SuspenseFallback />}><OnboardingBankDetailsStep /></Suspense>
              </ProtectedRoute>
            } />
            <Route path="/onboarding/verify" element={
              <ProtectedRoute>
                <Suspense fallback={<SuspenseFallback />}><VerifyIdentityPage /></Suspense>
              </ProtectedRoute>
            } />
            <Route path="/onboarding/verify-complete" element={
              <ProtectedRoute>
                <Suspense fallback={<SuspenseFallback />}><VerifyCompletePage /></Suspense>
              </ProtectedRoute>
            } />
            <Route path="/onboarding/meet-ceo" element={
              <ProtectedRoute>
                <Suspense fallback={<SuspenseFallback />}><MeetCeoPage /></Suspense>
              </ProtectedRoute>
            } />
            <Route path="/hushh-user-profile" element={
              <ProtectedRoute>
                <Suspense fallback={<SuspenseFallback />}><HushhUserProfilePage /></Suspense>
              </ProtectedRoute>
            } />
            <Route path="/hushh-user-profile/view" element={
              <ProtectedRoute>
                <Suspense fallback={<SuspenseFallback />}><ViewPreferencesPage /></Suspense>
              </ProtectedRoute>
            } />
            <Route path="/hushh-user-profile/privacy" element={
              <ProtectedRoute>
                <Suspense fallback={<SuspenseFallback />}><PrivacyControlsPage /></Suspense>
              </ProtectedRoute>
            } />
            <Route path="/profile/:id" element={
              <AuthRequiredRoute>
                <Suspense fallback={<SuspenseFallback />}><ViewPreferencesPage /></Suspense>
              </AuthRequiredRoute>
            } />
            <Route path="/hushhid/:id" element={<Suspense fallback={<SuspenseFallback />}><PublicHushhProfilePage /></Suspense>} />
            <Route path="/hushhid-hero-demo" element={<Suspense fallback={<SuspenseFallback />}><HushhIDHeroDemo /></Suspense>} />
            {/* <Route path="/solutions" element={<SolutionsPage />} /> */}
            <Route path='/kyc-verification' element={
              <Suspense fallback={<SuspenseFallback />}><KYCVerificationPage /></Suspense>
            } />
            <Route path='/kyc-form' element={
              <Suspense fallback={<SuspenseFallback />}><KYCFormPage /></Suspense>
            } />
            <Route path='/discover-fund-a' element={
              <Suspense fallback={<SuspenseFallback />}><DiscoverFundA /></Suspense>
            } />
            <Route path='/sell-the-wall' element={
              <Suspense fallback={<SuspenseFallback />}><SellTheWallPage /></Suspense>
            } />
            <Route path='/ai-powered-berkshire' element={
              <Suspense fallback={<SuspenseFallback />}><AIPoweredBerkshirePage /></Suspense>
            } />
            <Route path='/user-registration' element={
              <ProtectedRoute>
                <Suspense fallback={<SuspenseFallback />}><UserRegistration /></Suspense>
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
                <Suspense fallback={<SuspenseFallback />}><InvestorProfilePage /></Suspense>
              </ProtectedRoute>
            } />
            <Route path='/investor/:slug' element={<Suspense fallback={<SuspenseFallback />}><PublicInvestorProfilePage /></Suspense>} />
            <Route path='/user-profile' element={
              <AuthRequiredRoute>
                <Suspense fallback={<SuspenseFallback />}><UserProfilePage /></Suspense>
              </AuthRequiredRoute>
            } />
            <Route path='/your-profile' element={
              <AuthRequiredRoute>
                <Suspense fallback={<SuspenseFallback />}><YourProfilePage /></Suspense>
              </AuthRequiredRoute>
            } />
            <Route path='/kyc-demo' element={<Suspense fallback={<SuspenseFallback />}><KYCDemoPage /></Suspense>} />
            <Route path='/kyc-flow' element={<Suspense fallback={<SuspenseFallback />}><KycFlowPage /></Suspense>} />
            <Route path='/a2a-playground' element={<Suspense fallback={<SuspenseFallback />}><A2APlaygroundPage /></Suspense>} />
            <Route path='/receipt-generator' element={<Suspense fallback={<SuspenseFallback />}><ReceiptGeneratorPage /></Suspense>} />
            <Route path='/developer-docs' element={<Suspense fallback={<SuspenseFallback />}><DeveloperDocsPage /></Suspense>} />
            <Route path='/hushh-ai' element={<Suspense fallback={<SuspenseFallback />}><HushhAIPage /></Suspense>} />
            <Route path='/hushh-ai/login' element={<Suspense fallback={<SuspenseFallback />}><HushhAILoginPage /></Suspense>} />
            <Route path='/hushh-ai/signup' element={<Suspense fallback={<SuspenseFallback />}><HushhAISignupPage /></Suspense>} />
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
            <Route path='/sign-nda' element={<Suspense fallback={<SuspenseFallback />}><SignNDAPage /></Suspense>} />
            <Route path='/document-viewer' element={<Suspense fallback={<SuspenseFallback />}><DocumentViewerPage /></Suspense>} />
            {/* NDA Admin Page - Password protected view of all NDA agreements */}
            <Route path='/nda-admin' element={<Suspense fallback={<SuspenseFallback />}><NDAAdminPage /></Suspense>} />
          </Routes>
        </ContentWrapper>
        {showFooter && <Footer />}
        {showMobileNav && <MobileBottomNav />}
        <CookieConsent />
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