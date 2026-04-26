import React, { lazy } from 'react';
import { Navigate, RouteObject, useNavigate } from 'react-router-dom';

import HomePage from '../pages/home/ui';
import Leadership from '../components/Leadership';
import Philosophy from '../components/Philosophy';
import LoginPage from '../pages/login/ui';
import Contact from '../pages/Contact';
import Consumers from '../pages/services/consumers';
import Business from '../pages/services/business';
import SignupPage from '../pages/signup/ui';
import Faq from '../pages/faq';
import Career from '../pages/career';
import CommunityPage from '../pages/community/ui';
import BenefitsPage from '../pages/benefits';
import PrivacyPolicy from '../pages/privacy-policy';
import CareersPrivacyPolicy from '../pages/career-privacy-policy';
import CaliforniaPrivacyPolicy from '../pages/california-privacy-policy';
import EUUKPrivacyPolicy from '../pages/eu-uk-privacy-policy';
import DeleteAccountPage from '../pages/delete-account';
import Profile from '../pages/profile';
import AuthCallback from '../pages/AuthCallback';
import NDARequestModalComponent from '../components/NDARequestModal';
import UserProfilePage from '../pages/user-profile/page';
import InvestorProfilePage from '../pages/investor-profile';
import UserRegistration from '../pages/UserRegistration';
import ProtectedRoute from '../components/ProtectedRoute';
import YourProfilePage from '../pages/your-profile';
import HushhUserProfilePage from '../pages/hushh-user-profile';
import ViewPreferencesPage from '../pages/hushh-user-profile/view';
import PrivacyControlsPage from '../pages/hushh-user-profile/privacy';
import PublicHushhProfilePage from '../pages/hushhid';
import PublicInvestorProfilePage from '../pages/investor/PublicInvestorProfile';
import FinancialLinkPage from '../pages/onboarding/financial-link/ui';
import OnboardingStep1 from '../pages/onboarding/step-1/ui';
import OnboardingStep2 from '../pages/onboarding/step-2/ui';
import OnboardingStep3 from '../pages/onboarding/step-3/ui';
import OnboardingStep4 from '../pages/onboarding/step-4/ui';
import OnboardingStep5 from '../pages/onboarding/step-5/ui';
import OnboardingStep6 from '../pages/onboarding/step-6/ui';
import OnboardingStep7 from '../pages/onboarding/step-7/ui';
import OnboardingReviewStep from '../pages/onboarding/step-8/ui';
import OnboardingBankDetailsStep from '../pages/onboarding/step-9/ui';
import VerifyIdentityPage from '../pages/onboarding/verify-identity/ui';
import VerifyCompletePage from '../pages/onboarding/verify-complete/ui';
import MeetCeoPage from '../pages/onboarding/meet-ceo/ui';
import AuthRequiredRoute from '../components/AuthRequiredRoute';
import MetricsPage from '../pages/metrics';
import RouteSuspense from '../components/RouteSuspense';
import { useAuthSession } from '../auth/AuthSessionProvider';

const CommunityPostPage = lazy(() => import('../pages/community/post-ui'));
const ReportDetailPage = lazy(() => import('../pages/reports/reportDetail'));
const KYCVerificationPage = lazy(() => import('../pages/kyc-verification/page'));
const KYCFormPage = lazy(() => import('../pages/kyc-form/page'));
const DiscoverFundA = lazy(() => import('../pages/discover-fund-a'));
const SellTheWallPage = lazy(() => import('../pages/sell-the-wall'));
const AIPoweredBerkshirePage = lazy(() => import('../pages/ai-powered-berkshire'));
const HushhIDHeroDemo = lazy(() => import('../pages/hushhid-hero-demo'));
const InvestorGuidePage = lazy(() => import('../pages/onboarding/InvestorGuide'));
const KYCDemoPage = lazy(() => import('../pages/kyc-demo'));
const KycFlowPage = lazy(() => import('../pages/kyc-flow'));
const A2APlaygroundPage = lazy(() => import('../pages/a2a-playground'));
const ReceiptGeneratorPage = lazy(() => import('../pages/receipt-generator'));
const DeveloperDocsPage = lazy(() => import('../pages/developer-docs'));
const HushhAIPage = lazy(() => import('../hushh-ai/pages'));
const HushhAILoginPage = lazy(() =>
  import('../hushh-ai/presentation/pages').then((module) => ({ default: module.LoginPage }))
);
const HushhAISignupPage = lazy(() =>
  import('../hushh-ai/presentation/pages').then((module) => ({ default: module.SignupPage }))
);
const KaiApp = lazy(() => import('../kai/pages'));
const KaiIndiaApp = lazy(() => import('../kai-india/pages'));
const HushhStudioApp = lazy(() => import('../hushh-studio/pages'));
const SignNDAPage = lazy(() => import('../pages/sign-nda'));
const DocumentViewerPage = lazy(() => import('../pages/document-viewer'));
const NDAAdminPage = lazy(() => import('../pages/nda-admin'));

