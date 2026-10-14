// Step generators for the Linked List topic visualizers. Each snapshot is plain data so the
// algorithms can be tested without React and rendered with the shared LinkedListView kit.
export const CODES = {
  "singly-linked-list": {
    1: "Node* curr = head;",
    2: "while (curr != nullptr) {",
    3: "  visit(curr->value);",
    4: "  curr = curr->next;",
    5: "}",
  },
  "reverse-linked-list": {
    1: "Node* prev = nullptr; Node* curr = head;",
    2: "while (curr != nullptr) {",
    3: "  Node* next = curr->next;",
    4: "  curr->next = prev;",
    5: "  prev = curr;",
    6: "  curr = next;",
    7: "}",
    8: "return prev;",
  },
  "merge-two-sorted-lists": {
    1: "Node dummy; Node* tail = &dummy;",
    2: "while (a != nullptr && b != nullptr) {",
    3: "  if (a->value <= b->value) {",
    4: "    tail->next = a; a = a->next;",
    5: "  } else { tail->next = b; b = b->next; }",
    6: "  tail = tail->next;",
    7: "}",
    8: "tail->next = a ? a : b;",
    9: "return dummy.next;",
  },
  "floyd-cycle-detection": {
    1: "slow = head; fast = head;",
    2: "while (fast != nullptr && fast->next != nullptr) {",
    3: "  slow = slow->next;",
    4: "  fast = fast->next->next;",
    5: "  if (slow == fast) return true;",
    6: "}",
    7: "return false;",
  },
  "doubly-linked-list": {
    1: "Node* prev = nullptr;",
    2: "for (Node* curr = head; curr != nullptr; curr = curr->next) {",
    3: "  curr->prev = prev;",
    4: "  if (prev != nullptr) prev->next = curr;",
    5: "  prev = curr;",
    6: "}",
  },
};

export const SLL_OPERATIONS = {
  traverse: "Traverse",
  "insert-head": "Insert at head",
  "insert-tail": "Insert at tail",
  "insert-position": "Insert at position",
  "delete-head": "Delete from head",
  "delete-tail": "Delete from tail",
  "delete-position": "Delete at position",
  "delete-value": "Delete by value",
};

export const SLL_CODES = {
  traverse: {
    1: "Node* curr = head;",
    2: "while (curr != nullptr) {",
    3: "  visit(curr->value);",
    4: "  curr = curr->next;",
    5: "}",
  },
  "insert-head": {
    1: "Node* node = new Node(value);",
    2: "node->next = head;",
    3: "head = node;",
    4: "return head;",
  },
  "insert-tail": {
    1: "Node* node = new Node(value);",
    2: "if (head == nullptr) head = node;",
    3: "Node* curr = head;",
    4: "while (curr->next != nullptr) curr = curr->next;",
    5: "curr->next = node;",
    6: "return head;",
  },
  "insert-position": {
    1: "Node* node = new Node(value);",
    2: "if (position == 0) { node->next = head; head = node; }",
    3: "Node* curr = head;",
    4: "while (index < position - 1) curr = curr->next;",
    5: "node->next = curr->next;",
    6: "curr->next = node;",
    7: "return head;",
  },
  "delete-head": {
    1: "if (head == nullptr) return head;",
    2: "Node* removed = head;",
    3: "head = head->next;",
    4: "delete removed;",
    5: "return head;",
  },
  "delete-tail": {
    1: "if (head == nullptr) return head;",
    2: "if (head->next == nullptr) { delete head; head = nullptr; }",
    3: "Node* curr = head;",
    4: "while (curr->next->next != nullptr) curr = curr->next;",
    5: "delete curr->next; curr->next = nullptr;",
    6: "return head;",
  },
  "delete-position": {
    1: "if (position == 0) head = head->next;",
    2: "Node* prev = head;",
    3: "while (index < position - 1) prev = prev->next;",
    4: "Node* removed = prev->next;",
    5: "prev->next = removed->next;",
    6: "delete removed;",
    7: "return head;",
  },
  "delete-value": {
    1: "Node* curr = head; Node* prev = nullptr;",
    2: "while (curr != nullptr && curr->value != value) {",
    3: "  prev = curr; curr = curr->next;",
    4: "if (curr == nullptr) return head;",
    5: "if (prev == nullptr) head = curr->next;",
    6: "else prev->next = curr->next;",
    7: "delete curr;",
    8: "return head;",
  },
};

const say = (message) => ({
  message,
  narration: message,
});
const chain = (n) => Array.from({ length: n }, (_, i) => (i + 1 < n ? i + 1 : n));

