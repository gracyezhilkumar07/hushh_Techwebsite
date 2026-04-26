import { lazy } from 'react';
import { Navigate, type RouteObject } from 'react-router';
import AuthGuard from '../components/guards/AuthGuard';
import GuestGuard from '../components/guards/GuestGuard';
import AuthLayout from '../components/layout/AuthLayout';
import BlankLayout from '../components/layout/BlankLayout';
import DashboardLayout from '../components/layout/DashboardLayout';
import HomeLayout from '../components/layout/HomeLayout';
import LandingLayout from '../components/layout/LandingLayout';

// Lazy imports
const LoginPage = lazy(() => import('../pages/auth/login/login'));
const RegisterPage = lazy(() => import('../pages/auth/register/register'));
const DashboardPage = lazy(() => import('../pages/dashboard/Dashboard'));
const VerifyOtpsPage = lazy(() => import('../pages/auth/verifyOtps/verifyOtps'));
const CreatePasswordPage = lazy(() => import('../pages/auth/createPassword/createPassword'));
const InitialProfilePage = lazy(() => import('../pages/users/initialProfile'));
const ProfilePage = lazy(() => import('../pages/users/profile'));
const SetupPhone = lazy(() => import('../pages/auth/setupPhone/setupPhone'));
const ForgotPassword = lazy(() => import('../pages/auth/forgotPassword/forgotPassword'));
const ResetPassword = lazy(() => import('../pages/auth/resetPassword/resetPassword'));
const CheckoutPage = lazy(() => import('../pages/checkout/checkout'));
const PolicyDetails = lazy(() => import('../pages/policyDetails/policyDetails'));
const Chat = lazy(() => import('../pages/chat/chat'));
const LockerInsuranceCategory = lazy(() => import('../pages/locker/lockerInsuranceCategory'));
const LockerPage = lazy(() => import('../pages/locker/locker'));
const SecureAccountPage = lazy(() => import('../pages/users/secureAccount'));
const PartnerFundPage = lazy(() => import('../pages/partnerFund/partnerFund'));
const AUOfferPage = lazy(() => import('@common/components/auOffer/AUOfferPage'));
const AGRSubmittedPage = lazy(() => import('../pages/agr/components/agrSubmitted'));
const TermsAndConditions = lazy(() => import('../pages/termsAndConditions/termsAndCondition'));
const PrivacyPolicy = lazy(() => import('../pages/privacyPolicy/privacyPolicy'));
const GovernmentRebate = lazy(() => import('../pages/staticPages/governmentRebate'));
const MedicareLevy = lazy(() => import('../pages/staticPages/medicareLevy'));
const MedicareLevySurcharge = lazy(() => import('../pages/staticPages/medicareLevySurcharge'));
const SinglesCover = lazy(() => import('../pages/staticPages/singlesCover'));
const HospitalAndExtras = lazy(() => import('../pages/staticPages/hospitalAndExtras'));
const LifetimeHealthCover = lazy(() => import('../pages/staticPages/lifetimeHealthCover'));
const HospitalOnlyCover = lazy(() => import('../pages/staticPages/hospitalOnlyCover'));
const AmbulanceCover = lazy(() => import('../pages/staticPages/ambulanceCover'));
const FamilyCover = lazy(() => import('../pages/staticPages/familyCover'));
const CouplesCover = lazy(() => import('../pages/staticPages/couplesCover'));
const SingleParentCover = lazy(() => import('../pages/staticPages/singleParentCover'));
const SeniorsCover = lazy(() => import('../pages/staticPages/seniorsCover'));
const PregnancyCover = lazy(() => import('../pages/staticPages/pregnancyCover'));
const AboutUs = lazy(() => import('../pages/staticPages/aboutUs'));
const HealthInsurance = lazy(() => import('../pages/healthInsurance/healthInsurance'));
const Quotes = lazy(() => import('../pages/quotes/Quotes'));
const QuotesList = lazy(() => import('../pages/quotes/QuotesList'));
const QuoteDetailsPage = lazy(() => import('../pages/quotes/QuoteDetailsPage'));
const PaymentFail = lazy(() => import('../pages/checkout/paymentFail'));
const PaymentSuccess = lazy(() => import('../pages/checkout/paymentSuccess'));
const ComparePolicies = lazy(() => import('../pages/comparePolicies/comparePolicies'));
const AuthorizationRequired = lazy(() => import('../pages/errorPages/AuthorizationRequired'));
const NotFound = lazy(() => import('../pages/errorPages/NotFound'));
const ServerError = lazy(() => import('../pages/errorPages/ServerError'));
const LockerPolicyDetails = lazy(() => import('../pages/locker/lockerPolicyDetails'));
const ContactUs = lazy(() => import('../pages/staticPages/contactUs'));
const LandingPage = lazy(() => import('../pages/landing'));
const AffiliateLandingPage = lazy(() => import('../pages/affiliateLanding'));
const MacquarieEquityResearch = lazy(() => import('../pages/staticPages/macquarieEquityResearch'));

