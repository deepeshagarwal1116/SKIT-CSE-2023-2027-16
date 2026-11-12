// Step generator for the Top K Elements visualizer (ArrayBoxes for the input, TreeView +
// ArrayBoxes for the heap). Pure: no React.
// To keep the k LARGEST values, use a MIN-heap of size k: its root is the weakest value kept,
// so a new value only gets in if it beats the root. The k SMALLEST values use a max-heap.
// Time O(n log k), extra space O(k).

import { KINDS } from "../binary-heap/heapSteps.js";

export const GOALS = {
  largest: { label: "k largest (min-heap of size k)", kind: "min", word: "largest", wordHi: "sabse badi", wordDev: "सबसे बड़ी", kth: "largest" },
  smallest: { label: "k smallest (max-heap of size k)", kind: "max", word: "smallest", wordHi: "sabse chhoti", wordDev: "सबसे छोटी", kth: "smallest" },
};

/** The code shown next to the drawing, for one goal. */
export function topKCode(goal) {
  const G = GOALS[goal];
  const K = KINDS[G.kind];
  const wins = goal === "largest" ? ">" : "<";
  return {
    1: `vector<int> top${goal === "largest" ? "Largest" : "Smallest"}(const vector<int>& nums, int k) {`,
    2: `  vector<int> h;  // ${K.name} holding the k ${G.word} seen so far`,
    3: "  for (int x : nums) {",
    4: "    if (h.size() < k) push(h, x);  // fill up: sift x up",
    5: `    else if (x ${wins} h[0]) { h[0] = x; siftDown(h, 0); }  // replace the root`,
    6: "    else continue;  // x cannot be in the answer",
    7: "  }",
    8: `  return h;  // h[0] is the k-th ${G.kth}`,
    9: "}",
  };
}

const t = (en, text, speech) => ({ en, hinglish: { text, speech } });
const list = (items) => items.join(", ");

