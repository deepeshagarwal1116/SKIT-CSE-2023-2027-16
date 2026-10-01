import React, { useEffect, useState } from "react";

const N = 28;

const shuffled = () => {
  const a = Array.from({ length: N }, (_, i) => i + 1);
  for (let i = N - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// A small looping bubble sort. Purely decorative, so it is hidden from screen readers.
export default function HeroBars() {
  const [arr, setArr] = useState(shuffled);
  const [active, setActive] = useState([-1, -1]);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    let a = shuffled();
    setArr(a.slice());
    let i = 0;
    let j = 0;
    let id;

    const step = () => {
      if (i >= N - 1) {
        setActive([-1, -1]);
        setDone(true);
        id = setTimeout(() => {
          a = shuffled();
          i = 0;
          j = 0;
          setDone(false);
          setArr(a.slice());
          id = setTimeout(step, 500);
        }, 1600);
        return;
      }
      if (j >= N - 1 - i) {
        i++;
        j = 0;
        id = setTimeout(step, 20);
        return;
      }
      if (a[j] > a[j + 1]) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        setArr(a.slice());
      }
      setActive([j, j + 1]);
      j++;
      id = setTimeout(step, 32);
    };

    id = setTimeout(step, 600);
    return () => clearTimeout(id);
  }, []);

  return (
    <div className="flex h-full items-end gap-[3px]" aria-hidden="true">
      {arr.map((v, idx) => (
        <div
          key={idx}
          className={`flex-1 rounded-t-sm transition-colors duration-150 ${
            done
              ? "bg-emerald-400"
              : active.includes(idx)
              ? "bg-pink-400"
              : "bg-blue-400/60"
          }`}
          style={{ height: `${(v / N) * 100}%` }}
        />
      ))}
    </div>
  );
}