const SLL_SAY = {
  start: (operation, detail = "") => ({
    en: `${SLL_OPERATIONS[operation]}${detail ? ` ${detail}` : ""}.`,
    hinglish: {
      text: `${SLL_OPERATIONS[operation]}${detail ? ` ${detail}` : ""}.`,
      speech: `${SLL_OPERATIONS[operation]}${detail ? ` ${detail}` : ""}।`,
    },
  }),
  current: (value, index) => ({
    en: `Current node is ${value} at index ${index}.`,
    hinglish: {
      text: `Current node ${value} index ${index} par hai.`,
      speech: `करंट नोड ${value} इंडेक्स ${index} पर है।`,
    },
  }),
  compare: (value, target) => ({
    en: `Compare node value ${value} with target ${target}.`,
    hinglish: {
      text: `Node value ${value} ko target ${target} se compare karenge.`,
      speech: `नोड वैल्यू ${value} को टारगेट ${target} से कम्पेयर करेंगे।`,
    },
  }),
  move: (value, index) => ({
    en: value === null ? "Move curr to null; the list end has been reached." : `Move curr to node ${value} at index ${index}.`,
    hinglish: {
      text: value === null ? "Curr ko null par move karenge; list ka end aa gaya." : `Curr ko index ${index} ke node ${value} par move karenge.`,
      speech: value === null ? "करंट को नल पर मूव करेंगे; लिस्ट का अंत आ गया।" : `करंट को इंडेक्स ${index} के नोड ${value} पर मूव करेंगे।`,
    },
  }),
  visit: (value) => ({
    en: `Visit node ${value}.`,
    hinglish: { text: `Node ${value} ko visit karenge.`, speech: `नोड ${value} को विज़िट करेंगे।` },
  }),
  create: (value) => ({
    en: `Create a new node containing ${value}.`,
    hinglish: { text: `${value} value wala naya node banayenge.`, speech: `${value} वैल्यू वाला नया नोड बनाएंगे।` },
  }),
  link: (from, to) => ({
    en: `Set the next link from ${from} to ${to}.`,
    hinglish: { text: `${from} ka next link ${to} par set karenge.`, speech: `${from} का नेक्स्ट लिंक ${to} पर सेट करेंगे।` },
  }),
  deleted: (value) => ({
    en: `Delete node ${value} and keep the remaining links connected.`,
    hinglish: { text: `Node ${value} delete karke baaki links connected rakhenge.`, speech: `नोड ${value} डिलीट करके बाकी लिंक्स कनेक्टेड रखेंगे।` },
  }),
  missing: (target) => ({
    en: `No matching node ${target} exists; the list stays unchanged.`,
    hinglish: { text: `${target} se match karta node nahi hai; list nahi badlegi.`, speech: `${target} से मैच करता नोड नहीं है; लिस्ट नहीं बदलेगी।` },
  }),
  empty: () => ({
    en: "The list is empty, so there is no node to remove.",
    hinglish: { text: "List khaali hai, isliye remove karne ke liye node nahi hai.", speech: "लिस्ट खाली है, इसलिए रिमूव करने के लिए नोड नहीं है।" },
  }),
  done: (result, values) => ({
    en: `${result}. Final list: ${values.length ? values.join(" → ") : "empty"}.`,
    hinglish: {
      text: `${result}. Final list: ${values.length ? values.join(" se ") : "empty"}.`,
      speech: `${result}। फाइनल लिस्ट: ${values.length ? values.join(" से ") : "खाली"}।`,
    },
  }),
};

function validateSinglyList(values, operation, options) {
  if (!Array.isArray(values) || values.length > 6 || values.some((value) => !Number.isInteger(value) || value < 0 || value > 99)) {
    throw new RangeError("Use up to 6 whole-number list values from 0 to 99.");
  }
  if (!Object.hasOwn(SLL_OPERATIONS, operation)) {
    throw new RangeError("Choose a supported singly linked list operation.");
  }
  if (operation.startsWith("insert-") && (!Number.isInteger(options.value) || options.value < 0 || options.value > 99)) {
    throw new RangeError("Enter an inserted value from 0 to 99.");
  }
  if (operation === "insert-position" && (!Number.isInteger(options.position) || options.position < 0 || options.position > values.length)) {
    throw new RangeError(`Insertion position must be from 0 to ${values.length}.`);
  }
  if (operation === "delete-position" && (!Number.isInteger(options.position) || options.position < 0 || options.position >= values.length)) {
    throw new RangeError(values.length
      ? `Deletion position must be from 0 to ${values.length - 1}.`
      : "Cannot delete by position from an empty list.");
  }
  if (operation === "delete-value" && (!Number.isInteger(options.value) || options.value < 0 || options.value > 99)) {
    throw new RangeError("Enter a deletion value from 0 to 99.");
  }
  if (operation.startsWith("insert-") && values.length >= 6) {
    throw new RangeError("The list can contain at most 6 values.");
  }
}

