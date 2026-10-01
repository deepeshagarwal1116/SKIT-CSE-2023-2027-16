import React from "react";
import { Star } from "lucide-react";

// Controlled star toggle. Safe to place inside clickable cards: it does not trigger them.
export default function StarButton({ starred, onToggle, label = "topic" }) {
  const handleClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onToggle();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={starred}
      aria-label={starred ? `Remove ${label} from starred` : `Star ${label}`}
      className="rounded-lg p-1.5 transition hover:bg-gray-800/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 cursor-pointer"
    >
      <Star className={`h-5 w-5 ${starred ? "fill-yellow-400 text-yellow-400" : "text-gray-500"}`} />
    </button>
  );
}
