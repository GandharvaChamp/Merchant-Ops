import {
  LayoutDashboard,
  TrendingUp,
  ShieldCheck,
  FileSpreadsheet,
  MessageSquareText,
  Lightbulb,
  FileBarChart2,
  Settings,
} from 'lucide-react';

export const NAV_ITEMS = [
  { path: '/', label: 'Overview', icon: LayoutDashboard },
  { path: '/growth', label: 'Growth Intelligence', icon: TrendingUp },
  { path: '/readiness', label: 'Financial Readiness', icon: ShieldCheck },
  { path: '/records', label: 'Tax & Records', icon: FileSpreadsheet },
  { path: '/assistant', label: 'AI Assistant', icon: MessageSquareText },
  { path: '/recommendations', label: 'Recommendations', icon: Lightbulb },
  { path: '/reports', label: 'Reports', icon: FileBarChart2 },
  { path: '/settings', label: 'Settings', icon: Settings },
] as const;
