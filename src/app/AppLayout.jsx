import React, { useEffect } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import AccountChip from "../features/auth/AccountChip";
import Footer from "../shared/components/Footer";
import ThemeToggle from "../shared/components/ThemeToggle";

const navClass = ({ isActive }) =>
  `rounded-xl px-3 py-2 text-sm font-semibold transition ${
    isActive ? "bg-blue-500/15 text-blue-300" : "text-gray-400 hover:text-gray-200"
  }`;

// Shared frame for every signed-in page: top bar, animated background and footer.
export default function AppLayout() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <div className="bg-gray-950 text-white min-h-screen relative overflow-hidden">
        <div className="ambient-background fixed inset-0 z-0 pointer-events-none">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-float-delayed" />
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse-slow" />
        </div>

        <header className="app-header relative z-20 border-b border-gray-800">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-4">
              <NavLink to="/" className="flex items-center gap-2">
                <img src="/algo.svg" alt="" className="h-8 w-8" />
                <span className="text-lg font-bold tracking-tight text-gray-200">AlgoVisualizer</span>
              </NavLink>
              <nav className="flex items-center gap-1" aria-label="Main">
                <NavLink to="/" end className={navClass}>
                  Dashboard
                </NavLink>
                <NavLink to="/progress" className={navClass}>
                  Progress
                </NavLink>
              </nav>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <AccountChip />
            </div>
          </div>
        </header>

        <main className="relative z-10 mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
          <Outlet />
        </main>
      </div>
      <Footer />
    </>
  );
}
