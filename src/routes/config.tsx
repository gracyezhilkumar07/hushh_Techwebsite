import React from 'react';

/**
 * Route Configuration Interface
 */
export interface RouteConfig {
  path: string;
  component: React.LazyExoticComponent<any> | React.ComponentType<any>;
  exact?: boolean;
  /** Whether to show the old global Navbar */
  showNavbar?: boolean;
  /** Whether to show the old global Footer */
  showFooter?: boolean;
  /** Whether to show the mobile bottom nav */
  showMobileNav?: boolean;
  /** Whether to show the ticker strip in the Navbar */
  showTicker?: boolean;
  /** Whether to apply mt-20 padding-top in the ContentWrapper */
  hasTopMargin?: boolean;
  /** Requires standard authentication */
  authRequired?: boolean;
  /** Requires protected route (e.g. onboarding) */
  protected?: boolean;
  /** Suspense fallback to use (defaults to null) */
  fallback?: React.ReactNode;
}

/**
 * Shared individual page components (Lazy Loaded)
 */
const HomePage = React.lazy(() => import('../pages/home/ui'));
const Leadership = React.lazy(() => import('../components/Leadership'));
const Philosophy = React.lazy(() => import('../components/Philosophy'));
const LoginPage = React.lazy(() => import('../pages/login/ui'));
const Contact = React.lazy(() => import('../pages/Contact'));
const BenefitsPage = React.lazy(() => import('../pages/benefits'));
const Consumers = React.lazy(() => import('../pages/services/consumers'));
const Business = React.lazy(() => import('../pages/services/business'));
const SignupPage = React.lazy(() => import('../pages/signup/ui'));
const Faq = React.lazy(() => import('../pages/faq'));
const Profile = React.lazy(() => import('../pages/profile'));
const Career = React.lazy(() => import('../pages/career'));
const PrivacyPolicy = React.lazy(() => import('../pages/privacy-policy'));
const CareersPrivacyPolicy = React.lazy(() => import('../pages/career-privacy-policy'));
const CaliforniaPrivacyPolicy = React.lazy(() => import('../pages/california-privacy-policy'));
const EUUKPrivacyPolicy = React.lazy(() => import('../pages/eu-uk-privacy-policy'));
const DeleteAccountPage = React.lazy(() => import('../pages/delete-account'));
const CommunityPage = React.lazy(() => import('../pages/community/ui'));
const CommunityPostPage = React.lazy(() => import('../pages/community/post-ui'));
const ReportDetailPage = React.lazy(() => import('../pages/reports/reportDetail'));
const AuthCallback = React.lazy(() => import('../pages/AuthCallback'));
const InvestorGuidePage = React.lazy(() => import('../pages/onboarding/InvestorGuide'));
const FinancialLinkPage = React.lazy(() => import('../pages/onboarding/financial-link/ui'));
const OnboardingStep1 = React.lazy(() => import('../pages/onboarding/step-1/ui'));
const OnboardingStep2 = React.lazy(() => import('../pages/onboarding/step-2/ui'));
const OnboardingStep3 = React.lazy(() => import('../pages/onboarding/step-3/ui'));
const OnboardingStep4 = React.lazy(() => import('../pages/onboarding/step-4/ui'));
const OnboardingStep5 = React.lazy(() => import('../pages/onboarding/step-5/ui'));
const OnboardingStep6 = React.lazy(() => import('../pages/onboarding/step-6/ui'));
const OnboardingStep7 = React.lazy(() => import('../pages/onboarding/step-7/ui'));
const OnboardingReviewStep = React.lazy(() => import('../pages/onboarding/step-8/ui'));
const OnboardingBankDetailsStep = React.lazy(() => import('../pages/onboarding/step-9/ui'));
const VerifyIdentityPage = React.lazy(() => import('../pages/onboarding/verify-identity/ui'));
const VerifyCompletePage = React.lazy(() => import('../pages/onboarding/verify-complete/ui'));
const MeetCeoPage = React.lazy(() => import('../pages/onboarding/meet-ceo/ui'));
const HushhUserProfilePage = React.lazy(() => import('../pages/hushh-user-profile'));
const ViewPreferencesPage = React.lazy(() => import('../pages/hushh-user-profile/view'));
const PrivacyControlsPage = React.lazy(() => import('../pages/hushh-user-profile/privacy'));
const PublicHushhProfilePage = React.lazy(() => import('../pages/hushhid'));
const HushhIDHeroDemo = React.lazy(() => import('../pages/hushhid-hero-demo'));
const KYCVerificationPage = React.lazy(() => import('../pages/kyc-verification/page'));
const KYCFormPage = React.lazy(() => import('../pages/kyc-form/page'));
const DiscoverFundA = React.lazy(() => import('../pages/discover-fund-a'));
const SellTheWallPage = React.lazy(() => import('../pages/sell-the-wall'));
const AIPoweredBerkshirePage = React.lazy(() => import('../pages/ai-powered-berkshire'));
const UserRegistration = React.lazy(() => import('../pages/UserRegistration'));
const InvestorProfilePage = React.lazy(() => import('../pages/investor-profile'));
const PublicInvestorProfilePage = React.lazy(() => import('../pages/investor/PublicInvestorProfile'));
const UserProfilePage = React.lazy(() => import('../pages/user-profile/page'));
const YourProfilePage = React.lazy(() => import('../pages/your-profile'));
const KYCDemoPage = React.lazy(() => import('../pages/kyc-demo'));
const KycFlowPage = React.lazy(() => import('../pages/kyc-flow'));
const A2APlaygroundPage = React.lazy(() => import('../pages/a2a-playground'));
const ReceiptGeneratorPage = React.lazy(() => import('../pages/receipt-generator'));
const DeveloperDocsPage = React.lazy(() => import('../pages/developer-docs'));
const HushhAIPage = React.lazy(() => import('../hushh-ai/pages'));
const HushhAILoginPage = React.lazy(() => import('../hushh-ai/presentation/pages').then(m => ({ default: m.LoginPage })));
const HushhAISignupPage = React.lazy(() => import('../hushh-ai/presentation/pages').then(m => ({ default: m.SignupPage })));
const KaiApp = React.lazy(() => import('../kai/pages'));
const KaiIndiaApp = React.lazy(() => import('../kai-india/pages'));
const HushhStudioApp = React.lazy(() => import('../hushh-studio/pages'));
const SignNDAPage = React.lazy(() => import('../pages/sign-nda'));
const DocumentViewerPage = React.lazy(() => import('../pages/document-viewer'));
const NDAAdminPage = React.lazy(() => import('../pages/nda-admin'));

