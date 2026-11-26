// Step generator for the Merge K Sorted Lists visualizer (LinkedListView rows + TreeView heap).
// Pure: no React.
// A min-heap holds at most one node per list: the smallest node not yet merged from that list.
// Pop the smallest, append it to the result, and push its successor from the same list.
// Time O(N log k) for N nodes in k lists; the heap never holds more than k nodes.

export const CODE = {
  1: "ListNode* mergeKLists(vector<ListNode*>& lists) {",
  2: "  priority_queue<ListNode*, vector<ListNode*>, ByValue> pq;  // min-heap",
  3: "  for (ListNode* head : lists) if (head) pq.push(head);",
  4: "  ListNode dummy;  ListNode* tail = &dummy;",
  5: "  while (!pq.empty()) {",
  6: "    ListNode* node = pq.top();  pq.pop();  // smallest head",
  7: "    tail->next = node;  tail = node;",
  8: "    if (node->next) pq.push(node->next);  // same list's next node",
  9: "  }",
  10: "  return dummy.next;",
  11: "}",
};

const t = (en, text, speech) => ({ en, hinglish: { text, speech } });
const list = (items) => items.join(", ");
const name = (i) => `list ${i + 1}`;
const nameDev = (i) => `लिस्ट ${i + 1}`;

const SAY = {
  start: ({ k, total }) =>
    t(
      `Merge ${k} sorted lists, ${total} nodes in all, into one sorted list. The smallest remaining node is always the head of one of the lists, so keep only the ${k} heads in a min-heap and repeatedly take the smallest.`,
      `${k} sorted lists ko, kul ${total} nodes, ek sorted list mein merge karo. Bachi hui sabse chhoti node hamesha kisi list ka head hoti hai, isliye sirf ${k} heads ko min-heap mein rakho aur baar baar sabse chhoti nikalo.`,
      `${k} सॉर्टेड लिस्ट्स को, कुल ${total} नोड्स, एक सॉर्टेड लिस्ट में मर्ज करो। बची हुई सबसे छोटी नोड हमेशा किसी लिस्ट का हेड होती है, इसलिए सिर्फ ${k} हेड्स को मिन-हीप में रखो और बार बार सबसे छोटी निकालो।`
    ),
  pushHead: ({ x, li, size }) =>
    t(
      `Push the head of ${name(li)}, ${x}, into the min-heap. The heap now has ${size} node${size === 1 ? "" : "s"}, and the smallest is at the root.`,
      `${name(li)} ka head, ${x}, min-heap mein daalo. Heap mein ab ${size} node hain, aur sabse chhoti root par hai.`,
      `${nameDev(li)} का हेड, ${x}, मिन-हीप में डालो। हीप में अब ${size} नोड हैं, और सबसे छोटी रूट पर है।`
    ),
  emptyList: ({ li }) =>
    t(
      `${name(li)} is empty, so it has no head to push.`,
      `${name(li)} khaali hai, isliye daalne ke liye koi head nahi hai.`,
      `${nameDev(li)} खाली है, इसलिए डालने के लिए कोई हेड नहीं है।`
    ),
  allEmpty: () =>
    t(
      `Every list is empty, so the heap stays empty and the merged list is empty too.`,
      `Saari lists khaali hain, isliye heap khaali rehta hai aur merged list bhi khaali hai.`,
      `सारी लिस्ट्स खाली हैं, इसलिए हीप खाली रहता है और मर्ज्ड लिस्ट भी खाली है।`
    ),
  pop: ({ x, li, others }) =>
    t(
      `The heap root is ${x} from ${name(li)}. ${others.length ? `It is not larger than the other heads in the heap (${list(others)}), so` : "It is the only node left in the heap, so"} it is the smallest node left anywhere. Pop it.`,
      `Heap ka root ${name(li)} ka ${x} hai. ${others.length ? `Yeh heap ke baaki heads (${list(others)}) se bada nahi hai, isliye` : "Heap mein sirf yahi node bachi hai, isliye"} yeh kahin bhi bachi sabse chhoti node hai. Ise pop karo.`,
      `हीप का रूट ${nameDev(li)} का ${x} है। ${others.length ? `ये हीप के बाकी हेड्स (${list(others)}) से बड़ा नहीं है, इसलिए` : "हीप में सिर्फ यही नोड बची है, इसलिए"} ये कहीं भी बची सबसे छोटी नोड है। इसे पॉप करो।`
    ),
  append: ({ x, merged }) =>
    t(
      `Link ${x} after the tail of the merged list and move the tail to it. Merged so far: ${list(merged)}.`,
      `${x} ko merged list ki tail ke baad jodo aur tail ko us par le jao. Ab tak merged: ${list(merged)}.`,
      `${x} को मर्ज्ड लिस्ट की टेल के बाद जोड़ो और टेल को उस पर ले जाओ। अब तक मर्ज्ड: ${list(merged)}।`
    ),
  pushNext: ({ x, li, size }) =>
    t(
      `The node just taken came from ${name(li)}, so that list's next node, ${x}, joins the heap. The heap has ${size} node${size === 1 ? "" : "s"} again: at most one per list.`,
      `Abhi li gayi node ${name(li)} se aayi thi, isliye us list ki agli node, ${x}, heap mein aati hai. Heap mein phir ${size} node hain: har list se zyada se zyada ek.`,
      `अभी ली गई नोड ${nameDev(li)} से आई थी, इसलिए उस लिस्ट की अगली नोड, ${x}, हीप में आती है। हीप में फिर ${size} नोड हैं: हर लिस्ट से ज़्यादा से ज़्यादा एक।`
    ),
  listDone: ({ li, size }) =>
    t(
      `${name(li)} has no more nodes, so nothing joins the heap. ${size ? `The heap shrinks to ${size}.` : "The heap is now empty."}`,
      `${name(li)} mein aur nodes nahi hain, isliye heap mein kuch nahi aata. ${size ? `Heap ${size} ka ho jaata hai.` : "Heap ab khaali hai."}`,
      `${nameDev(li)} में और नोड्स नहीं हैं, इसलिए हीप में कुछ नहीं आता। ${size ? `हीप ${size} का हो जाता है।` : "हीप अब खाली है।"}`
    ),
  done: ({ merged, k, total }) =>
    t(
      `Done. The merged list is ${list(merged)}. Each of the ${total} nodes was pushed and popped once on a heap of at most ${k} nodes, so the time is O(N log k), and the heap uses O(k) space. No new nodes were made: the old nodes were only relinked.`,
      `Ho gaya. Merged list hai ${list(merged)}. ${total} nodes mein se har ek zyada se zyada ${k} nodes ke heap par ek baar push aur pop hui, isliye time O(N log k) hai, aur heap O(k) space leta hai. Koi nayi node nahi bani: purani nodes ko sirf dobara joda gaya.`,
      `हो गया। मर्ज्ड लिस्ट है ${list(merged)}। ${total} नोड्स में से हर एक ज़्यादा से ज़्यादा ${k} नोड्स के हीप पर एक बार पुश और पॉप हुई, इसलिए टाइम O(N log k) है, और हीप O(k) स्पेस लेता है। कोई नई नोड नहीं बनी: पुरानी नोड्स को सिर्फ दोबारा जोड़ा गया।`
    ),
};

