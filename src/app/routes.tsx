import { createBrowserRouter } from 'react-router';
import React, { Suspense } from 'react';
import Root from './pages/Root';
import Welcome from './pages/onboarding/Welcome';
// Keep critical flow standard, split everything else
import PhoneInput from './pages/onboarding/PhoneInput';
import BasicDetails from './pages/onboarding/BasicDetails';
import IncomeSandbox from './pages/onboarding/IncomeSandbox';
import PlanSelection from './pages/onboarding/PlanSelection';
import Payment from './pages/onboarding/Payment';
import Success from './pages/onboarding/Success';

const Dashboard = React.lazy(() => import('./pages/worker/Dashboard'));
const DisruptionLive = React.lazy(() => import('./pages/worker/DisruptionLive'));
const ClaimsHistory = React.lazy(() => import('./pages/worker/ClaimsHistory'));
const PolicyManagement = React.lazy(() => import('./pages/worker/PolicyManagement'));
const PolicyDocument = React.lazy(() => import('./pages/worker/PolicyDocument'));
const Notifications = React.lazy(() => import('./pages/worker/Notifications'));

const AdminOverview = React.lazy(() => import('./pages/admin/Overview'));
const AdminHeatMap = React.lazy(() => import('./pages/admin/HeatMap'));
const AdminClaimsPipeline = React.lazy(() => import('./pages/admin/ClaimsPipeline'));
const AdminFraudReview = React.lazy(() => import('./pages/admin/FraudReview'));
const AdminAnalytics = React.lazy(() => import('./pages/admin/Analytics'));

const NotFound = React.lazy(() => import('./pages/NotFound'));

// A sleek fallback for Suspense matching the dark fintech theme
const SuspenseFallback = () => (
   <div className="w-full h-full min-h-screen flex items-center justify-center bg-background pointer-events-none">
     <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
   </div>
);

// Wrapper
const Loadable = (Component: any) => (props: any) => (
  <Suspense fallback={<SuspenseFallback />}>
    <Component {...props} />
  </Suspense>
);

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Root,
    children: [
      { index: true, Component: Welcome },
      
      // Onboarding Flow
      { path: 'onboarding/welcome', Component: Welcome },
      { path: 'onboarding/phone', Component: PhoneInput },
      { path: 'onboarding/details', Component: BasicDetails },
      { path: 'onboarding/sandbox', Component: IncomeSandbox },
      { path: 'onboarding/plans', Component: PlanSelection },
      { path: 'onboarding/payment', Component: Payment },
      { path: 'onboarding/success', Component: Success },
      
      // Worker App
      { path: 'dashboard', Component: Loadable(Dashboard) },
      { path: 'disruption-live', Component: Loadable(DisruptionLive) },
      { path: 'claims-history', Component: Loadable(ClaimsHistory) },
      { path: 'policy-management', Component: Loadable(PolicyManagement) },
      { path: 'policy-document', Component: Loadable(PolicyDocument) },
      { path: 'notifications', Component: Loadable(Notifications) },
      
      // Admin Dashboard
      { path: 'admin/overview', Component: Loadable(AdminOverview) },
      { path: 'admin/heat-map', Component: Loadable(AdminHeatMap) },
      { path: 'admin/claims-pipeline', Component: Loadable(AdminClaimsPipeline) },
      { path: 'admin/fraud-review', Component: Loadable(AdminFraudReview) },
      { path: 'admin/analytics', Component: Loadable(AdminAnalytics) },
      
      { path: '*', Component: Loadable(NotFound) },
    ],
  },
]);