/** Generate a deterministic SLL operation trace using the shared LinkedListView snapshot format. */
export function singlyListOperationSteps(inputValues, operation = "traverse", options = {}) {
  if (!Array.isArray(inputValues) || !options || typeof options !== "object") {
    throw new RangeError("Provide list values and operation options.");
  }
  const values = inputValues.slice();
  validateSinglyList(values, operation, options);
  const steps = [];
  let links = chain(values.length);
  let head = values.length ? 0 : values.length;
  let curr = head;
  let prev = -1;
  let nextPtr;
  let linkChangedFrom = null;
  let visited = [];
  let result = "in progress";

  const push = (line, message, authored, extra = {}) => steps.push({
    message,
    narration: authored.en,
    authored: { hinglish: authored.hinglish },
    line,
    values: values.slice(),
    next: links.slice(),
    head,
    curr,
    prev,
    nextPtr,
    linkChangedFrom,
    visited: visited.slice(),
    result,
    ...extra,
  });
  const currentWords = (items, edges, start) => {
    const output = [];
    for (let index = start, guard = 0; index < items.length && guard < items.length; index = edges[index], guard += 1) {
      output.push(items[index]);
    }
    return output;
  };
  const finish = (resultText, line = Math.max(...Object.keys(SLL_CODES[operation]).map(Number))) => {
    result = resultText;
    const finalValues = currentWords(values, links, head);
    curr = links.length;
    prev = -1;
    for (let index = head, guard = 0; index < links.length && guard < links.length; index = links[index], guard += 1) {
      prev = index;
    }
    push(line, resultText, SLL_SAY.done(resultText, finalValues), {
      finalValues,
      done: true,
    });
    return steps;
  };

  const detail = operation.includes("position") ? `at zero-based position ${options.position}`
    : operation === "delete-value" ? `for value ${options.value}`
      : operation.startsWith("insert-") ? `with value ${options.value}` : "";
  push(1, `${SLL_OPERATIONS[operation]}${detail ? ` ${detail}` : ""}`, SLL_SAY.start(operation, detail));

  if (operation === "traverse") {
    curr = head;
    push(1, "Start at the head", SLL_SAY.start(operation));
    while (curr !== links.length) {
      push(2, `Check node ${values[curr]}`, SLL_SAY.current(values[curr], curr));
      visited.push(curr);
      push(3, `Visit node ${values[curr]}`, SLL_SAY.visit(values[curr]));
      nextPtr = links[curr];
      curr = nextPtr;
      push(curr === links.length ? 5 : 4, `Follow next to ${curr === links.length ? "null" : values[curr]}`, SLL_SAY.move(curr === links.length ? null : values[curr], curr));
    }
    return finish("Traversal complete");
  }

  if (operation.startsWith("insert-")) {
    const position = operation === "insert-head" ? 0
      : operation === "insert-tail" ? values.length
        : options.position;
    if (position > 0) {
      curr = head;
      for (let index = 0; index < position; index += 1) {
        prev = curr;
        visited.push(curr);
        push(3, `Move through node ${values[curr]}`, SLL_SAY.current(values[curr], curr));
        nextPtr = links[curr];
        curr = nextPtr;
        push(4, `Advance to index ${index + 1}`, SLL_SAY.move(curr < values.length ? values[curr] : null, curr));
      }
    }
    const successorBeforeInsert = curr;
    const newIndex = values.length;
    values.push(options.value);
    links.push(values.length);
    for (let index = 0; index < newIndex; index += 1) {
      if (links[index] === newIndex) links[index] = newIndex + 1;
    }
    curr = newIndex;
    push(1, `Create node ${options.value}`, SLL_SAY.create(options.value));
    if (position === 0) {
      const oldHead = head;
      links[newIndex] = oldHead < newIndex ? oldHead : newIndex + 1;
      nextPtr = links[newIndex];
      linkChangedFrom = newIndex;
      head = newIndex;
      curr = head;
      if (operation === "insert-position") {
        push(2, `Link new node ${options.value} to the old head and update head`, SLL_SAY.link("head", options.value));
      } else if (operation === "insert-tail") {
        push(2, `Set head to the new node ${options.value}`, SLL_SAY.link("head", options.value));
      } else {
        push(2, `Link new node ${options.value} to the old head`, SLL_SAY.link(options.value, oldHead < newIndex ? values[oldHead] : "null"));
        push(3, `Set head to node ${options.value}`, SLL_SAY.link("head", options.value));
      }
    } else {
      curr = successorBeforeInsert;
      const successorIndex = curr === newIndex ? newIndex + 1 : curr;
      const successor = successorIndex < values.length ? values[successorIndex] : "null";
      if (operation === "insert-position") {
        links[newIndex] = successorIndex;
        nextPtr = successorIndex;
        push(5, `Set new node next to ${successor}`, SLL_SAY.link(options.value, successor));
      }
      links[prev] = newIndex;
      linkChangedFrom = prev;
      curr = prev;
      push(operation === "insert-position" ? 6 : 5, `Link node ${values[prev]} to new node ${options.value}`, SLL_SAY.link(values[prev], options.value));
    }
    return finish(`Inserted ${options.value} at position ${position}`);
  }

  if (values.length === 0) {
    push(1, "List is empty", SLL_SAY.empty());
    return finish("Nothing deleted; list is empty");
  }

  let target = operation === "delete-head" ? 0
    : operation === "delete-tail" ? values.length - 1
      : operation === "delete-position" ? options.position : -1;

  curr = head;
  if (operation === "delete-value") {
    while (curr !== links.length) {
      push(2, `Compare ${values[curr]} with ${options.value}`, SLL_SAY.compare(values[curr], options.value));
      if (values[curr] === options.value) {
        target = curr;
        break;
      }
      prev = curr;
      visited.push(curr);
      nextPtr = links[curr];
      curr = nextPtr;
      push(3, `Advance to ${curr === links.length ? "null" : `node ${values[curr]}`}`, SLL_SAY.move(curr === links.length ? null : values[curr], curr));
    }
  } else {
    for (let index = 0; index < target; index += 1) {
      prev = curr;
      visited.push(curr);
      push(operation === "delete-tail" ? 3 : operation === "delete-position" ? 2 : 1, `Check node ${values[curr]}`, SLL_SAY.current(values[curr], curr));
      nextPtr = links[curr];
      curr = nextPtr;
      push(operation === "delete-tail" ? 4 : operation === "delete-position" ? 3 : 1, `Advance to node ${values[curr]}`, SLL_SAY.move(values[curr], curr));
    }
  }

  if (target < 0) {
    curr = links.length;
    push(4, `Value ${options.value} was not found`, SLL_SAY.missing(options.value));
    return finish(`Nothing deleted; value ${options.value} was not found`);
  }

  const removedValue = values[curr];
  nextPtr = links[curr];
  if (operation === "delete-tail" && values.length === 1) {
    head = values.length;
    push(2, `Delete the only node ${removedValue}`, SLL_SAY.deleted(removedValue));
  } else if (operation === "delete-position" && prev < 0) {
    head = nextPtr;
    push(1, `Move head past node ${removedValue}`, SLL_SAY.deleted(removedValue));
  }
  if (prev < 0) {
    if (operation !== "delete-tail" || values.length !== 1) head = nextPtr;
  } else {
    links[prev] = nextPtr;
  }
  linkChangedFrom = prev;
  if ((operation !== "delete-position" || prev >= 0) && !(operation === "delete-tail" && values.length === 1)) {
    const updateLine = operation === "delete-value" ? (prev < 0 ? 5 : 6)
      : operation === "delete-tail" ? 5 : operation === "delete-head" ? 3 : 5;
    push(updateLine, `Bypass node ${removedValue}`, SLL_SAY.deleted(removedValue));
  }

  const removedIndex = curr;
  const oldLength = values.length;
  values.splice(curr, 1);
  links.splice(removedIndex, 1);
  const remap = (index) => index === oldLength ? oldLength - 1 : index > removedIndex ? index - 1 : index;
  links = links.map(remap);
  head = remap(head);
  prev = prev >= 0 ? remap(prev) : -1;
  curr = Math.min(removedIndex, values.length);
  const removalLine = operation === "delete-value" ? 7
    : operation === "delete-tail" ? (oldLength === 1 ? 2 : 5)
      : operation === "delete-position" ? 6 : 4;
  push(removalLine, `Remove node ${removedValue}`, SLL_SAY.deleted(removedValue));
  const returnLine = operation === "delete-value" ? 8 : operation === "delete-position" ? 7 : operation === "delete-tail" ? 6 : 5;
  return finish(`Deleted ${removedValue} from position ${target}`, returnLine);
}

