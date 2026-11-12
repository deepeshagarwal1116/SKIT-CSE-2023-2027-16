// Step generator for the Binary Heap Insert & Extract visualizer (TreeView + ArrayBoxes). Pure: no React.
// Two modes:
//   insert   push the values one at a time into an empty heap, sifting each new value up
//   extract  build the heap from the values (no steps), then pop the top `count` times,
//            sifting the moved last value down after each pop
// Two kinds: a max-heap (largest value on top) and a min-heap (smallest value on top).
// Every step carries the heap array; the tree is drawn from it (node id = array index).

export const MODES = {
  insert: { label: "Insert values one by one" },
  extract: { label: "Extract the top value" },
};

export const KINDS = {
  max: {
    label: "Max-heap (largest on top)",
    name: "max-heap",
    nameHi: "max-heap",
    nameDev: "मैक्स-हीप",
    top: "largest",
    topHi: "sabse bada",
    topDev: "सबसे बड़ा",
    more: "larger",
    moreHi: "bada",
    moreDev: "बड़ा",
    notMore: "at least as large as",
    notMoreHi: "barabar ya bada",
    notMoreDev: "बराबर या बड़ा",
    order: "largest to smallest",
    orderHi: "bade se chhote",
    orderDev: "बड़े से छोटे",
    op: ">",
    keep: ">=",
    beats: (a, b) => a > b,
  },
  min: {
    label: "Min-heap (smallest on top)",
    name: "min-heap",
    nameHi: "min-heap",
    nameDev: "मिन-हीप",
    top: "smallest",
    topHi: "sabse chhota",
    topDev: "सबसे छोटा",
    more: "smaller",
    moreHi: "chhota",
    moreDev: "छोटा",
    notMore: "at most as large as",
    notMoreHi: "barabar ya chhota",
    notMoreDev: "बराबर या छोटा",
    order: "smallest to largest",
    orderHi: "chhote se bade",
    orderDev: "छोटे से बड़े",
    op: "<",
    keep: "<=",
    beats: (a, b) => a < b,
  },
};

/** The code shown next to the drawing, for one mode and heap kind. */
export function heapCode(mode, kind) {
  const K = KINDS[kind];
  if (mode === "insert") {
    return {
      1: `void push(vector<int>& a, int x) {  // ${K.name}`,
      2: "  a.push_back(x);  int i = a.size() - 1;  // next free spot",
      3: "  while (i > 0) {",
      4: "    int p = (i - 1) / 2;  // parent index",
      5: `    if (a[p] ${K.keep} a[i]) break;  // heap order holds`,
      6: "    swap(a[p], a[i]);",
      7: "    i = p;  // keep sifting up",
      8: "  }",
      9: "}",
    };
  }
  return {
    1: `int pop(vector<int>& a) {  // ${K.name}`,
    2: "  int top = a[0];",
    3: "  a[0] = a.back();  a.pop_back();  // last value to the root",
    4: "  int i = 0, n = a.size();",
    5: "  while (true) {",
    6: "    int best = i, l = 2 * i + 1, r = 2 * i + 2;",
    7: `    if (l < n && a[l] ${K.op} a[best]) best = l;`,
    8: `    if (r < n && a[r] ${K.op} a[best]) best = r;`,
    9: "    if (best == i) break;  // heap order holds",
    10: "    swap(a[i], a[best]);",
    11: "    i = best;  // keep sifting down",
    12: "  }",
    13: "  return top;",
    14: "}",
  };
}

const t = (en, text, speech) => ({ en, hinglish: { text, speech } });
const list = (items) => items.join(", ");