// Components that might not be default exports or need specific handling
const NDARequestModalComponent = React.lazy(() => import('../components/NDARequestModal'));

export const APP_ROUTES: RouteConfig[] = [
  { path: '/', component: HomePage, hasTopMargin: false, showNavbar: false, showFooter: false, showMobileNav: false },
  { path: '/about/leadership', component: Leadership, hasTopMargin: true, showNavbar: true, showFooter: true, showMobileNav: true },
  { path: '/about/philosophy', component: Philosophy, hasTopMargin: true, showNavbar: true, showFooter: true, showMobileNav: true },
  { path: '/login', component: LoginPage, hasTopMargin: false, showNavbar: false, showFooter: false, showMobileNav: false },
  { path: '/contact', component: Contact, hasTopMargin: true, showNavbar: true, showFooter: true, showMobileNav: true },
  { path: '/benefits', component: BenefitsPage, hasTopMargin: true, showNavbar: true, showFooter: true, showMobileNav: true },
  { path: '/services/consumers', component: Consumers, hasTopMargin: true, showNavbar: true, showFooter: true, showMobileNav: true },
  { path: '/services/business', component: Business, hasTopMargin: true, showNavbar: true, showFooter: true, showMobileNav: true },
  { path: '/signup', component: SignupPage, hasTopMargin: false, showNavbar: false, showFooter: false, showMobileNav: false },
  { path: '/faq', component: Faq, hasTopMargin: true, showNavbar: true, showFooter: true, showMobileNav: true },
  { path: '/profile', component: Profile, authRequired: true, hasTopMargin: false, showNavbar: false, showFooter: false, showMobileNav: false },
  { path: '/career', component: Career, hasTopMargin: true, showNavbar: true, showFooter: true, showMobileNav: true },
  { path: '/career/*', component: Career, hasTopMargin: true, showNavbar: true, showFooter: true, showMobileNav: true },
  { path: '/careers', component: Career, hasTopMargin: true, showNavbar: true, showFooter: true, showMobileNav: true }, // Alias
  { path: '/privacy-policy', component: PrivacyPolicy, hasTopMargin: true, showNavbar: true, showFooter: true, showMobileNav: true },
  { path: '/career-privacy-policy', component: CareersPrivacyPolicy, hasTopMargin: true, showNavbar: true, showFooter: true, showMobileNav: true },
  { path: '/carrer-privacy-policy', component: CareersPrivacyPolicy, hasTopMargin: true, showNavbar: true, showFooter: true, showMobileNav: true }, // Fix typo alias
  { path: '/california-privacy-policy', component: CaliforniaPrivacyPolicy, hasTopMargin: true, showNavbar: true, showFooter: true, showMobileNav: true },
  { path: '/eu-uk-jobs-privacy-policy', component: EUUKPrivacyPolicy, hasTopMargin: true, showNavbar: true, showFooter: true, showMobileNav: true },
  { path: '/delete-account', component: DeleteAccountPage, authRequired: true, hasTopMargin: false, showNavbar: false, showFooter: false, showMobileNav: false },
  { path: '/community', component: CommunityPage, hasTopMargin: false, showNavbar: false, showFooter: false, showMobileNav: false },
  { path: '/community/*', component: CommunityPostPage, hasTopMargin: false, showNavbar: false, showFooter: false, showMobileNav: false },
  { path: '/reports/:id', component: ReportDetailPage, hasTopMargin: true, showNavbar: true, showFooter: true, showMobileNav: true },
  { path: '/auth/callback', component: AuthCallback, hasTopMargin: false, showNavbar: false, showFooter: false, showMobileNav: false },
  
  // Onboarding & Investor
  { path: '/investor-guide', component: InvestorGuidePage, hasTopMargin: false, showNavbar: false, showFooter: false, showMobileNav: false },
  { path: '/onboarding/financial-link', component: FinancialLinkPage, protected: true, hasTopMargin: false, showNavbar: false, showFooter: false, showMobileNav: false, showTicker: false },
  { path: '/onboarding/step-1', component: OnboardingStep1, protected: true, hasTopMargin: false, showNavbar: false, showFooter: false, showMobileNav: false, showTicker: false },
  { path: '/onboarding/step-2', component: OnboardingStep2, protected: true, hasTopMargin: false, showNavbar: false, showFooter: false, showMobileNav: false, showTicker: false },
  { path: '/onboarding/step-3', component: OnboardingStep3, protected: true, hasTopMargin: false, showNavbar: false, showFooter: false, showMobileNav: false, showTicker: false },
  { path: '/onboarding/step-4', component: OnboardingStep4, protected: true, hasTopMargin: false, showNavbar: false, showFooter: false, showMobileNav: false, showTicker: false },
  { path: '/onboarding/step-5', component: OnboardingStep5, protected: true, hasTopMargin: false, showNavbar: false, showFooter: false, showMobileNav: false, showTicker: false },
  { path: '/onboarding/step-6', component: OnboardingStep6, protected: true, hasTopMargin: false, showNavbar: false, showFooter: false, showMobileNav: false, showTicker: false },
  { path: '/onboarding/step-7', component: OnboardingStep7, protected: true, hasTopMargin: false, showNavbar: false, showFooter: false, showMobileNav: false, showTicker: false },
  { path: '/onboarding/step-8', component: OnboardingReviewStep, protected: true, hasTopMargin: false, showNavbar: false, showFooter: false, showMobileNav: false, showTicker: false },
  { path: '/onboarding/step-9', component: OnboardingBankDetailsStep, protected: true, hasTopMargin: false, showNavbar: false, showFooter: false, showMobileNav: false, showTicker: false },
  { path: '/onboarding/verify', component: VerifyIdentityPage, protected: true, hasTopMargin: false, showNavbar: false, showFooter: false, showMobileNav: false, showTicker: false },
  { path: '/onboarding/verify-complete', component: VerifyCompletePage, protected: true, hasTopMargin: false, showNavbar: false, showFooter: false, showMobileNav: false, showTicker: false },
  { path: '/onboarding/meet-ceo', component: MeetCeoPage, protected: true, hasTopMargin: false, showNavbar: false, showFooter: false, showMobileNav: false, showTicker: false },
  
  // User Profile
  { path: '/hushh-user-profile', component: HushhUserProfilePage, protected: true, hasTopMargin: false, showNavbar: false, showFooter: false, showMobileNav: false, showTicker: false },
  { path: '/hushh-user-profile/view', component: ViewPreferencesPage, protected: true, hasTopMargin: false, showNavbar: false, showFooter: false, showMobileNav: false, showTicker: false },
  { path: '/hushh-user-profile/privacy', component: PrivacyControlsPage, protected: true, hasTopMargin: false, showNavbar: false, showFooter: false, showMobileNav: false, showTicker: false },
  { path: '/profile/:id', component: ViewPreferencesPage, authRequired: true, hasTopMargin: true, showNavbar: true, showFooter: true, showMobileNav: true },
  { path: '/hushhid/:id', component: PublicHushhProfilePage, hasTopMargin: true, showNavbar: true, showFooter: true, showMobileNav: true },
  { path: '/hushhid-hero-demo', component: HushhIDHeroDemo, hasTopMargin: true, showNavbar: true, showFooter: true, showMobileNav: true },
  
  // KYC & Tools
  { path: '/kyc-verification', component: KYCVerificationPage, hasTopMargin: false, showNavbar: false, showFooter: false, showMobileNav: false },
  { path: '/kyc-form', component: KYCFormPage, hasTopMargin: false, showNavbar: false, showFooter: false, showMobileNav: false },
  { path: '/discover-fund-a', component: DiscoverFundA, hasTopMargin: false, showNavbar: false, showFooter: false, showMobileNav: false },
  { path: '/sell-the-wall', component: SellTheWallPage, hasTopMargin: true, showNavbar: true, showFooter: true, showMobileNav: true },
  { path: '/ai-powered-berkshire', component: AIPoweredBerkshirePage, hasTopMargin: true, showNavbar: true, showFooter: true, showMobileNav: true },
  { path: '/user-registration', component: UserRegistration, protected: true, hasTopMargin: false, showNavbar: false, showFooter: false, showMobileNav: false },
  { path: '/nda-form', component: NDARequestModalComponent, authRequired: true, hasTopMargin: true, showNavbar: true, showFooter: true, showMobileNav: true },
  { path: '/investor-profile', component: InvestorProfilePage, protected: true, hasTopMargin: false, showNavbar: false, showFooter: false, showMobileNav: false },
  { path: '/investor/:slug', component: PublicInvestorProfilePage, hasTopMargin: false, showNavbar: false, showFooter: false, showMobileNav: false },
  { path: '/user-profile', component: UserProfilePage, authRequired: true, hasTopMargin: true, showNavbar: true, showFooter: true, showMobileNav: true },
  { path: '/your-profile', component: YourProfilePage, authRequired: true, hasTopMargin: true, showNavbar: true, showFooter: true, showMobileNav: true },
  { path: '/kyc-demo', component: KYCDemoPage, hasTopMargin: false, showNavbar: false, showFooter: false, showMobileNav: false },
  { path: '/kyc-flow', component: KycFlowPage, hasTopMargin: false, showNavbar: false, showFooter: false, showMobileNav: false },
  { path: '/a2a-playground', component: A2APlaygroundPage, hasTopMargin: false, showNavbar: false, showFooter: false, showMobileNav: false },
  { path: '/receipt-generator', component: ReceiptGeneratorPage, hasTopMargin: true, showNavbar: true, showFooter: true, showMobileNav: true },
  { path: '/developer-docs', component: DeveloperDocsPage, hasTopMargin: true, showNavbar: true, showFooter: true, showMobileNav: true },
  
  // Special Apps
  { path: '/hushh-ai', component: HushhAIPage, hasTopMargin: false, showNavbar: false, showFooter: false, showMobileNav: false },
  { path: '/hushh-ai/login', component: HushhAILoginPage, hasTopMargin: false, showNavbar: false, showFooter: false, showMobileNav: false },
  { path: '/hushh-ai/signup', component: HushhAISignupPage, hasTopMargin: false, showNavbar: false, showFooter: false, showMobileNav: false },
  { path: '/kai', component: KaiApp, hasTopMargin: false, showNavbar: false, showFooter: false, showMobileNav: false },
  { path: '/kai-india', component: KaiIndiaApp, hasTopMargin: false, showNavbar: false, showFooter: false, showMobileNav: false },
  { path: '/studio', component: HushhStudioApp, hasTopMargin: false, showNavbar: false, showFooter: false, showMobileNav: false },
  
  // Legal & NDA
  { path: '/sign-nda', component: SignNDAPage, hasTopMargin: false, showNavbar: false, showFooter: false, showMobileNav: false },
  { path: '/document-viewer', component: DocumentViewerPage, hasTopMargin: false, showNavbar: false, showFooter: false, showMobileNav: false },
  { path: '/nda-admin', component: NDAAdminPage, hasTopMargin: true, showNavbar: true, showFooter: true, showMobileNav: true },
];