export function singlyListSteps(values) {
  return singlyListOperationSteps(values, "traverse");
}

export function reverseListSteps(values) {
  const n = values.length;
  const next = chain(n);
  const steps = [];
  let prev = -1;
  let curr = 0;
  let nextPtr;
  const push = (line, message, extra = {}) => steps.push({
    ...say(message), line, next: next.slice(), prev, curr, nextPtr, ...extra,
  });

  push(1, "Start with prev at null and curr at the head.");
  while (curr !== n) {
    nextPtr = next[curr];
    push(3, `Save the next node after ${values[curr]} before changing its link.`);
    next[curr] = prev;
    push(4, `Reverse the link from node ${values[curr]} to its previous node.`);
    prev = curr;
    push(5, `Move prev to node ${values[prev]}.`);
    curr = nextPtr;
    push(6, curr === n ? "Move curr to null; every node has been processed." : `Move curr to node ${values[curr]}.`);
  }
  nextPtr = undefined;
  push(8, "Return prev as the new head of the reversed list.", { head: prev });
  return steps;
}

export function mergeListSteps(left, right) {
  const values = [...left, ...right];
  const n = values.length;
  const next = Array.from({ length: n }, () => n);
  for (let i = 0; i + 1 < left.length; i++) next[i] = i + 1;
  for (let i = 0; i + 1 < right.length; i++) next[left.length + i] = left.length + i + 1;
  const order = [];
  let a = 0, b = left.length;
  const steps = [{ ...say("Compare the two head nodes and append the smaller one to the merged list."), line: 1, next: next.slice(), curr: undefined, order: [] }];
  while (a < left.length && b < n) {
    const takeFromLeft = values[a] <= values[b];
    const take = takeFromLeft ? a++ : b++;
    order.push(take);
    for (let i = 0; i < order.length; i++) next[order[i]] = order[i + 1] ?? n;
    steps.push({ ...say(`Append ${values[take]}; compare the remaining list heads.`), line: takeFromLeft ? 4 : 5, next: next.slice(), curr: take, order: order.slice() });
  }
  const remainder = a < left.length ? Array.from({ length: left.length - a }, (_, i) => a + i) : Array.from({ length: n - b }, (_, i) => b + i);
  order.push(...remainder);
  for (let i = 0; i < order.length; i++) next[order[i]] = order[i + 1] ?? n;
  steps.push({ ...say("Attach the remaining sorted nodes; the merged list is ready."), line: 8, next: next.slice(), curr: order.at(-1), order: order.slice(), head: order[0] });
  return { values, steps };
}