// Heap entries are { value, list, pos }; ties on value go to the lower list number, so the
// output is stable and the tests are predictable.
const less = (a, b) => a.value < b.value || (a.value === b.value && a.list < b.list);

/**
 * @param {number[][]} lists  k sorted lists (empty lists allowed)
 * @returns { steps } each step: { lists, taken, heap, marks, merged, comparisons, line, message,
 *   narration, authored }
 *   taken   per list, how many of its nodes are already in the merged list
 *   heap    the heap array of { value, list, pos }; marks use heap indices
 *   merged  [{ value, list }] in merged order
 */
export function mergeKSteps(lists) {
  const k = lists.length;
  const total = lists.reduce((sum, l) => sum + l.length, 0);
  const heap = [];
  const taken = lists.map(() => 0);
  const merged = [];
  const steps = [];
  let comparisons = 0;

  const push = (line, message, { en, ...authored }, marks = {}) => {
    steps.push({ lists, taken: taken.slice(), heap: heap.map((e) => ({ ...e })), marks, merged: merged.slice(), comparisons, line, message, narration: en, authored });
  };
  const swap = (i, j) => ([heap[i], heap[j]] = [heap[j], heap[i]]);
  const siftUp = (i) => {
    while (i > 0) {
      const p = Math.floor((i - 1) / 2);
      comparisons += 1;
      if (!less(heap[i], heap[p])) break;
      swap(i, p);
      i = p;
    }
    return i;
  };
  const siftDown = (i) => {
    for (;;) {
      let best = i;
      for (const c of [2 * i + 1, 2 * i + 2]) {
        if (c >= heap.length) continue;
        comparisons += 1;
        if (less(heap[c], heap[best])) best = c;
      }
      if (best === i) return;
      swap(i, best);
      i = best;
    }
  };
  const insert = (entry) => {
    heap.push(entry);
    return siftUp(heap.length - 1);
  };

  push(2, `k = ${k}, N = ${total}`, SAY.start({ k, total }));

  lists.forEach((l, li) => {
    if (!l.length) {
      push(3, `${name(li)} is empty`, SAY.emptyList({ li }));
      return;
    }
    const at = insert({ value: l[0], list: li, pos: 0 });
    push(3, `push ${l[0]} (${name(li)})`, SAY.pushHead({ x: l[0], li, size: heap.length }), { [at]: "active" });
  });

  if (!heap.length) {
    push(10, "return null", SAY.allEmpty());
    return { steps };
  }

  while (heap.length) {
    const top = heap[0];
    const others = heap.slice(1).map((e) => e.value);
    push(6, `pop ${top.value} (${name(top.list)})`, SAY.pop({ x: top.value, li: top.list, others }), { 0: "done", ...Object.fromEntries(heap.slice(1).map((_, i) => [i + 1, "compare"])) });

    const last = heap.pop();
    if (heap.length) {
      heap[0] = last;
      siftDown(0);
    }
    merged.push({ value: top.value, list: top.list });
    taken[top.list] += 1;
    push(7, `tail → ${top.value}`, SAY.append({ x: top.value, merged: merged.map((m) => m.value) }));

    const l = lists[top.list];
    const nextPos = top.pos + 1;
    if (nextPos < l.length) {
      const at = insert({ value: l[nextPos], list: top.list, pos: nextPos });
      push(8, `push ${l[nextPos]} (${name(top.list)})`, SAY.pushNext({ x: l[nextPos], li: top.list, size: heap.length }), { [at]: "active" });
    } else {
      push(8, `${name(top.list)} finished`, SAY.listDone({ li: top.list, size: heap.length }));
    }
  }

  push(10, `merged: ${merged.map((m) => m.value).join(" → ")}`, SAY.done({ merged: merged.map((m) => m.value), k, total }));
  return { steps };
}

/** Parse "1, 4, 5 | 1, 3, 4 | 2, 6" into lists; throws a readable error. */
export function parseLists(text, { maxLists = 4, maxPerList = 5, maxTotal = 12 } = {}) {
  const parts = String(text).split("|");
  if (parts.length < 2 || parts.length > maxLists) throw new Error(`Enter 2 to ${maxLists} lists separated by |.`);
  const lists = parts.map((part, i) => {
    const items = part.split(/[\s,]+/).filter(Boolean);
    const nums = items.map(Number);
    if (nums.some((n) => !Number.isInteger(n) || n < 0 || n > 99)) throw new Error(`List ${i + 1}: use whole numbers from 0 to 99.`);
    if (nums.length > maxPerList) throw new Error(`List ${i + 1}: use at most ${maxPerList} numbers.`);
    if (nums.some((n, j) => j > 0 && nums[j - 1] > n)) throw new Error(`List ${i + 1} must be sorted from smallest to largest.`);
    return nums;
  });
  if (lists.reduce((s, l) => s + l.length, 0) > maxTotal) throw new Error(`Use at most ${maxTotal} numbers in total.`);
  return lists;
}
