// Step generator for the Reverse a Linked List visualizer (example of the LinkedListView kit).
//
// Nodes keep their positions; `next[i]` is the index of node i's next node, -1 for the null
// on the left (end of the reversed part) or n for the null on the right (end of the original).

export const CODE = {
  1: "Node* prev = nullptr; Node* curr = head;",
  2: "while (curr != nullptr) {",
  3: "  Node* next = curr->next;",
  4: "  curr->next = prev;",
  5: "  prev = curr;",
  6: "  curr = next;",
  7: "}",
  8: "return prev;  // the new head",
};

const SAY = {
  start: ({ first }) => ({
    en: `We start with the previous pointer at null and the current pointer at the head, node ${first}.`,
    hinglish: {
      text: `Shuru mein previous pointer null par hai aur current pointer head, yaani node ${first} par.`,
      speech: `शुरू में प्रीवियस पॉइंटर नल पर है और करंट पॉइंटर हेड, यानी नोड ${first} पर।`,
    },
  }),
  loop: ({ value }) => ({
    en: `The current node is ${value}, not null, so we continue.`,
    hinglish: {
      text: `Current node ${value} hai, null nahi, isliye aage badhte hain.`,
      speech: `करंट नोड ${value} है, नल नहीं, इसलिए आगे बढ़ते हैं।`,
    },
  }),
  saveNext: ({ value, nextValue }) => ({
    en: `Remember the node after ${value}: ${nextValue === null ? "it is null" : `it is ${nextValue}`}. Otherwise we would lose the rest of the list.`,
    hinglish: {
      text: `${value} ke baad wala node yaad rakho: ${nextValue === null ? "woh null hai" : `woh ${nextValue} hai`}. Warna baaki list kho jaayegi.`,
      speech: `${value} के बाद वाला नोड याद रखो: ${nextValue === null ? "वो नल है" : `वो ${nextValue} है`}। वरना बाकी लिस्ट खो जाएगी।`,
    },
  }),
  reverse: ({ value, prevValue }) => ({
    en: `Reverse the link: node ${value} now points back to ${prevValue === null ? "null" : `node ${prevValue}`}.`,
    hinglish: {
      text: `Link ulta karo: node ${value} ab ${prevValue === null ? "null" : `node ${prevValue}`} ki taraf point karta hai.`,
      speech: `लिंक उल्टा करो: नोड ${value} अब ${prevValue === null ? "नल" : `नोड ${prevValue}`} की तरफ पॉइंट करता है।`,
    },
  }),
  movePrev: ({ value }) => ({
    en: `Move the previous pointer forward to node ${value}.`,
    hinglish: {
      text: `Previous pointer ko aage node ${value} par le aao.`,
      speech: `प्रीवियस पॉइंटर को आगे नोड ${value} पर ले आओ।`,
    },
  }),
  moveCurr: ({ nextValue }) => ({
    en: `Move the current pointer to the saved next node, ${nextValue === null ? "which is null" : `node ${nextValue}`}.`,
    hinglish: {
      text: `Current pointer ko saved next node par le jao, ${nextValue === null ? "jo null hai" : `yaani node ${nextValue}`}.`,
      speech: `करंट पॉइंटर को सेव्ड नेक्स्ट नोड पर ले जाओ, ${nextValue === null ? "जो नल है" : `यानी नोड ${nextValue}`}।`,
    },
  }),
  stop: () => ({
    en: `The current pointer is null, so every link has been reversed.`,
    hinglish: {
      text: `Current pointer null ho gaya, matlab saare links ulte ho chuke hain.`,
      speech: `करंट पॉइंटर नल हो गया, मतलब सारे लिंक्स उल्टे हो चुके हैं।`,
    },
  }),
  done: ({ head }) => ({
    en: `Return the previous pointer. Node ${head} is the new head of the reversed list.`,
    hinglish: {
      text: `Previous pointer return karo. Node ${head} ab reversed list ka naya head hai.`,
      speech: `प्रीवियस पॉइंटर रिटर्न करो। नोड ${head} अब रिवर्स्ड लिस्ट का नया हेड है।`,
    },
  }),
};

/**
 * @param {number[]} values  the list, head first
 * @returns steps: { next, prev, curr, nextPtr, head, line, message, narration, authored }
 *          (pointer indexes: -1 = null on the left, n = null on the right, undefined = not shown)
 */
export function reverseListSteps(values) {
  const n = values.length;
  const next = values.map((_, i) => (i + 1 < n ? i + 1 : n));
  const steps = [];
  const val = (i) => (i === -1 || i === n ? null : values[i]);
  let prev = -1;
  let curr = 0;
  let nextPtr;

  const push = (line, message, { en, ...authored }, extra = {}) =>
    steps.push({ next: next.slice(), prev, curr, nextPtr, head: undefined, line, message, narration: en, authored, ...extra });

  push(1, `prev = null, curr = ${values[0]}`, SAY.start({ first: values[0] }));

  while (curr !== n) {
    push(2, `curr = ${values[curr]} != null`, SAY.loop({ value: values[curr] }));
    nextPtr = next[curr];
    push(3, `next = ${val(nextPtr) ?? "null"}`, SAY.saveNext({ value: values[curr], nextValue: val(nextPtr) }));
    next[curr] = prev;
    push(4, `${values[curr]}.next = ${val(prev) ?? "null"}`, SAY.reverse({ value: values[curr], prevValue: val(prev) }));
    prev = curr;
    push(5, `prev = ${values[prev]}`, SAY.movePrev({ value: values[prev] }));
    curr = nextPtr;
    push(6, `curr = ${val(curr) ?? "null"}`, SAY.moveCurr({ nextValue: val(curr) }));
  }

  nextPtr = undefined;
  push(2, "curr == null", SAY.stop());
  push(8, `return ${values[prev]}`, SAY.done({ head: values[prev] }), { head: prev });
  return steps;
}

/** Follow the `next` links from `start` and return the values in order (used by tests). */
export function readList(values, next, start) {
  const out = [];
  for (let i = start, guard = 0; i >= 0 && i < values.length && guard <= values.length; i = next[i], guard++) out.push(values[i]);
  return out;
}
