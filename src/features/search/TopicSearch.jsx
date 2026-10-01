import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { SearchCode } from "lucide-react";
import { TOPICS } from "../topics/topics";
import { problems as PROBLEM_CATALOG } from "./catalog";
import { buildSearchIndex, rankSearchResults } from "./searchUtils";

const SEARCH_INDEX = buildSearchIndex(TOPICS, PROBLEM_CATALOG);

const BADGE = {
  topic: { label: "Topic", className: "border-blue-400/30 bg-blue-400/10 text-blue-300" },
  algorithm: { label: "Algorithm", className: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300" },
  problem: { label: "Problem", className: "border-purple-400/30 bg-purple-400/10 text-purple-300" },
};

// Search over topics, algorithms and known problems. An algorithm opens its own page;
// topics and problems open the topic.
export default function TopicSearch() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);

  const results = useMemo(() => rankSearchResults(SEARCH_INDEX, query), [query]);

  useEffect(() => {
    setSelectedIndex(-1);
  }, [query]);

  const choose = (item) => {
    setOpen(false);
    setQuery("");
    navigate(item.type === "algorithm" ? `/topics/${item.topicId}/${item.algorithmId}` : `/topics/${item.topicId}`);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const target = results[selectedIndex] ?? results[0];
    if (target) choose(target);
  };

  const handleKeyDown = (event) => {
    if (!open || !results.length) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setSelectedIndex((i) => (i + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setSelectedIndex((i) => (i <= 0 ? results.length - 1 : i - 1));
    } else if (event.key === "Escape") {
      setOpen(false);
      setSelectedIndex(-1);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative z-30" role="search">
      <div className="search-surface flex items-center gap-2 rounded-2xl border border-gray-800 bg-gray-900/80 px-4 py-3 shadow-lg focus-within:border-blue-500/50">
        <SearchCode className="h-5 w-5 text-gray-400" aria-hidden="true" />
        <input
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search topics, algorithms or problems (e.g., merge sort, LRU Cache)"
          className="w-full bg-transparent text-gray-200 outline-none placeholder:text-gray-500"
          aria-label="Search problems or topics"
        />
        <button type="submit" className="cursor-pointer rounded-lg bg-blue-600/80 px-3 py-1.5 text-sm text-white transition hover:bg-blue-600">
          Search
        </button>
      </div>

      {open && query && (
        <>
          <div className="fixed inset-0 z-20" onClick={() => setOpen(false)} />
          <div
            className="absolute left-0 right-0 z-30 mt-2 overflow-hidden rounded-xl border border-gray-800 bg-gray-900/95 shadow-2xl backdrop-blur-xl"
            onMouseDown={(event) => event.preventDefault()}
          >
            {results.length === 0 ? (
              <div className="px-4 py-3 text-sm text-gray-500">No matches</div>
            ) : (
              <ul className="max-h-72 divide-y divide-gray-800 overflow-auto">
                {results.map((item, index) => (
                  <li key={`${item.type}-${item.label}-${index}`}>
                    <button
                      type="button"
                      className={`flex w-full items-center gap-3 px-4 py-3 text-left transition ${
                        selectedIndex === index ? "border-l-2 border-blue-400 bg-blue-500/10" : "hover:bg-gray-800/80"
                      }`}
                      onMouseEnter={() => setSelectedIndex(index)}
                      onClick={() => choose(item)}
                    >
                      <span
                        className={`rounded-md border px-2 py-0.5 text-xs font-medium ${
                          BADGE[item.type].className
                        }`}
                      >
                        {BADGE[item.type].label}
                      </span>
                      <span className="font-semibold text-gray-200">
                        {item.type === "problem" && item.number && <span className="mr-2 font-mono text-gray-500">#{item.number}</span>}
                        {item.label}
                        {item.type !== "topic" && (
                          <span className="ml-2 font-normal text-gray-500">
                            — {item.category}
                            {item.platforms?.length > 0 && (
                              <span className="ml-2 rounded border border-gray-600 bg-gray-700/50 px-2 py-0.5 font-mono text-xs">
                                {item.platforms.join(", ")}
                              </span>
                            )}
                          </span>
                        )}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </form>
  );
}
