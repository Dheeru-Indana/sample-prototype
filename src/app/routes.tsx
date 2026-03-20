import { createBrowserRouter } from 'react-router';
import Root from './pages/Root';
import Welcome from './pages/onboarding/Welcome';
import PhoneInput from './pages/onboarding/PhoneInput';
import BasicDetails from './pages/onboarding/BasicDetails';
import IncomeSandbox from './pages/onboarding/IncomeSandbox';
import PlanSelection from './pages/onboarding/PlanSelection';
import Payment from './pages/onboarding/Payment';
import Success from './pages/onboarding/Success';
import Dashboard from './pages/worker/Dashboard';
import DisruptionLive from './pages/worker/DisruptionLive';
import ClaimsHistory from './pages/worker/ClaimsHistory';
import PolicyManagement from './pages/worker/PolicyManagement';
import Notifications from './pages/worker/Notifications';
import AdminOverview from './pages/admin/Overview';
import AdminHeatMap from './pages/admin/HeatMap';
import AdminClaimsPipeline from './pages/admin/ClaimsPipeline';
import AdminFraudReview from './pages/admin/FraudReview';
import AdminAnalytics from './pages/admin/Analytics';
import NotFound from './pages/NotFound';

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
      { path: 'dashboard', Component: Dashboard },
      { path: 'disruption-live', Component: DisruptionLive },
      { path: 'claims-history', Component: ClaimsHistory },
      { path: 'policy-management', Component: PolicyManagement },
      { path: 'notifications', Component: Notifications },
      
      // Admin Dashboard
      { path: 'admin/overview', Component: AdminOverview },
      { path: 'admin/heat-map', Component: AdminHeatMap },
      { path: 'admin/claims-pipeline', Component: AdminClaimsPipeline },
      { path: 'admin/fraud-review', Component: AdminFraudReview },
      { path: 'admin/analytics', Component: AdminAnalytics },
      
      { path: '*', Component: NotFound },
    ],
  },
]);
