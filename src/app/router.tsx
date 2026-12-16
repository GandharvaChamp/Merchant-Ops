import { createBrowserRouter } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { OverviewPage } from '../features/overview/OverviewPage';
import { GrowthPage } from '../features/growth/GrowthPage';
import { ReadinessPage } from '../features/readiness/ReadinessPage';
import { RecordsPage } from '../features/records/RecordsPage';
import { AssistantPage } from '../features/assistant/AssistantPage';
import { RecommendationsPage } from '../features/recommendations/RecommendationsPage';
import { ReportsPage } from '../features/reports/ReportsPage';
import { SettingsPage } from '../features/settings/SettingsPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <OverviewPage /> },
      { path: 'growth', element: <GrowthPage /> },
      { path: 'readiness', element: <ReadinessPage /> },
      { path: 'records', element: <RecordsPage /> },
      { path: 'assistant', element: <AssistantPage /> },
      { path: 'recommendations', element: <RecommendationsPage /> },
      { path: 'reports', element: <ReportsPage /> },
      { path: 'settings', element: <SettingsPage /> },
    ],
  },
]);