const SAY = {
  start: ({ G, K, values, k }) =>
    t(
      `Find the ${k} ${G.word} values in ${list(values)}. Keep a ${K.name} of at most ${k} values. Its root is the weakest value kept so far, so each new value only has to beat the root to get in. That costs O(log k) per value instead of sorting everything.`,
      `${list(values)} mein se ${k} ${G.wordHi} values dhoondho. Zyada se zyada ${k} values ka ek ${K.nameHi} rakho. Iska root ab tak rakhi sabse kamzor value hai, isliye har nayi value ko andar aane ke liye sirf root ko harana hai. Sab kuch sort karne ki jagah har value par O(log k) lagta hai.`,
      `${list(values)} में से ${k} ${G.wordDev} वैल्यूज़ ढूंढो। ज़्यादा से ज़्यादा ${k} वैल्यूज़ का एक ${K.nameDev} रखो। इसका रूट अब तक रखी सबसे कमज़ोर वैल्यू है, इसलिए हर नई वैल्यू को अंदर आने के लिए सिर्फ रूट को हराना है। सब कुछ सॉर्ट करने की जगह हर वैल्यू पर O(log k) लगता है।`
    ),
  fill: ({ x, size, k }) =>
    t(
      `Read ${x}. The heap has only ${size} of ${k} values, so push ${x} in at the end of the heap array and sift it up.`,
      `${x} padho. Heap mein abhi ${k} mein se sirf ${size} values hain, isliye ${x} ko heap array ke end mein daalo aur sift up karo.`,
      `${x} पढ़ो। हीप में अभी ${k} में से सिर्फ ${size} वैल्यूज़ हैं, इसलिए ${x} को हीप ऐरे के एंड में डालो और सिफ़्ट अप करो।`
    ),
  upSwap: ({ K, x, parent }) =>
    t(
      `${x} is ${K.more} than its parent ${parent}: swap them.`,
      `${x} apne parent ${parent} se ${K.moreHi} hai: dono ko swap karo.`,
      `${x} अपने पैरेंट ${parent} से ${K.moreDev} है: दोनों को स्वैप करो।`
    ),
  upStop: ({ K, x, root }) =>
    t(
      `${x} is in place. The heap root is now ${root}, the ${K.top} value kept.`,
      `${x} sahi jagah par hai. Heap ka root ab ${root} hai, rakhi gayi values mein ${K.topHi}.`,
      `${x} सही जगह पर है। हीप का रूट अब ${root} है, रखी गई वैल्यूज़ में ${K.topDev}।`
    ),
  skip: ({ G, x, root, k }) =>
    t(
      `Read ${x}. The heap is full and its root ${root} is the weakest of the ${k} kept. ${x} does not beat it, so ${x} cannot be one of the ${k} ${G.word}. Skip it.`,
      `${x} padho. Heap bhara hua hai aur uska root ${root} rakhi gayi ${k} values mein sabse kamzor hai. ${x} use nahi harata, isliye ${x} ${k} ${G.wordHi} values mein nahi ho sakta. Ise chhod do.`,
      `${x} पढ़ो। हीप भरा हुआ है और उसका रूट ${root} रखी गई ${k} वैल्यूज़ में सबसे कमज़ोर है। ${x} उसे नहीं हराता, इसलिए ${x} ${k} ${G.wordDev} वैल्यूज़ में नहीं हो सकता। इसे छोड़ दो।`
    ),
  replace: ({ x, root }) =>
    t(
      `Read ${x}. The heap is full, and ${x} beats the root ${root}, the weakest value kept. Throw ${root} out: put ${x} at the root and sift it down.`,
      `${x} padho. Heap bhara hua hai, aur ${x} root ${root} ko harata hai, jo rakhi gayi sabse kamzor value hai. ${root} ko bahar karo: ${x} ko root par rakho aur sift down karo.`,
      `${x} पढ़ो। हीप भरा हुआ है, और ${x} रूट ${root} को हराता है, जो रखी गई सबसे कमज़ोर वैल्यू है। ${root} को बाहर करो: ${x} को रूट पर रखो और सिफ़्ट डाउन करो।`
    ),
  downSwap: ({ K, x, best }) =>
    t(
      `${x} has a child ${best} that is ${K.more}: swap with that child.`,
      `${x} ka ek child ${best} usse ${K.moreHi} hai: us child se swap karo.`,
      `${x} का एक चाइल्ड ${best} उससे ${K.moreDev} है: उस चाइल्ड से स्वैप करो।`
    ),
  downStop: ({ K, x, root, leaf }) =>
    leaf
      ? t(
          `${x} reached a leaf, so it stays there. The new root, the weakest value kept, is ${root}.`,
          `${x} leaf tak pahunch gaya, isliye wahin rehta hai. Naya root, yaani rakhi gayi sabse kamzor value, ${root} hai.`,
          `${x} लीफ़ तक पहुँच गया, इसलिए वहीं रहता है। नया रूट, यानी रखी गई सबसे कमज़ोर वैल्यू, ${root} है।`
        )
      : t(
      `${x} is ${K.notMore} its children, so it stays. The new root, the weakest value kept, is ${root}.`,
      `${x} apne children se ${K.notMoreHi} hai, isliye wahin rehta hai. Naya root, yaani rakhi gayi sabse kamzor value, ${root} hai.`,
      `${x} अपने चिल्ड्रन से ${K.notMoreDev} है, इसलिए वहीं रहता है। नया रूट, यानी रखी गई सबसे कमज़ोर वैल्यू, ${root} है।`
    ),
  done: ({ G, k, kept, root, n }) =>
    t(
      `Done. The heap holds the ${k} ${G.word} values: ${list(kept)}. Its root ${root} is the ${k}-th ${G.kth} value. Each of the ${n} values cost at most O(log k), so the whole run is O(n log k) with only O(k) extra space.`,
      `Ho gaya. Heap mein ${k} ${G.wordHi} values hain: ${list(kept)}. Iska root ${root} ${k}-th ${G.kth} value hai. ${n} values mein se har ek par zyada se zyada O(log k) laga, isliye poora kaam O(n log k) hai aur extra space sirf O(k).`,
      `हो गया। हीप में ${k} ${G.wordDev} वैल्यूज़ हैं: ${list(kept)}। इसका रूट ${root} ${k}-th ${G.kth} वैल्यू है। ${n} वैल्यूज़ में से हर एक पर ज़्यादा से ज़्यादा O(log k) लगा, इसलिए पूरा काम O(n log k) है और एक्स्ट्रा स्पेस सिर्फ O(k)।`
    ),
};