const SAY = {
  startInsert: ({ K, values }) =>
    t(
      `Build a ${K.name} by inserting ${list(values)} one at a time. A heap is a complete binary tree stored in an array: the children of index i are at 2i + 1 and 2i + 2. In a ${K.name} every parent is ${K.notMore} its children, so the ${K.top} value is always at the root. The small number above each node is its array index.`,
      `${list(values)} ko ek-ek karke insert karke ${K.nameHi} banao. Heap ek complete binary tree hai jo array mein store hota hai: index i ke children 2i + 1 aur 2i + 2 par hote hain. ${K.nameHi} mein har parent apne children se ${K.notMoreHi} hota hai, isliye ${K.topHi} value hamesha root par rehti hai. Har node ke upar chhota number uska array index hai.`,
      `${list(values)} को एक-एक करके इन्सर्ट करके ${K.nameDev} बनाओ। हीप एक कम्प्लीट बाइनरी ट्री है जो ऐरे में स्टोर होता है: इंडेक्स i के चिल्ड्रन 2i + 1 और 2i + 2 पर होते हैं। ${K.nameDev} में हर पैरेंट अपने चिल्ड्रन से ${K.notMoreDev} होता है, इसलिए ${K.topDev} वैल्यू हमेशा रूट पर रहती है। हर नोड के ऊपर छोटा नंबर उसका ऐरे इंडेक्स है।`
    ),
  firstInsert: ({ x }) =>
    t(
      `Insert ${x}. The heap is empty, so ${x} goes to index 0 and becomes the root. There is no parent to compare with.`,
      `${x} insert karo. Heap khaali hai, isliye ${x} index 0 par jaata hai aur root ban jaata hai. Compare karne ke liye koi parent nahi hai.`,
      `${x} इन्सर्ट करो। हीप खाली है, इसलिए ${x} इंडेक्स 0 पर जाता है और रूट बन जाता है। कंपेयर करने के लिए कोई पैरेंट नहीं है।`
    ),
  place: ({ x, i }) =>
    t(
      `Insert ${x}. Put it at the end of the array, index ${i}. This is the next free spot in the last level, so the tree stays complete. Now sift it up: compare it with its parent until the heap order holds.`,
      `${x} insert karo. Use array ke end mein, index ${i} par rakho. Yeh last level ki agli khaali jagah hai, isliye tree complete rehta hai. Ab use sift up karo: parent se compare karte raho jab tak heap order sahi na ho jaaye.`,
      `${x} इन्सर्ट करो। उसे ऐरे के एंड में, इंडेक्स ${i} पर रखो। ये लास्ट लेवल की अगली खाली जगह है, इसलिए ट्री कम्प्लीट रहता है। अब उसे सिफ़्ट अप करो: पैरेंट से कंपेयर करते रहो जब तक हीप ऑर्डर सही न हो जाए।`
    ),
  upSwap: ({ K, x, parent, i, p }) =>
    t(
      `Compare ${x} at index ${i} with its parent ${parent} at index ${p}, which is (${i} minus 1) divided by 2. ${x} is ${K.more}, so the order is broken: swap them.`,
      `Index ${i} par ${x} ko uske parent ${parent} se compare karo, jo index ${p} par hai, yaani (${i} minus 1) divided by 2. ${x} ${K.moreHi} hai, isliye order toot gaya: dono ko swap karo.`,
      `इंडेक्स ${i} पर ${x} को उसके पैरेंट ${parent} से कंपेयर करो, जो इंडेक्स ${p} पर है, यानी (${i} माइनस 1) डिवाइडेड बाय 2। ${x} ${K.moreDev} है, इसलिए ऑर्डर टूट गया: दोनों को स्वैप करो।`
    ),
  swappedUp: ({ x, p }) =>
    t(
      `Swapped. ${x} moves up to index ${p}. Keep going from there.`,
      `Swap ho gaya. ${x} upar index ${p} par aa gaya. Wahan se aage check karo.`,
      `स्वैप हो गया। ${x} ऊपर इंडेक्स ${p} पर आ गया। वहाँ से आगे चेक करो।`
    ),
  upStop: ({ K, x, parent, i, p }) =>
    t(
      `Compare ${x} at index ${i} with its parent ${parent} at index ${p}. The parent is ${K.notMore} ${x}, so the heap order holds. Stop: ${x} stays at index ${i}.`,
      `Index ${i} par ${x} ko uske parent ${parent} se compare karo, jo index ${p} par hai. Parent ${x} se ${K.notMoreHi} hai, isliye heap order sahi hai. Ruk jao: ${x} index ${i} par hi rehta hai.`,
      `इंडेक्स ${i} पर ${x} को उसके पैरेंट ${parent} से कंपेयर करो, जो इंडेक्स ${p} पर है। पैरेंट ${x} से ${K.notMoreDev} है, इसलिए हीप ऑर्डर सही है। रुक जाओ: ${x} इंडेक्स ${i} पर ही रहता है।`
    ),
  upRoot: ({ K, x }) =>
    t(
      `${x} reached the root at index 0, so it is now the ${K.top} value in the heap. Sifting up stops here.`,
      `${x} root par, index 0 par pahunch gaya, isliye ab yeh heap ki ${K.topHi} value hai. Sift up yahan ruk jaata hai.`,
      `${x} रूट पर, इंडेक्स 0 पर पहुँच गया, इसलिए अब ये हीप की ${K.topDev} वैल्यू है। सिफ़्ट अप यहाँ रुक जाता है।`
    ),
  doneInsert: ({ K, n, height, array, swaps }) =>
    t(
      `Done. All ${n} values are in the ${K.name}: ${list(array)}. The tree has height ${height}, and each insert made at most ${height - 1} swaps, so insert is O(log n). Total swaps: ${swaps}.`,
      `Ho gaya. Saari ${n} values ${K.nameHi} mein hain: ${list(array)}. Tree ki height ${height} hai, aur har insert mein zyada se zyada ${height - 1} swaps lage, isliye insert O(log n) hai. Kul swaps: ${swaps}.`,
      `हो गया। सारी ${n} वैल्यूज़ ${K.nameDev} में हैं: ${list(array)}। ट्री की हाइट ${height} है, और हर इन्सर्ट में ज़्यादा से ज़्यादा ${height - 1} स्वैप्स लगे, इसलिए इन्सर्ट O(log n) है। कुल स्वैप्स: ${swaps}।`
    ),
  startExtract: ({ K, array, count }) =>
    t(
      `This ${K.name} was built from your values: ${list(array)}. Extract the top value ${count} time${count === 1 ? "" : "s"}. Each time, take the root, move the last value into its place, and sift that value down.`,
      `Yeh ${K.nameHi} aapki values se bana hai: ${list(array)}. Top value ko ${count} baar extract karo. Har baar root uthao, last value ko uski jagah rakho, aur us value ko sift down karo.`,
      `ये ${K.nameDev} आपकी वैल्यूज़ से बना है: ${list(array)}। टॉप वैल्यू को ${count} बार एक्सट्रैक्ट करो। हर बार रूट उठाओ, लास्ट वैल्यू को उसकी जगह रखो, और उस वैल्यू को सिफ़्ट डाउन करो।`
    ),
  take: ({ K, top }) =>
    t(
      `Extract: the root ${top} is the ${K.top} value in the heap. Save it to return at the end.`,
      `Extract: root ${top} heap ki ${K.topHi} value hai. Ise end mein return karne ke liye save karo.`,
      `एक्सट्रैक्ट: रूट ${top} हीप की ${K.topDev} वैल्यू है। इसे एंड में रिटर्न करने के लिए सेव करो।`
    ),
  moveLast: ({ last, from }) =>
    t(
      `Move the last value ${last} from index ${from} to the root and shrink the array by one. The tree stays complete, but ${last} is probably in the wrong place, so sift it down.`,
      `Last value ${last} ko index ${from} se root par le aao aur array ko ek se chhota karo. Tree complete rehta hai, lekin ${last} shayad galat jagah par hai, isliye use sift down karo.`,
      `लास्ट वैल्यू ${last} को इंडेक्स ${from} से रूट पर ले आओ और ऐरे को एक से छोटा करो। ट्री कम्प्लीट रहता है, लेकिन ${last} शायद गलत जगह पर है, इसलिए उसे सिफ़्ट डाउन करो।`
    ),
  onlyOne: ({ top }) =>
    t(
      `${top} was the only value, so removing it leaves the heap empty. Nothing to sift.`,
      `${top} akeli value thi, isliye use hatane ke baad heap khaali ho gaya. Sift karne ko kuch nahi hai.`,
      `${top} अकेली वैल्यू थी, इसलिए उसे हटाने के बाद हीप खाली हो गया। सिफ़्ट करने को कुछ नहीं है।`
    ),
  downSwap: ({ K, x, i, kids, best, bestIndex }) =>
    t(
      `${x} at index ${i} has children ${list(kids)}. The ${K.more} child is ${best} at index ${bestIndex}, and it is ${K.more} than ${x}, so the order is broken: swap them.`,
      `Index ${i} par ${x} ke children ${list(kids)} hain. ${K.moreHi} child ${best} hai, index ${bestIndex} par, aur woh ${x} se ${K.moreHi} hai, isliye order toot gaya: dono ko swap karo.`,
      `इंडेक्स ${i} पर ${x} के चिल्ड्रन ${list(kids)} हैं। ${K.moreDev} चाइल्ड ${best} है, इंडेक्स ${bestIndex} पर, और वो ${x} से ${K.moreDev} है, इसलिए ऑर्डर टूट गया: दोनों को स्वैप करो।`
    ),
  swappedDown: ({ x, bestIndex }) =>
    t(
      `Swapped. ${x} moves down to index ${bestIndex}. Keep going from there.`,
      `Swap ho gaya. ${x} neeche index ${bestIndex} par chala gaya. Wahan se aage check karo.`,
      `स्वैप हो गया। ${x} नीचे इंडेक्स ${bestIndex} पर चला गया। वहाँ से आगे चेक करो।`
    ),
  downStop: ({ K, x, i, kids }) =>
    t(
      `${x} at index ${i} has children ${list(kids)}. ${x} is ${K.notMore} both of them, so the heap order holds. Stop here.`,
      `Index ${i} par ${x} ke children ${list(kids)} hain. ${x} dono se ${K.notMoreHi} hai, isliye heap order sahi hai. Yahin ruk jao.`,
      `इंडेक्स ${i} पर ${x} के चिल्ड्रन ${list(kids)} हैं। ${x} दोनों से ${K.notMoreDev} है, इसलिए हीप ऑर्डर सही है। यहीं रुक जाओ।`
    ),
  downLeaf: ({ x, i }) =>
    t(
      `${x} at index ${i} has no children: it is a leaf, so sifting down stops here.`,
      `Index ${i} par ${x} ka koi child nahi hai: yeh leaf hai, isliye sift down yahan ruk jaata hai.`,
      `इंडेक्स ${i} पर ${x} का कोई चाइल्ड नहीं है: ये लीफ़ है, इसलिए सिफ़्ट डाउन यहाँ रुक जाता है।`
    ),
  returned: ({ K, top, rootValue }) =>
    t(
      `Return ${top}. ${rootValue === null ? "The heap is now empty." : `The heap is valid again, and its new top is ${rootValue}, the next ${K.top} value.`}`,
      `${top} return karo. ${rootValue === null ? "Heap ab khaali hai." : `Heap phir se sahi hai, aur iska naya top ${rootValue} hai, jo agli ${K.topHi} value hai.`}`,
      `${top} रिटर्न करो। ${rootValue === null ? "हीप अब खाली है।" : `हीप फिर से सही है, और इसका नया टॉप ${rootValue} है, जो अगली ${K.topDev} वैल्यू है।`}`
    ),
  doneExtract: ({ K, extracted }) =>
    t(
      `Done. The values came out in the order ${list(extracted)}, which is ${K.order}. Each extract is O(log n). Extracting every value this way is exactly how Heap Sort works.`,
      `Ho gaya. Values is order mein bahar aayi: ${list(extracted)}, yaani ${K.orderHi}. Har extract O(log n) hai. Is tarah har value extract karna hi Heap Sort ka tareeka hai.`,
      `हो गया। वैल्यूज़ इस ऑर्डर में बाहर आईं: ${list(extracted)}, यानी ${K.orderDev}। हर एक्सट्रैक्ट O(log n) है। इस तरह हर वैल्यू एक्सट्रैक्ट करना ही हीप सॉर्ट का तरीका है।`
    ),
};

