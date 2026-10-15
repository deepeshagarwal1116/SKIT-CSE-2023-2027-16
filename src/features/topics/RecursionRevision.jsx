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

export default function RecursionRevision() {
  return (
    <article className="mx-auto max-w-4xl space-y-5">
      <header className="rounded-2xl border border-indigo-500/20 bg-indigo-500/5 p-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-indigo-300">Revision notes</p>
        <h1 className="mt-2 text-2xl font-bold text-gray-100">Recursion</h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-gray-400">
          Recursion solves a problem by having a function call itself on smaller inputs. A correct
          recursive solution makes progress toward a base case, then combines the returned answers.
        </p>
      </header>

      <Section title="The two parts of every recursive solution">
        <p>
          <strong className="text-gray-200">Base case:</strong> the smallest input whose answer is
          known directly. It stops the chain of calls.
        </p>
        <p>
          <strong className="text-gray-200">Recursive case:</strong> reduces the input and calls the
          same function again. Each call must move closer to a base case.
        </p>
        <p>
          Without a reachable base case, calls continue until the program runs out of call-stack space.
        </p>
      </Section>

      <Section title="How calls and returns work">
        <p>
          Each call gets its own parameters and local state on the call stack. A call waits while its
          smaller recursive call runs. When the base case returns, the waiting calls resume in
          last-in, first-out order and finish their work.
        </p>
        <p>
          For <code className="text-cyan-200">factorial(4)</code>, the calls descend from 4 to 1;
          the answers then unwind as 1, 2, 6, and 24.
        </p>
        <Code>{`factorial(4)
  -> 4 * factorial(3)
       -> 3 * factorial(2)
            -> 2 * factorial(1)
                 -> 1  (base case)
            <- 2 * 1 = 2
       <- 3 * 2 = 6
  <- 4 * 6 = 24`}</Code>
      </Section>

      <Section title="Factorial">
        <p>
          Factorial multiplies a positive integer by every smaller positive integer.
          By definition, <code className="text-cyan-200">0! = 1</code> and{" "}
          <code className="text-cyan-200">1! = 1</code>.
        </p>
        <Code>{`factorial(n):
  if n <= 1: return 1
  return n * factorial(n - 1)`}</Code>
        <p>
          The input decreases by one each time. For n ≥ 1, this version uses O(n) time and O(n)
          call-stack space.
        </p>
      </Section>

      <Section title="Fibonacci">
        <p>
          In the standard Fibonacci sequence, <code className="text-cyan-200">fib(0) = 0</code>,
          <code className="text-cyan-200"> fib(1) = 1</code>, and every later value is the sum of
          the previous two.
        </p>
        <Code>{`fib(n):
  if n <= 1: return n
  return fib(n - 1) + fib(n - 2)`}</Code>
        <p>
          The direct recursive version is easy to understand, but it repeats work: calculating
          <code className="text-cyan-200"> fib(5)</code> reaches <code className="text-cyan-200">fib(3)</code>{" "}
          and <code className="text-cyan-200">fib(2)</code> through multiple branches. Its time is
          exponential (O(2ⁿ)), with O(n) maximum call-stack depth. Memoization or tabulation avoids
          recomputing the same values.
        </p>
      </Section>

      <Section title="Quick checklist and common mistakes">
        <ul className="list-disc space-y-2 pl-5 marker:text-indigo-300">
          <li>State the base case and verify it returns the correct value.</li>
          <li>Check that every recursive call makes progress toward a base case.</li>
          <li>Trace a small input by hand, including both the calls and the returns.</li>
          <li>Count repeated subproblems before assuming a recursive algorithm is efficient.</li>
          <li>Remember that active calls use stack space, even when the final output is small.</li>
        </ul>
      </Section>
    </article>
  );
}
