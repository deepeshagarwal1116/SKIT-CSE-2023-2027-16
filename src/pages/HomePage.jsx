import React, { useState } from "react";
import { Sun, Moon, SearchCode, Sparkles } from "lucide-react";
import { useTheme } from "../context/ThemeContext.jsx";
import Footer from "../components/Footer.jsx";
import AccountChip from "../components/AccountChip.jsx";

const HomePage = () => {
  const { theme, toggleTheme } = useTheme();
  const [query, setQuery] = useState("");

  return (
    <>
      <main className="bg-gray-950 text-white min-h-screen relative overflow-hidden">
        <div className="fixed inset-0 z-0">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-float-delayed" />
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse-slow" />
        </div>

        <div className="relative z-10 px-4 sm:px-6 py-6 sm:py-8 max-w-7xl mx-auto">
          <header className="text-center mt-8 sm:mt-12 md:mt-16 relative">
            <div className="hidden md:block absolute top-0 left-1/4 w-56 h-56 lg:w-72 lg:h-72 bg-blue-500/10 rounded-full blur-3xl animate-pulse-slow" />
            <div className="hidden md:block absolute top-20 right-1/4 w-72 h-72 lg:w-96 lg:h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse-slow-delayed" />

            <div className="relative z-10">
              <div className="flex justify-center items-center gap-x-4 sm:gap-x-6 md:gap-x-8 mb-8 sm:mb-10 md:mb-12">
                <div className="relative">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="h-12 w-12 sm:h-16 sm:w-16 md:h-20 md:w-20 lg:h-24 lg:w-24 animated-icon animate-color-shift">
                    <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5">
                      <path d="M11.5 6C7.022 6 4.782 6 3.391 7.172S2 10.229 2 14s0 5.657 1.391 6.828S7.021 22 11.5 22c4.478 0 6.718 0 8.109-1.172S21 17.771 21 14c0-1.17 0-2.158-.041-3M18.5 2l.258.697c.338.914.507 1.371.84 1.704c.334.334.791.503 1.705.841L22 5.5l-.697.258c-.914.338-1.371.507-1.704.84c-.334.334-.503.791-.841 1.705L18.5 9l-.258-.697c-.338-.914-.507-1.371-.84-1.704c-.334-.334-.791-.503-.841-1.705L15 5.5l.697-.258c.914-.338 1.371-.503 1.704-.84c.334-.334.503-.791.841-1.705z" />
                      <path d="m15.5 12l1.227 1.057c.515.445.773.667.773.943s-.258.498-.773.943L15.5 16m-8-4l-1.227 1.057c-.515.445-.773.667-.773.943s.258.498.773.943L7.5 16m5-5l-2 6" />
                    </g>
                  </svg>
                  <Sparkles className="h-4 w-4 sm:h-5 sm:w-5 md:h-7 md:w-7 text-white absolute -top-2 -right-2 sm:-top-3 sm:-right-3" />
                </div>
                <h1 className="text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-black tracking-tighter leading-[1.15] md:leading-[1.1] pb-1 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 animated-gradient">AlgoVisualizer</h1>
              </div>

              <div className="space-y-4 sm:space-y-6 mb-8 sm:mb-10 md:mb-12">
                <p className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-light text-gray-100 max-w-5xl mx-auto leading-tight px-4">
                  Master algorithms through <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400 animate-text-shimmer">interactive visualizations</span>
                </p>
                <div className="max-w-2xl mx-auto px-4">
                  <form onSubmit={(event) => event.preventDefault()} className="relative z-50">
                    <div className="flex items-center gap-2 bg-gray-900/80 border border-gray-800 rounded-2xl px-4 py-3 shadow-lg focus-within:border-blue-500/50">
                      <SearchCode className="h-5 w-5 text-gray-400" />
                      <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search problems or topics (e.g., LRU Cache, sliding window)" className="w-full bg-transparent outline-none text-gray-200 placeholder:text-gray-500" aria-label="Search problems or topics" />
                      <button type="submit" className="px-3 py-1.5 text-sm rounded-lg bg-blue-600/80 hover:bg-blue-600 text-white transition cursor-pointer" aria-label="Search">Search</button>
                    </div>
                  </form>
                </div>
                <p className="text-xs sm:text-sm text-gray-400 max-w-3xl mx-auto px-4 leading-relaxed">Clear, step-by-step demonstrations that bring algorithms to life.</p>
              </div>

              <div className="flex flex-wrap justify-center gap-3 sm:gap-4 mb-8 sm:mb-10 md:mb-12 px-4">
                <button onClick={toggleTheme} className="group px-6 py-3 bg-gradient-to-r from-gray-500/15 to-slate-500/15 rounded-2xl border border-gray-500/40 backdrop-blur-sm hover:scale-110 hover:shadow-lg hover:shadow-gray-500/20 transition-all duration-300 cursor-pointer" aria-label="Toggle theme"><div className="flex items-center gap-3">{theme === "dark" ? <Sun className="h-5 w-5 text-yellow-400" /> : <Moon className="h-5 w-5 text-blue-400" />}<span className="text-base font-semibold text-gray-200">{theme === "dark" ? "Light Mode" : "Dark Mode"}</span></div></button>
                <AccountChip />
              </div>
            </div>
          </header>
        </div>

        <style>{`
          .animated-gradient { background-size: 200% auto; animation: gradient-animation 4s ease-in-out infinite; }
          @keyframes gradient-animation { 0%, 100% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } }
          .animate-text-shimmer { background-size: 200% auto; animation: text-shimmer 3s ease-in-out infinite; }
          @keyframes text-shimmer { 0%, 100% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } }
          .animated-icon { animation: float-rotate 8s ease-in-out infinite; filter: drop-shadow(0 0 20px rgba(59, 130, 246, 0.6)); }
          @keyframes float-rotate { 0%, 100% { transform: translateY(0) rotate(0deg); } 33% { transform: translateY(-10px) rotate(120deg); } 66% { transform: translateY(-5px) rotate(240deg); } }
          .animate-pulse-slow { animation: pulse-slow 4s ease-in-out infinite; }
          .animate-pulse-slow-delayed { animation: pulse-slow 4s ease-in-out infinite; animation-delay: 2s; }
          @keyframes pulse-slow { 0%, 100% { opacity: 0.3; } 50% { opacity: 0.6; } }
          .animate-color-shift { animation: color-shift 6s linear infinite; }
          @keyframes color-shift { 0% { color: #60a5fa; } 33% { color: #a78bfa; } 66% { color: #f472b6; } 100% { color: #60a5fa; } }
          .animate-float { animation: float 20s ease-in-out infinite; }
          .animate-float-delayed { animation: float 20s ease-in-out infinite; animation-delay: 10s; }
          @keyframes float { 0%, 100% { transform: translate(0, 0) scale(1); } 50% { transform: translate(30px, -30px) scale(1.1); } }
        `}</style>
      </main>
      <Footer />
    </>
  );
};

export default HomePage;