// ---- array helpers ----

/** The tree for the TreeView kit, built from the heap array (node id = array index). */
export function heapTree(array) {
  const nodes = {};
  array.forEach((value, i) => {
    nodes[i] = { value, left: 2 * i + 1 < array.length ? 2 * i + 1 : null, right: 2 * i + 2 < array.length ? 2 * i + 2 : null };
  });
  return { nodes, root: array.length ? 0 : null };
}

/** Height of a complete binary tree with n nodes (0 for an empty one). */
export const heapHeight = (n) => (n === 0 ? 0 : Math.floor(Math.log2(n)) + 1);

/** True if every parent is at least as good as its children for this kind of heap. */
export function isHeap(array, kind) {
  const { beats } = KINDS[kind];
  return array.every((value, i) => i === 0 || !beats(value, array[Math.floor((i - 1) / 2)]));
}

/**
 * @param {number[]} values  insert: pushed in this order; extract: the starting heap is built from these
 * @param {"insert"|"extract"} mode
 * @param {"max"|"min"} kind
 * @param {number} [count]   how many values to extract (extract mode)
 * @returns { steps } each step: { array, marks, edge, extracted, comparisons, swaps, line,
 *   message, narration, authored }
 *   marks  { [index]: state name from kits/theme.js } for cells/nodes that are not plain
 *   edge   [parent, child] indices of the edge being compared, or null
 */
