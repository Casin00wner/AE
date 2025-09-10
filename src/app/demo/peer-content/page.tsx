import { PeerContentDashboard } from '@/components/peer-content';

export default function PeerContentDemo() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Peer Content Creation System
              </h1>
              <p className="text-gray-600">
                Community-driven knowledge sharing platform for AE productivity
              </p>
            </div>
            <div className="text-sm text-gray-500">
              Demo Environment
            </div>
          </div>
        </div>
      </div>

      <PeerContentDashboard />
    </div>
  );
}