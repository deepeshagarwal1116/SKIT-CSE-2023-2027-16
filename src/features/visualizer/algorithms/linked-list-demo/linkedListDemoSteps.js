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

const say = (message) => ({
  message,
  narration: message,
});
const chain = (n) => Array.from({ length: n }, (_, i) => (i + 1 < n ? i + 1 : n));

export function singlyListSteps(values) {
  const next = chain(values.length);
  const steps = [{ ...say("Start at the head and follow each next pointer until null."), line: 1, next: next.slice(), curr: 0, visited: [] }];
  for (let i = 0; i < values.length; i++) {
    steps.push({ ...say(`Visit node ${values[i]}.`), line: 3, next: next.slice(), curr: i, visited: values.slice(0, i).map((_, j) => j) });
    steps.push({ ...say(i + 1 < values.length ? `Follow next to node ${values[i + 1]}.` : "The next pointer is null; traversal is complete."), line: i + 1 < values.length ? 4 : 5, next: next.slice(), curr: i + 1 < values.length ? i + 1 : values.length, visited: values.map((_, j) => j) });
  }
  return steps;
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