export function heapSteps(values, mode, kind = "max", count = 1) {
  const K = KINDS[kind];
  const a = [];
  const extracted = [];
  const steps = [];
  let comparisons = 0;
  let swaps = 0;
  let recording = mode === "insert";

  const push = (line, message, { en, ...authored }, marks = {}, edge = null) => {
    if (!recording) return;
    steps.push({ array: a.slice(), marks, edge, extracted: extracted.slice(), comparisons, swaps, line, message, narration: en, authored });
  };
  const swap = (i, j) => {
    [a[i], a[j]] = [a[j], a[i]];
    swaps += 1;
  };

  const insert = (x) => {
    a.push(x);
    let i = a.length - 1;
    if (i === 0) {
      push(2, `push(${x}): a[0] = ${x}, new root`, SAY.firstInsert({ x }), { 0: "done" });
      return;
    }
    push(2, `push(${x}): a[${i}] = ${x}`, SAY.place({ x, i }), { [i]: "active" });
    while (i > 0) {
      const p = Math.floor((i - 1) / 2);
      comparisons += 1;
      if (!K.beats(a[i], a[p])) {
        push(5, `a[${p}] = ${a[p]} ${K.keep} ${a[i]}: stop`, SAY.upStop({ K, x, parent: a[p], i, p }), { [i]: "done", [p]: "compare" }, [p, i]);
        return;
      }
      push(6, `${a[i]} ${K.op} ${a[p]}: swap a[${i}], a[${p}]`, SAY.upSwap({ K, x, parent: a[p], i, p }), { [i]: "compare", [p]: "compare" }, [p, i]);
      swap(i, p);
      push(7, `i = ${p}`, SAY.swappedUp({ x, p }), { [p]: "swap", [i]: "swap" }, [p, i]);
      i = p;
    }
    push(3, `${x} is the new root`, SAY.upRoot({ K, x }), { 0: "done" });
  };

  const pop = () => {
    const top = a[0];
    push(2, `top = a[0] = ${top}`, SAY.take({ K, top }), { 0: "done" });
    const from = a.length - 1;
    const last = a.pop();
    if (a.length === 0) {
      extracted.push(top);
      push(3, `heap empty`, SAY.onlyOne({ top }));
      push(13, `return ${top}`, SAY.returned({ K, top, rootValue: null }));
      return;
    }
    a[0] = last;
    push(3, `a[0] = ${last} (from a[${from}]), size ${a.length}`, SAY.moveLast({ last, from }), { 0: "swap" });
    let i = 0;
    for (;;) {
      const l = 2 * i + 1;
      const r = 2 * i + 2;
      const kidIdx = [l, r].filter((c) => c < a.length);
      if (kidIdx.length === 0) {
        push(9, `a[${i}] = ${a[i]} is a leaf: stop`, SAY.downLeaf({ x: a[i], i }), { [i]: "done" });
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
        push(9, `${a[i]} ${K.keep} ${kids.join(", ")}: stop`, SAY.downStop({ K, x: a[i], i, kids }), { ...kidMarks, [i]: "done" });
        break;
      }
      push(10, `best child a[${best}] = ${a[best]}: swap a[${i}], a[${best}]`, SAY.downSwap({ K, x: a[i], i, kids, best: a[best], bestIndex: best }), { ...kidMarks, [i]: "active" }, [i, best]);
      const x = a[i];
      swap(i, best);
      push(11, `i = ${best}`, SAY.swappedDown({ x, bestIndex: best }), { [i]: "swap", [best]: "swap" }, [i, best]);
      i = best;
    }
    extracted.push(top);
    push(13, `return ${top}`, SAY.returned({ K, top, rootValue: a[0] }), { 0: "done" });
  };

  if (mode === "insert") {
    push(1, `push ${values.join(", ")} into a ${K.name}`, SAY.startInsert({ K, values }));
    for (const x of values) insert(x);
    push(9, `${K.name}: [${a.join(", ")}]`, SAY.doneInsert({ K, n: a.length, height: heapHeight(a.length), array: a, swaps }));
    return { steps };
  }

  // Extract mode: build the heap silently, then record the pops.
  for (const x of values) insert(x);
  comparisons = 0;
  swaps = 0;
  recording = true;
  const times = Math.max(1, Math.min(count, a.length));
  push(1, `pop() × ${times} from [${a.join(", ")}]`, SAY.startExtract({ K, array: a, count: times }));
  for (let k = 0; k < times; k += 1) pop();
  push(14, `extracted: ${extracted.join(", ")}`, SAY.doneExtract({ K, extracted }));
  return { steps };
}