/**
 * @param {number[]} values  the input, read left to right
 * @param {number} k         how many values to keep (clamped to 1..values.length)
 * @param {"largest"|"smallest"} goal
 * @returns { steps } each step: { heap, marks, edge, at, comparisons, swaps, line, message,
 *   narration, authored }
 *   heap   the heap array; marks/edge use heap indices
 *   at     index in `values` being read (null before and after the loop)
 */
export function topKSteps(values, k, goal = "largest") {
  const G = GOALS[goal];
  const K = KINDS[G.kind];
  const size = Math.max(1, Math.min(k, values.length));
  const h = [];
  const steps = [];
  let comparisons = 0;
  let swaps = 0;
  let at = null;

  const push = (line, message, { en, ...authored }, marks = {}, edge = null) => {
    steps.push({ heap: h.slice(), marks, edge, at, comparisons, swaps, line, message, narration: en, authored });
  };
  const swap = (i, j) => {
    [h[i], h[j]] = [h[j], h[i]];
    swaps += 1;
  };

  push(2, `k = ${size}, ${K.name}`, SAY.start({ G, K, values, k: size }));

  values.forEach((x, idx) => {
    at = idx;
    if (h.length < size) {
      h.push(x);
      let i = h.length - 1;
      push(4, `push(${x}) at h[${i}]`, SAY.fill({ x, size: h.length - 1, k: size }), { [i]: "active" });
      while (i > 0) {
        const p = Math.floor((i - 1) / 2);
        comparisons += 1;
        if (!K.beats(h[i], h[p])) break;
        push(4, `${h[i]} ${K.op} ${h[p]}: swap`, SAY.upSwap({ K, x, parent: h[p] }), { [i]: "compare", [p]: "compare" }, [p, i]);
        swap(i, p);
        i = p;
      }
      push(4, `root = ${h[0]}`, SAY.upStop({ K, x, root: h[0] }), { [i]: "done", 0: i === 0 ? "done" : "visited" });
      return;
    }
    comparisons += 1;
    if (!K.beats(h[0], x)) {
      push(6, `${x} vs root ${h[0]}: skip`, SAY.skip({ G, x, root: h[0], k: size }), { 0: "compare" });
      return;
    }
    const old = h[0];
    h[0] = x;
    push(5, `${x} replaces root ${old}`, SAY.replace({ x, root: old }), { 0: "swap" });
    let i = 0;
    for (;;) {
      let best = i;
      for (const c of [2 * i + 1, 2 * i + 2]) {
        if (c >= h.length) continue;
        comparisons += 1;
        if (K.beats(h[c], h[best])) best = c;
      }
      if (best === i) break;
      push(5, `swap h[${i}] = ${h[i]}, h[${best}] = ${h[best]}`, SAY.downSwap({ K, x, best: h[best] }), { [i]: "compare", [best]: "compare" }, [i, best]);
      swap(i, best);
      i = best;
    }
    push(5, `root = ${h[0]}`, SAY.downStop({ K, x, root: h[0], leaf: 2 * i + 1 >= h.length }), { [i]: "done", 0: i === 0 ? "done" : "visited" });
  });

  at = null;
  const kept = h.slice().sort((p, q) => (goal === "largest" ? q - p : p - q));
  push(8, `top ${size}: ${kept.join(", ")}`, SAY.done({ G, k: size, kept, root: h[0], n: values.length }), Object.fromEntries(h.map((_, i) => [i, "done"])));
  return { steps };
}