const IS_STAGING = import.meta.env.VITE_IS_STAGING === 'true';

// Helper wrapper
const routes: RouteObject[] = [
  {
    path: '/',
    element: <HomeLayout />,
    children: [
      {
        path: '/',
        element: <DashboardPage />
      },
      {
        path: '/dashboard',
        element: <Navigate to="/" replace />
      },
      {
        path: '/home',
        element: <Navigate to="/" replace />
      },
      {
        path: '/partner-fund',
        element: <PartnerFundPage />
      },
      {
        path: '/terms/auf',
        element: <AUOfferPage />
      },
      {
        path: 'terms-and-conditions',
        element: <TermsAndConditions />
      },
      {
        path: '/privacy-policy',
        element: <PrivacyPolicy />
      },
      {
        path: '/about-us',
        element: <AboutUs />
      },
      {
        path: '/contact-us',
        element: <ContactUs />
      },
      {
        path: '/macquarie-equity-research',
        element: <MacquarieEquityResearch />
      },
      {
        path: '/health-insurance',
        children: [
          {
            path: '',
            element: <HealthInsurance />
          },
          {
            path: 'private-health-insurance-rebate',
            element: <GovernmentRebate />
          },
          {
            path: 'medicare-levy',
            element: <MedicareLevy />
          },
          {
            path: 'medicare-levy-surcharge',
            element: <MedicareLevySurcharge />
          },
          {
            path: 'singles-cover',
            element: <SinglesCover />
          },
          {
            path: 'hospital-and-extras-cover',
            element: <HospitalAndExtras />
          },
          {
            path: 'lifetime-health-cover',
            element: <LifetimeHealthCover />
          },
          {
            path: 'hospital-only-cover',
            element: <HospitalOnlyCover />
          },
          {
            path: 'ambulance-cover',
            element: <AmbulanceCover />
          },
          {
            path: 'family-cover',
            element: <FamilyCover />
          },
          {
            path: 'couples-cover',
            element: <CouplesCover />
          },
          {
            path: 'single-parent-cover',
            element: <SingleParentCover />
          },
          {
            path: 'seniors-cover',
            element: <SeniorsCover />
          },
          {
            path: 'pregnancy-cover',
            element: <PregnancyCover />
          }
        ]
      }
    ]
  },
  {
    path: '/',
    element: <AuthLayout />,
    children: [
      {
        path: '/login',
        element: (
          <GuestGuard>
            <LoginPage />
          </GuestGuard>
        )
      },
      ...(!IS_STAGING
        ? [
            {
              path: '/register',
              element: (
                <GuestGuard>
                  <RegisterPage />
                </GuestGuard>
              )
            },
            {
              path: '/forgot-password',
              element: (
                <GuestGuard>
                  <ForgotPassword />
                </GuestGuard>
              )
            },
            {
              path: '/reset-password',
              element: (
                <GuestGuard>
                  <ResetPassword />
                </GuestGuard>
              )
            },
            {
              path: '/setup-phone',
              element: (
                <AuthGuard isGuestAllowed={false}>
                  <SetupPhone />
                </AuthGuard>
              )
            },
            {
              path: '/verify',
              element: <VerifyOtpsPage />
            },
            {
              path: '/create-password',
              element: (
                <AuthGuard>
                  <CreatePasswordPage />
                </AuthGuard>
              )
            },
            {
              path: '/create-password/:passwordToken',
              element: (
                <GuestGuard>
                  <CreatePasswordPage />
                </GuestGuard>
              )
            },
            {
              path: '/initial-profile',
              element: (
                <AuthGuard isGuestAllowed={false}>
                  <InitialProfilePage />
                </AuthGuard>
              )
            },
            {
              path: '/secure-account',
              element: (
                <AuthGuard isGuestAllowed={false}>
                  <SecureAccountPage />
                </AuthGuard>
              )
            }
          ]
        : [])
    ]
  },
  {
    path: '/',
    element: <BlankLayout />,
    children: [
      {
        path: '/initial-profile',
        element: (
          <AuthGuard isGuestAllowed={false}>
            <InitialProfilePage />
          </AuthGuard>
        )
      },
      {
        path: '/chat/:conversationId?/:sessionId?',
        element: (
          <AuthGuard isGuestAllowed={true}>
            <Chat />
          </AuthGuard>
        )
      }
    ]
  },
  {
    path: '/',
    element: <DashboardLayout />,
    children: [
      {
        path: '/profile',
        element: (
          <AuthGuard isGuestAllowed={false}>
            <ProfilePage />
          </AuthGuard>
        )
      },
      {
        path: '/locker',
        children: [
          {
            index: true,
            element: (
              <AuthGuard isGuestAllowed={false}>
                <LockerInsuranceCategory />
              </AuthGuard>
            )
          },
          {
            path: 'health',
            element: (
              <AuthGuard isGuestAllowed={false}>
                <LockerPage />
              </AuthGuard>
            )
          }
        ]
      },
      {
        path: '/locker-policy-details/:id',
        element: (
          <AuthGuard isGuestAllowed={false}>
            <LockerPolicyDetails />
          </AuthGuard>
        )
      },
      {
        path: '/quotes',
        children: [
          {
            index: true,
            element: (
              <AuthGuard isGuestAllowed={false}>
                <Quotes />
              </AuthGuard>
            )
          },
          {
            path: 'health',
            element: (
              <AuthGuard isGuestAllowed={false}>
                <QuotesList />
              </AuthGuard>
            )
          }
        ]
      },
      {
        path: '/quote-details/:id',
        element: (
          <AuthGuard isGuestAllowed={false}>
            <QuoteDetailsPage />
          </AuthGuard>
        )
      },
      {
        path: '/chat/:conversationId/compare/:id',
        element: (
          <AuthGuard isGuestAllowed={true}>
            <ComparePolicies />
          </AuthGuard>
        )
      },
      {
        path: '/checkout/:policyId/:recommendationId/:conversationId?/:variantId?/:transactionId?',
        element: (
          <AuthGuard isGuestAllowed={false}>
            <CheckoutPage />
          </AuthGuard>
        )
      },
      {
        path: '/policy-details/:policyId/:recommendationId/:conversationId?/:variantId?',
        element: (
          <AuthGuard isGuestAllowed={true}>
            <PolicyDetails />
          </AuthGuard>
        )
      },
      {
        path: '/policy-purchase-success/:transactionId?',
        element: (
          <AuthGuard isGuestAllowed={false}>
            <PaymentSuccess />
          </AuthGuard>
        )
      },
      {
        path: '/policy-purchase-fail/:recId/:comparisonId/:conversationId/:variantId/:transactionId',
        element: (
          <AuthGuard isGuestAllowed={false}>
            <PaymentFail />
          </AuthGuard>
        )
      },
      {
        path: '/agr-submitted',
        element: (
          <AuthGuard>
            <AGRSubmittedPage />
          </AuthGuard>
        )
      }
    ]
  },
  {
    path: '/',
    element: <LandingLayout />,
    children: [
      {
        path: '/health-insurance-made-easy',
        element: <LandingPage />
      },
      {
        path: '/switch-health-insurance',
        element: <LandingPage />
      },
      {
        path: '/affiliates/:partnerId',
        element: <AffiliateLandingPage />
      }
    ]
  },
  {
    path: '*',
    element: <HomeLayout />,
    children: [
      {
        path: '401',
        element: <AuthorizationRequired />
      },
      {
        path: '404',
        element: <NotFound />
      },
      {
        path: '500',
        element: <ServerError />
      },
      {
        path: '*',
        element: <NotFound />
      }
    ]
  }
];

export default routes;
