import { SalesIntelligenceDashboard } from '@/components/sales-intelligence/SalesIntelligenceDashboard';

export default function SalesIntelligencePage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <SalesIntelligenceDashboard />
    </div>
  );
}

export const metadata = {
  title: 'Sales Intelligence Demo - AE Productivity Agent',
  description: 'Comprehensive prospect research and competitive intelligence powered by ZoomInfo, Cognism, and Apollo',
};