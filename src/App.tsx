import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import Layout from './components/Layout';

// Lazy load actual pages to prevent large bundle generation
const LandingPage = lazy(() => import('./pages/LandingPage'));
const ExplorePage = lazy(() => import('./pages/ExplorePage'));
const ProjectDetail = lazy(() => import('./pages/ProjectDetail'));
const StudioPage = lazy(() => import('./pages/StudioPage'));
const CopilotPage = lazy(() => import('./pages/CopilotPage'));
const FundPage = lazy(() => import('./pages/FundPage'));
const FundDetailPage = lazy(() => import('./pages/FundDetailPage'));
const CreateFundPage = lazy(() => import('./pages/CreateFundPage'));
const LaunchpadPage = lazy(() => import('./pages/LaunchpadPage'));
const PortfolioPage = lazy(() => import('./pages/PortfolioPage'));
const DevHubPage = lazy(() => import('./pages/DevHubPage'));
const WalletSDKDocPage = lazy(() => import('./pages/WalletSDKDocPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));

// A sleek visual loading screen while codechunks load
function RouteLoading() {
  return (
    <div className="h-full w-full bg-[#07080F] flex flex-col items-center justify-center text-gray-400 gap-3 font-mono text-xs py-24 select-none">
      <div className="w-10 h-10 rounded-xl bg-[#635BFF] flex items-center justify-center animate-spin text-white font-black shadow-lg shadow-[#635BFF]/30">
        VC
      </div>
      <span className="tracking-wider animate-pulse pt-2 text-[#837BFF]">CONNECTING VIBECODER NODE CHANNEL...</span>
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <Suspense fallback={<RouteLoading />}>
        <Routes>
          {/* Publicly visible outer brand page without general sidebars */}
          <Route path="/" element={<LandingPage />} />

          {/* Core Authed/DeFi workspace routes with Layout */}
          <Route element={<Layout />}>
            <Route path="/explore" element={<ExplorePage />} />
            <Route path="/project/:id" element={<ProjectDetail />} />
            <Route path="/studio" element={<StudioPage />} />
            <Route path="/copilot" element={<CopilotPage />} />
            <Route path="/fund" element={<FundPage />} />
            <Route path="/fund/:id" element={<FundDetailPage />} />
            <Route path="/fund/create" element={<CreateFundPage />} />
            <Route path="/launchpad" element={<LaunchpadPage />} />
            <Route path="/portfolio" element={<PortfolioPage />} />
            <Route path="/devhub" element={<DevHubPage />} />
            <Route path="/devhub/docs" element={<WalletSDKDocPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>

          {/* Safe fallback fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </HashRouter>
  );
}