const NdaFormWrapper = () => {
  const { session } = useAuthSession();
  const navigate = useNavigate();
  return (
    <NDARequestModalComponent
      session={session}
      onSubmit={(result: string) => {
        console.log("NDA submission result:", result);
        if (result === "Approved" || result === "Pending" || result === "Requested permission") {
          navigate("/");
        }
      }}
    />
  );
};

const routes: RouteObject[] = [
  { path: '/', element: <HomePage /> },
  { path: '/about/leadership', element: <Leadership /> },
  { path: '/about/philosophy', element: <Philosophy /> },
  { path: '/login', element: <LoginPage /> },
  { path: '/Login', element: <Navigate to="/login" replace /> },
  { path: '/contact', element: <Contact /> },
  { path: '/Contact', element: <Navigate to="/contact" replace /> },
  { path: '/benefits', element: <BenefitsPage /> },
  { path: '/services/consumers', element: <Consumers /> },
  { path: '/services/business', element: <Business /> },
  { path: '/signup', element: <SignupPage /> },
  { path: '/Signup', element: <Navigate to="/signup" replace /> },
  { path: '/faq', element: <Faq /> },
  { 
    path: '/profile', 
    element: (
      <AuthRequiredRoute>
        <Profile />
      </AuthRequiredRoute>
    )
  },
  { path: '/career', element: <Career /> },
  { path: '/career/*', element: <Career /> },
  { path: '/careers', element: <Navigate to="/career" replace /> },
  { path: '/privacy-policy', element: <PrivacyPolicy /> },
  { path: '/privacy', element: <Navigate to="/privacy-policy" replace /> },
  { path: '/terms', element: <Navigate to="/career" replace /> },
  { path: '/carrer-privacy-policy', element: <CareersPrivacyPolicy /> },
  { path: '/community', element: <CommunityPage /> },
  { path: '/california-privacy-policy', element: <CaliforniaPrivacyPolicy /> },
  { path: '/eu-uk-jobs-privacy-policy', element: <EUUKPrivacyPolicy /> },
  { 
    path: '/delete-account', 
    element: (
      <AuthRequiredRoute>
        <DeleteAccountPage />
      </AuthRequiredRoute>
    )
  },
  { 
    path: '/community/*', 
    element: (
      <RouteSuspense>
        <CommunityPostPage />
      </RouteSuspense>
    )
  },
  { 
    path: '/reports/:id', 
    element: (
      <RouteSuspense>
        <ReportDetailPage />
      </RouteSuspense>
    )
  },
  { path: '/auth/callback', element: <AuthCallback /> },
  { 
    path: '/investor-guide', 
    element: (
      <RouteSuspense>
        <InvestorGuidePage />
      </RouteSuspense>
    )
  },
  { 
    path: '/onboarding/financial-link', 
    element: (
      <ProtectedRoute>
        <FinancialLinkPage />
      </ProtectedRoute>
    )
  },
  { 
    path: '/onboarding/step-1', 
    element: (
      <ProtectedRoute>
        <OnboardingStep1 />
      </ProtectedRoute>
    )
  },
  { 
    path: '/onboarding/step-2', 
    element: (
      <ProtectedRoute>
        <OnboardingStep2 />
      </ProtectedRoute>
    )
  },
  { 
    path: '/onboarding/step-3', 
    element: (
      <ProtectedRoute>
        <OnboardingStep3 />
      </ProtectedRoute>
    )
  },
  { 
    path: '/onboarding/step-4', 
    element: (
      <ProtectedRoute>
        <OnboardingStep4 />
      </ProtectedRoute>
    )
  },
  { 
    path: '/onboarding/step-5', 
    element: (
      <ProtectedRoute>
        <OnboardingStep5 />
      </ProtectedRoute>
    )
  },
  { 
    path: '/onboarding/step-6', 
    element: (
      <ProtectedRoute>
        <OnboardingStep6 />
      </ProtectedRoute>
    )
  },
  { 
    path: '/onboarding/step-7', 
    element: (
      <ProtectedRoute>
        <OnboardingStep7 />
      </ProtectedRoute>
    )
  },
  { 
    path: '/onboarding/step-8', 
    element: (
      <ProtectedRoute>
        <OnboardingReviewStep />
      </ProtectedRoute>
    )
  },
  { 
    path: '/onboarding/step-9', 
    element: (
      <ProtectedRoute>
        <OnboardingBankDetailsStep />
      </ProtectedRoute>
    )
  },
  { 
    path: '/onboarding/verify', 
    element: (
      <ProtectedRoute>
        <VerifyIdentityPage />
      </ProtectedRoute>
    )
  },
  { 
    path: '/onboarding/verify-complete', 
    element: (
      <ProtectedRoute>
        <VerifyCompletePage />
      </ProtectedRoute>
    )
  },
  { 
    path: '/onboarding/meet-ceo', 
    element: (
      <ProtectedRoute>
        <MeetCeoPage />
      </ProtectedRoute>
    )
  },
  { 
    path: '/hushh-user-profile', 
    element: (
      <ProtectedRoute>
        <HushhUserProfilePage />
      </ProtectedRoute>
    )
  },
  { 
    path: '/hushh-user-profile/view', 
    element: (
      <ProtectedRoute>
        <ViewPreferencesPage />
      </ProtectedRoute>
    )
  },
  { 
    path: '/hushh-user-profile/privacy', 
    element: (
      <ProtectedRoute>
        <PrivacyControlsPage />
      </ProtectedRoute>
    )
  },
  { 
    path: '/profile/:id', 
    element: (
      <AuthRequiredRoute>
        <ViewPreferencesPage />
      </AuthRequiredRoute>
    )
  },
  { path: '/hushhid/:id', element: <PublicHushhProfilePage /> },
  { 
    path: '/hushhid-hero-demo', 
    element: (
      <RouteSuspense>
        <HushhIDHeroDemo />
      </RouteSuspense>
    )
  },
  { 
    path: '/kyc-verification', 
    element: (
      <RouteSuspense>
        <KYCVerificationPage />
      </RouteSuspense>
    )
  },
  { 
    path: '/kyc-form', 
    element: (
      <RouteSuspense>
        <KYCFormPage />
      </RouteSuspense>
    )
  },
  { 
    path: '/discover-fund-a', 
    element: (
      <RouteSuspense>
        <DiscoverFundA />
      </RouteSuspense>
    )
  },
  { 
    path: '/sell-the-wall', 
    element: (
      <RouteSuspense>
        <SellTheWallPage />
      </RouteSuspense>
    )
  },
  { 
    path: '/ai-powered-berkshire', 
    element: (
      <RouteSuspense>
        <AIPoweredBerkshirePage />
      </RouteSuspense>
    )
  },
  { 
    path: '/user-registration', 
    element: (
      <ProtectedRoute>
        <UserRegistration />
      </ProtectedRoute>
    )
  },
  { 
    path: '/nda-form', 
    element: (
      <AuthRequiredRoute>
        <NdaFormWrapper />
      </AuthRequiredRoute>
    )
  },
  { 
    path: '/investor-profile', 
    element: (
      <ProtectedRoute>
        <InvestorProfilePage />
      </ProtectedRoute>
    )
  },
  { path: '/investor/:slug', element: <PublicInvestorProfilePage /> },
  { 
    path: '/user-profile', 
    element: (
      <AuthRequiredRoute>
        <UserProfilePage />
      </AuthRequiredRoute>
    )
  },
  { 
    path: '/your-profile', 
    element: (
      <AuthRequiredRoute>
        <YourProfilePage />
      </AuthRequiredRoute>
    )
  },
  { path: '/kyc-demo', element: <RouteSuspense><KYCDemoPage /></RouteSuspense> },
  { path: '/kyc-flow', element: <RouteSuspense><KycFlowPage /></RouteSuspense> },
  { path: '/a2a-playground', element: <RouteSuspense><A2APlaygroundPage /></RouteSuspense> },
  { path: '/receipt-generator', element: <RouteSuspense><ReceiptGeneratorPage /></RouteSuspense> },
  { path: '/developer-docs', element: <RouteSuspense><DeveloperDocsPage /></RouteSuspense> },
  { path: '/metrics', element: <MetricsPage /> },
  { path: '/metric', element: <Navigate to='/metrics' replace /> },
  { path: '/hushh-ai', element: <RouteSuspense><HushhAIPage /></RouteSuspense> },
  { path: '/hushh-ai/login', element: <RouteSuspense><HushhAILoginPage /></RouteSuspense> },
  { path: '/hushh-ai/signup', element: <RouteSuspense><HushhAISignupPage /></RouteSuspense> },
  { path: '/kai', element: <RouteSuspense><KaiApp /></RouteSuspense> },
  { path: '/kai-india', element: <RouteSuspense><KaiIndiaApp /></RouteSuspense> },
  { path: '/studio', element: <RouteSuspense><HushhStudioApp /></RouteSuspense> },
  { path: '/sign-nda', element: <RouteSuspense><SignNDAPage /></RouteSuspense> },
  { path: '/document-viewer', element: <RouteSuspense><DocumentViewerPage /></RouteSuspense> },
  { path: '/nda-admin', element: <RouteSuspense><NDAAdminPage /></RouteSuspense> }
];

export default routes;
