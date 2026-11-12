// Step generator for the Build Heap (Heapify) visualizer (TreeView + ArrayBoxes). Pure: no React.
// Bottom-up heap construction: the leaves are already heaps, so sift down every parent from the
// last one (index n/2 - 1) back to the root. Total work is O(n), not O(n log n).
// Every step carries the array; the tree is drawn from it (node id = array index).

import { KINDS, heapHeight } from "../binary-heap/heapSteps.js";

export { KINDS };

/** The code shown next to the drawing, for one heap kind. */
export function buildHeapCode(kind) {
  const K = KINDS[kind];
  return {
    1: `void buildHeap(vector<int>& a) {  // ${K.name}`,
    2: "  int n = a.size();",
    3: "  for (int i = n / 2 - 1; i >= 0; i--)  // last parent first",
    4: "    siftDown(a, n, i);",
    5: "}",
    6: "void siftDown(vector<int>& a, int n, int i) {",
    7: "  while (true) {",
    8: "    int best = i, l = 2 * i + 1, r = 2 * i + 2;",
    9: `    if (l < n && a[l] ${K.op} a[best]) best = l;`,
    10: `    if (r < n && a[r] ${K.op} a[best]) best = r;`,
    11: "    if (best == i) return;  // heap order holds",
    12: "    swap(a[i], a[best]);",
    13: "    i = best;  // keep sifting down",
    14: "  }",
    15: "}",
  };
}

const t = (en, text, speech) => ({ en, hinglish: { text, speech } });
const list = (items) => items.join(", ");

const SAY = {
  start: ({ K, values, n, lastParent }) =>
    t(
      `Turn the array ${list(values)} into a ${K.name} in place. Every leaf is already a heap of one value, and the leaves are indices ${lastParent + 1} to ${n - 1}. So start at the last parent, index ${lastParent}, and sift each parent down, moving back to the root.`,
      `Array ${list(values)} ko usi jagah ${K.nameHi} mein badlo. Har leaf pehle se ek value ka heap hai, aur leaves index ${lastParent + 1} se ${n - 1} tak hain. Isliye last parent, index ${lastParent}, se shuru karo aur har parent ko sift down karte hue root tak wapas jao.`,
      `ऐरे ${list(values)} को उसी जगह ${K.nameDev} में बदलो। हर लीफ़ पहले से एक वैल्यू का हीप है, और लीव्स इंडेक्स ${lastParent + 1} से ${n - 1} तक हैं। इसलिए लास्ट पैरेंट, इंडेक्स ${lastParent}, से शुरू करो और हर पैरेंट को सिफ़्ट डाउन करते हुए रूट तक वापस जाओ।`
    ),
  single: ({ K, x }) =>
    t(
      `The array has only one value, ${x}. A single value is already a ${K.name}, so there is nothing to do.`,
      `Array mein sirf ek value hai, ${x}. Akeli value pehle se ${K.nameHi} hai, isliye kuch karna nahi hai.`,
      `ऐरे में सिर्फ एक वैल्यू है, ${x}। अकेली वैल्यू पहले से ${K.nameDev} है, इसलिए कुछ करना नहीं है।`
    ),
  parent: ({ x, i }) =>
    t(
      `Index ${i}, value ${x}. Both subtrees below it are already heaps, so only ${x} may be out of place. Sift it down.`,
      `Index ${i}, value ${x}. Iske neeche ke dono subtrees pehle se heaps hain, isliye sirf ${x} galat jagah par ho sakta hai. Ise sift down karo.`,
      `इंडेक्स ${i}, वैल्यू ${x}। इसके नीचे के दोनों सबट्रीज़ पहले से हीप्स हैं, इसलिए सिर्फ ${x} गलत जगह पर हो सकता है। इसे सिफ़्ट डाउन करो।`
    ),
  swap: ({ K, x, i, kids, best, bestIndex }) =>
    t(
      `${x} at index ${i} has children ${list(kids)}. The ${K.more} child is ${best} at index ${bestIndex}, and it is ${K.more} than ${x}: swap them.`,
      `Index ${i} par ${x} ke children ${list(kids)} hain. ${K.moreHi} child ${best} hai, index ${bestIndex} par, aur woh ${x} se ${K.moreHi} hai: dono ko swap karo.`,
      `इंडेक्स ${i} पर ${x} के चिल्ड्रन ${list(kids)} हैं। ${K.moreDev} चाइल्ड ${best} है, इंडेक्स ${bestIndex} पर, और वो ${x} से ${K.moreDev} है: दोनों को स्वैप करो।`
    ),
  swapped: ({ x, bestIndex }) =>
    t(
      `Swapped. ${x} moves down to index ${bestIndex}. Keep checking from there.`,
      `Swap ho gaya. ${x} neeche index ${bestIndex} par chala gaya. Wahan se aage check karo.`,
      `स्वैप हो गया। ${x} नीचे इंडेक्स ${bestIndex} पर चला गया। वहाँ से आगे चेक करो।`
    ),
  stop: ({ K, x, i, kids }) =>
    t(
      `${x} at index ${i} has children ${list(kids)}. ${x} is ${K.notMore} both, so this subtree is now a heap.`,
      `Index ${i} par ${x} ke children ${list(kids)} hain. ${x} dono se ${K.notMoreHi} hai, isliye yeh subtree ab heap hai.`,
      `इंडेक्स ${i} पर ${x} के चिल्ड्रन ${list(kids)} हैं। ${x} दोनों से ${K.notMoreDev} है, इसलिए ये सबट्री अब हीप है।`
    ),
  leaf: ({ x, i }) =>
    t(
      `${x} reached index ${i}, a leaf, so this subtree is now a heap.`,
      `${x} index ${i} par pahunch gaya, jo ek leaf hai, isliye yeh subtree ab heap hai.`,
      `${x} इंडेक्स ${i} पर पहुँच गया, जो एक लीफ़ है, इसलिए ये सबट्री अब हीप है।`
    ),
  done: ({ K, array, swaps, n, parents }) =>
    t(
      `Done. The array is now a ${K.name}: ${list(array)}. Only ${parents} parents were sifted, and most of them sit near the bottom where a sift is short, so it took ${swaps} swaps. In total this is O(n), faster than ${n} separate inserts at O(n log n).`,
      `Ho gaya. Array ab ${K.nameHi} hai: ${list(array)}. Sirf ${parents} parents sift hue, aur zyadatar neeche ke paas hain jahan sift chhota hota hai, isliye ${swaps} swaps lage. Kul milakar yeh O(n) hai, jo ${n} alag inserts ke O(n log n) se tez hai.`,
      `हो गया। ऐरे अब ${K.nameDev} है: ${list(array)}। सिर्फ ${parents} पैरेंट्स सिफ़्ट हुए, और ज़्यादातर नीचे के पास हैं जहाँ सिफ़्ट छोटा होता है, इसलिए ${swaps} स्वैप्स लगे। कुल मिलाकर ये O(n) है, जो ${n} अलग इन्सर्ट्स के O(n log n) से तेज़ है।`
    ),
};

