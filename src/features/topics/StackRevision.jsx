import React from "react";

const Section = ({ title, children }) => (
  <section className="rounded-2xl border border-gray-800 bg-gray-900/50 p-5">
    <h2 className="text-lg font-semibold text-gray-200">{title}</h2>
    <div className="mt-3 space-y-3 text-sm leading-7 text-gray-400">{children}</div>
  </section>
);

const Code = ({ children }) => (
  <pre className="overflow-x-auto rounded-xl border border-gray-800 bg-gray-950 p-4 font-mono text-sm leading-6 text-cyan-200">
    <code>{children}</code>
  </pre>
);

export default function StackRevision() {
  return (
    <article className="mx-auto max-w-4xl space-y-5">
      <header className="rounded-2xl border border-violet-500/20 bg-violet-500/5 p-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-violet-300">Revision notes</p>
        <h1 className="mt-2 text-2xl font-bold text-gray-100">Stack</h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-gray-400">
          A stack stores items in last-in, first-out order: the most recently added item is the
          first one removed. This simple rule helps solve problems involving nested structure,
          deferred work, and the next relevant element.
        </p>
      </header>

      <Section title="Core operations">
        <p>
          <strong className="text-gray-200">Push</strong> adds an item to the top;
          <strong className="text-gray-200"> pop</strong> removes and returns the top item; and
          <strong className="text-gray-200"> peek</strong> reads the top without removing it.
          Check that the stack is not empty before peeking or popping.
        </p>
        <Code>{`push(x)  // add x to the top
peek()   // read the top item
pop()    // remove and return the top item`}</Code>
        <p>
          These operations take O(1) time with a dynamic array or linked-list implementation.
          An array-backed stack uses O(n) space for n stored items.
        </p>
      </Section>

      <Section title="Choose the right stack pattern">
        <ul className="list-disc space-y-2 pl-5 marker:text-violet-300">
          <li>
            <strong className="text-gray-200">Nested or matching structure:</strong> push opening
            brackets and match each closing bracket with the most recent opener.
          </li>
          <li>
            <strong className="text-gray-200">Reverse order:</strong> push items, then pop them to
            process them in reverse.
          </li>
          <li>
            <strong className="text-gray-200">Next greater or smaller element:</strong> keep
            unresolved indices in a monotonic stack and resolve them when a new value breaks the
            ordering.
          </li>
          <li>
            <strong className="text-gray-200">Expression conversion or evaluation:</strong> use a
            stack for operators, operands, or partial results while respecting precedence.
          </li>
        </ul>
      </Section>

      <Section title="Balanced parentheses">
        <p>
          Push every opening bracket. For a closing bracket, the stack must be non-empty and its top
          must be the matching opener. The input is balanced only if no mismatch occurs and the
          stack is empty at the end.
        </p>
        <Code>{`for each character:
  if it is an opening bracket:
    push it
  else:
    if stack is empty or pop() does not match:
      return false
return stack is empty`}</Code>
        <p>This takes O(n) time and O(n) extra space in the worst case.</p>
      </Section>

      <Section title="Monotonic stacks">
        <p>
          A monotonic stack keeps candidate values or indices in increasing or decreasing order.
          Before adding the current item, pop candidates that the current item resolves. Each item
          is pushed once and popped at most once, so the full scan is O(n), even though one iteration
          may pop several items.
        </p>
        <Code>{`for i from 0 to n - 1:
  while stack is not empty and value[stack.top] < value[i]:
    answer[stack.pop()] = value[i]
  stack.push(i)`}</Code>
        <p>
          For a next-greater-element problem, unresolved indices left in the stack have no greater
          value later in the scan. Use indices when the answer needs a distance or position.
        </p>
      </Section>

      <Section title="Implementing a stack with queues">
        <p>
          A queue is first-in, first-out. To build a stack from queues, either rotate items after
          each insertion so the newest item is always at the front, or transfer items between two
          queues during removal. State clearly which operation is made O(1) and which may take O(n).
        </p>
      </Section>

      <Section title="Quick checklist and common mistakes">
        <ul className="list-disc space-y-2 pl-5 marker:text-violet-300">
          <li>Write down what the top of the stack represents before coding.</li>
          <li>Handle empty-stack cases before reading or removing the top.</li>
          <li>For matching brackets, check the bracket type as well as whether the stack is empty.</li>
          <li>For monotonic stacks, decide whether equal values should be popped for the problem's strict or non-strict comparison.</li>
          <li>Use indices instead of values when you need distances, positions, or to distinguish duplicates.</li>
          <li>Trace a short example and verify both the push and pop conditions.</li>
        </ul>
      </Section>
    </article>
  );
}