export function floydCycleSteps(values, hasCycle = true) {
  const n = values.length;
  const next = chain(n);
  if (hasCycle && n > 0) next[n - 1] = n === 1 ? 0 : 1; // self-loop for one node; otherwise cycle through the tail
  const steps = [{ ...say("Both pointers start at the head. The fast pointer will move twice as quickly."), line: 1, next: next.slice(), slow: 0, fast: 0 }];
  let slow = 0, fast = 0;
  for (let guard = 0; guard < n * 2 + 2; guard++) {
    if (fast === n || next[fast] === n) {
      steps.push({ ...say("The fast pointer reached null, so this list has no cycle."), line: 7, next: next.slice(), slow, fast: n, result: false });
      return steps;
    }
    slow = next[slow];
    fast = next[next[fast]];
    steps.push({ ...say(`Move slow to ${values[slow]} and fast to ${values[fast]}.`), line: 4, next: next.slice(), slow, fast });
    if (slow === fast) {
      steps.push({ ...say(`Both pointers meet at node ${values[slow]}, confirming a cycle.`), line: 5, next: next.slice(), slow, fast, result: true });
      return steps;
    }
  }
  return steps;
}

export function doublyListSteps(values) {
  const next = chain(values.length);
  const previous = values.map((_, i) => i - 1);
  const steps = [{ ...say("A doubly linked node stores both next and previous links."), line: 1, next: next.slice(), previous: previous.slice(), curr: 0 }];
  for (let i = 0; i < values.length; i++) {
    previous[i] = i - 1;
    steps.push({ ...say(`Set node ${values[i]}.prev to ${i ? values[i - 1] : "null"}; its next link points to ${i + 1 < values.length ? values[i + 1] : "null"}.`), line: 3, next: next.slice(), previous: previous.slice(), curr: i });
  }
  steps.push({ ...say("The list can now be traversed forward through next or backward through prev."), line: 6, next: next.slice(), previous: previous.slice(), curr: values.length - 1, done: true });
  return steps;
}
