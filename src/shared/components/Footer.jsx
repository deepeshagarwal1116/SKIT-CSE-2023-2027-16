import React from "react";
import { Github, Code2 } from "lucide-react";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer relative bg-[#0B0E14] text-gray-400 border-t border-gray-800 backdrop-blur-md">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute left-0 bottom-0 w-72 h-72 bg-blue-600/10 blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex flex-col items-center sm:items-start text-center sm:text-left gap-2">
          <div className="flex items-center gap-2 text-white font-semibold text-lg">
            <Code2 className="w-5 h-5 text-blue-400" />
            AlgoVisualizer
          </div>
          <p className="text-sm text-gray-400 max-w-xl">
            An interactive algorithm visualization project by Deepesh Agarwal,
            Aditya Soni, Agrani Gupta, and Badal Jangid.
          </p>
        </div>

        <a
          href="https://github.com/deepeshagarwal1116/SKIT-CSE-2023-2027-16"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-blue-400 transition-colors"
        >
          <Github className="w-4 h-4" />
          View on GitHub
        </a>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-4 border-t border-gray-800 text-center sm:text-left text-xs text-gray-500">
        © {currentYear} AlgoVisualizer
      </div>
    </footer>
  );
}