/**
 * @param {number[]} values  the starting array, in this order
 * @param {"max"|"min"} kind
 * @returns { steps } each step: { array, marks, edge, current, comparisons, swaps, line, message,
 *   narration, authored }
 *   marks   { [index]: state name from kits/theme.js }
 *   edge    [parent, child] indices of the edge being compared, or null
 *   current the parent index being sifted (null before and after the loop)
 */
export function buildHeapSteps(values, kind = "max") {
  const K = KINDS[kind];
  const a = values.slice();
  const n = a.length;
  const lastParent = Math.floor(n / 2) - 1;
  const steps = [];
  let comparisons = 0;
  let swaps = 0;
  let current = null;

  // Indices above `from` root finished heaps; show them as processed.
  const finished = (from) => Object.fromEntries(Array.from({ length: Math.max(0, n - from) }, (_, k) => [from + k, "visited"]));
  const push = (line, message, { en, ...authored }, marks = {}, edge = null) => {
    steps.push({ array: a.slice(), marks, edge, current, comparisons, swaps, line, message, narration: en, authored });
  };

  if (n <= 1) {
    push(1, `n = ${n}: already a heap`, SAY.single({ K, x: a[0] ?? "nothing" }), { 0: "done" });
    return { steps };
  }

  push(2, `n = ${n}, leaves ${lastParent + 1}..${n - 1}`, SAY.start({ K, values, n, lastParent }), finished(lastParent + 1));

  for (let start = lastParent; start >= 0; start -= 1) {
    current = start;
    const base = finished(start + 1);
    push(4, `siftDown(i = ${start}), a[${start}] = ${a[start]}`, SAY.parent({ x: a[start], i: start }), { ...base, [start]: "active" });
    let i = start;
    for (;;) {
      const kidIdx = [2 * i + 1, 2 * i + 2].filter((c) => c < n);
      if (kidIdx.length === 0) {
        push(11, `a[${i}] = ${a[i]} is a leaf`, SAY.leaf({ x: a[i], i }), { ...base, [i]: "done" });
        break;
      }
      let best = i;
      for (const c of kidIdx) {
        comparisons += 1;
        if (K.beats(a[c], a[best])) best = c;
      }
      const kids = kidIdx.map((c) => a[c]);
      const kidMarks = Object.fromEntries(kidIdx.map((c) => [c, "compare"]));
      if (best === i) {
        push(11, `${a[i]} ${K.keep} ${kids.join(", ")}: heap`, SAY.stop({ K, x: a[i], i, kids }), { ...base, ...kidMarks, [i]: "done" });
        break;
      }
      push(12, `swap a[${i}] = ${a[i]}, a[${best}] = ${a[best]}`, SAY.swap({ K, x: a[i], i, kids, best: a[best], bestIndex: best }), { ...base, ...kidMarks, [i]: "active" }, [i, best]);
      const x = a[i];
      [a[i], a[best]] = [a[best], a[i]];
      swaps += 1;
      push(13, `i = ${best}`, SAY.swapped({ x, bestIndex: best }), { ...base, [i]: "swap", [best]: "swap" }, [i, best]);
      i = best;
    }
  }

  current = null;
  push(5, `${K.name}: [${a.join(", ")}]`, SAY.done({ K, array: a, swaps, n, parents: lastParent + 1 }), Object.fromEntries(a.map((_, i) => [i, "done"])));
  return { steps };
}

/** Upper bound on swaps for bottom-up heapify: sum of the heights of all nodes (below n). */
export const maxBuildSwaps = (n) => {
  let total = 0;
  for (let i = 0; i < n; i += 1) total += heapHeight(n) - 1 - Math.floor(Math.log2(i + 1));
  return total;
};
