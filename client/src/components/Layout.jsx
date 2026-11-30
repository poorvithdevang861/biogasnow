import React from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { Leaf, ArrowLeft, User, MapPin, Flame, Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';
import { useProfile } from '../context/ProfileContext';

export function Layout({ children }) {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const isHome = location.pathname === '/';
  const { activeProfile } = useProfile();

  const currentTab = searchParams.get('tab') || 'onboarding';

  // Landing page: Proper modern website navigation bar & footer
  if (isHome) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-zinc-900 font-sans selection:bg-forest-100 selection:text-forest-900">
        {/* Modern Website Header */}
        <header className="sticky top-0 z-50 bg-[#FAFAF8]/90 backdrop-blur-md border-b border-zinc-200/70">
          <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
            {/* Brand Logo */}
            <Link
              to="/"
              className="flex items-center gap-2 group cursor-pointer"
            >
              <div className="w-7 h-7 rounded-lg bg-forest-900 flex items-center justify-center text-white font-bold text-xs shadow-xs group-hover:scale-105 transition-transform">
                BN
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-bold text-base text-zinc-900 tracking-tight">BiogasNow</span>
                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-semibold text-forest-800 bg-forest-50 px-2 py-0.5 rounded-full border border-forest-200/70">
                  <span className="w-1.5 h-1.5 rounded-full bg-forest-700 animate-pulse" />
                  Circular Loop
                </span>
              </div>
            </Link>

            {/* In-page Anchor Links */}
            <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-zinc-600">
              <a href="#how-it-works" className="hover:text-zinc-900 transition-colors">
                How It Works
              </a>
              <a href="#workflows" className="hover:text-zinc-900 transition-colors">
                Two Workflows
              </a>
              <a href="#simulator" className="hover:text-zinc-900 transition-colors">
                Live Simulator
              </a>
              <a href="#comparison" className="hover:text-zinc-900 transition-colors">
                LPG vs Biogas
              </a>
            </nav>

            {/* Quick Action CTAs */}
            <div className="flex items-center gap-2">
              <Link
                to="/waste-provider"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-800 bg-white hover:bg-zinc-50 border border-zinc-200/90 px-3 py-1.5 rounded-lg transition-colors cursor-pointer shadow-2xs"
              >
                <Leaf size={13} className="text-forest-800" />
                <span className="hidden sm:inline">Supply</span> Waste
              </Link>
              <Link
                to="/consumer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-forest-900 hover:bg-forest-800 px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer shadow-2xs"
              >
                <Flame size={13} className="text-white" />
                <span>Get Fuel (Save 41%)</span>
              </Link>
            </div>
          </div>
        </header>

        {/* Main Landing Page Content */}
        <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-10">
          {children}
        </main>

        {/* Website Footer */}
        <footer className="border-t border-zinc-200/80 bg-white/70 py-8 text-xs text-zinc-500">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 rounded bg-forest-900 text-white flex items-center justify-center text-[10px] font-bold">
                BN
              </div>
              <span className="font-semibold text-zinc-900">BiogasNow</span>
              <span className="text-zinc-300">·</span>
              <span>Decentralized Circular Cooking Fuel Loop</span>
            </div>

            <div className="flex items-center gap-4 text-[11px]">
              <Link to="/waste-provider" className="hover:text-forest-900 transition-colors font-medium">
                Waste Provider Portal
              </Link>
              <span className="text-zinc-300">·</span>
              <Link to="/consumer" className="hover:text-forest-900 transition-colors font-medium">
                Biogas Offtake Portal
              </Link>
              <span className="text-zinc-300">·</span>
              <span className="inline-flex items-center gap-1 text-forest-800 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-forest-700" /> Bengaluru Micro-Hub Active
              </span>
            </div>
          </div>
        </footer>
      </div>
    );
  }

  // Workflow pages: Quiet, distraction-free in-workflow header
  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-zinc-900 font-sans selection:bg-forest-100 selection:text-forest-900">
      {/* Workflow-Specific Quiet Navbar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-zinc-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
        <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 h-13 flex items-center justify-between gap-3">
          {/* Left: Return to Overview / Brand */}
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-zinc-500 hover:text-zinc-900 transition-colors py-1 px-2 -ml-2 rounded-lg hover:bg-zinc-100 cursor-pointer"
            title="Return to Landing Page"
          >
            <ArrowLeft size={14} className="stroke-[1.75]" />
            <div className="flex items-center gap-1.5 text-zinc-900">
              <span className="w-1.5 h-1.5 rounded-full bg-forest-900" aria-hidden="true" />
              <span className="font-semibold text-sm tracking-tight">BiogasNow</span>
            </div>
          </Link>

          {/* Center: Onboarding & Profile Tabs */}
          <nav className="flex items-center gap-1 text-xs font-medium bg-zinc-100/80 p-0.5 rounded-lg border border-zinc-200/60">
            <Link
              to={location.pathname}
              className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                currentTab === 'onboarding'
                  ? 'bg-forest-900 text-white shadow-xs font-medium'
                  : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-200/50'
              }`}
            >
              Onboarding
            </Link>
            <Link
              to={`${location.pathname}?tab=profile`}
              className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                currentTab === 'profile'
                  ? 'bg-forest-900 text-white shadow-xs font-medium'
                  : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-200/50'
              }`}
            >
              Profile & Details
            </Link>
          </nav>

          {/* Right: Active Entity Info */}
          <div className="flex items-center gap-2 text-xs">
            <div className="hidden sm:flex flex-col text-right leading-none max-w-[150px]">
              <span className="font-medium text-zinc-900 truncate">
                {activeProfile.name}
              </span>
              <span className="text-[10px] text-zinc-500 truncate mt-0.5 flex items-center justify-end gap-0.5">
                <MapPin size={9} className="stroke-[1.5]" />
                {activeProfile.location || 'India'}
              </span>
            </div>
            <div className="w-7 h-7 rounded-lg bg-forest-50 border border-forest-200/80 flex items-center justify-center text-forest-900 shrink-0">
              <User size={13} className="stroke-[1.75]" />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}

export default Layout;