import React from "react";

const Section = ({ title, children }) => (
  <section className="rounded-2xl border border-gray-800 bg-gray-900/50 p-5">
    <h2 className="text-lg font-semibold text-gray-200">{title}</h2>
    <div className="mt-3 space-y-3 text-sm leading-7 text-gray-400">{children}</div>
  </section>
);

const Code = ({ children }) => (
  <pre className="overflow-x-auto rounded-xl border border-gray-800 bg-gray-950 p-4 font-mono text-sm leading-6 text-violet-200">
    <code>{children}</code>
  </pre>
);

export default function DynamicProgrammingRevision() {
  return (
    <article className="mx-auto max-w-4xl space-y-5">
      <header className="rounded-2xl border border-violet-500/20 bg-violet-500/5 p-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-violet-300">Revision notes</p>
        <h1 className="mt-2 text-2xl font-bold text-gray-100">Dynamic Programming</h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-gray-400">
          Dynamic programming solves problems by defining smaller subproblems, storing their answers,
          and reusing those answers instead of recomputing them.
        </p>
      </header>

      <Section title="When to use dynamic programming">
        <p>
          <strong className="text-gray-200">Overlapping subproblems:</strong> the same smaller
          problems occur repeatedly. <strong className="text-gray-200">Optimal substructure:</strong>{" "}
          an optimal answer can be built from answers to smaller subproblems.
        </p>
        <p>
          If subproblems are not repeated, a direct recursive or iterative solution may be simpler.
          If the choices do not have the required optimal-substructure property, storing results
          alone will not make the approach correct.
        </p>
      </Section>

      <Section title="See the difference: Fibonacci(5)">
        <p>
          Both approaches use the same recurrence, <code className="text-violet-200">fib(n) = fib(n - 1) + fib(n - 2)</code>.
          The tree makes repeated work visible; the table stores each answer for reuse.
        </p>
        <figure className="overflow-hidden rounded-xl border border-violet-500/20 bg-gray-950/60">
          <div className="overflow-x-auto">
            <svg
              viewBox="0 0 900 410"
              role="img"
              aria-labelledby="dp-visual-title dp-visual-description"
              className="min-w-[700px] w-full"
            >
              <title id="dp-visual-title">Naive recursion repeats Fibonacci work; dynamic programming stores each result</title>
              <desc id="dp-visual-description">
                On the left, the call tree for Fibonacci of 5 computes Fibonacci of 3 twice.
                On the right, a table stores Fibonacci values from index 0 through 5, so each
                subproblem is computed once and reused.
              </desc>
              <rect x="14" y="14" width="424" height="382" rx="20" fill="#171c2b" stroke="#7f1d5a" />
              <rect x="462" y="14" width="424" height="382" rx="20" fill="#171c2b" stroke="#5b21b6" />
              <text x="226" y="48" textAnchor="middle" fill="#fda4d4" fontSize="18" fontWeight="700">
                Naive recursion: repeated work
              </text>
              <text x="674" y="48" textAnchor="middle" fill="#c4b5fd" fontSize="18" fontWeight="700">
                DP: compute once, reuse
              </text>

              <g stroke="#64748b" strokeWidth="2" fill="none">
                <path d="M225 108 L135 157" />
                <path d="M225 108 L315 157" />
                <path d="M135 197 L85 247" />
                <path d="M135 197 L185 247" />
                <path d="M315 197 L285 247" />
                <path d="M315 197 L365 247" />
              </g>
              <g fontFamily="ui-monospace, SFMono-Regular, monospace" textAnchor="middle" fontSize="14">
                <g fill="#312e3d" stroke="#a78bfa" strokeWidth="2">
                  <rect x="190" y="72" width="70" height="36" rx="18" />
                  <rect x="100" y="157" width="70" height="40" rx="18" />
                  <rect x="280" y="157" width="70" height="40" rx="18" />
                </g>
                <text x="225" y="96" fill="#ede9fe">fib(5)</text>
                <text x="135" y="182" fill="#ede9fe">fib(4)</text>
                <text x="315" y="182" fill="#fcd34d">fib(3)</text>
                <g fill="#3b2633" stroke="#fbbf24" strokeWidth="2">
                  <rect x="50" y="247" width="70" height="40" rx="18" />
                  <rect x="150" y="247" width="70" height="40" rx="18" />
                  <rect x="250" y="247" width="70" height="40" rx="18" />
                  <rect x="330" y="247" width="70" height="40" rx="18" />
                </g>
                <text x="85" y="272" fill="#fde68a">fib(3)</text>
                <text x="185" y="272" fill="#ede9fe">fib(2)</text>
                <text x="285" y="272" fill="#ede9fe">fib(2)</text>
                <text x="365" y="272" fill="#ede9fe">fib(1)</text>
              </g>
              <text x="225" y="329" textAnchor="middle" fill="#fcd34d" fontSize="13">
                fib(3) is solved in both branches
              </text>
              <text x="225" y="352" textAnchor="middle" fill="#9ca3af" fontSize="12">
                Larger inputs repeat even more subproblems.
              </text>

              <text x="674" y="88" textAnchor="middle" fill="#a5b4fc" fontSize="13">
                Build answers from the base cases upward
              </text>
              <g fontFamily="ui-monospace, SFMono-Regular, monospace" textAnchor="middle">
                <g fill="#26223a" stroke="#8b5cf6" strokeWidth="2">
                  <rect x="492" y="120" width="58" height="76" rx="12" />
                  <rect x="552" y="120" width="58" height="76" rx="12" />
                  <rect x="612" y="120" width="58" height="76" rx="12" />
                  <rect x="672" y="120" width="58" height="76" rx="12" fill="#064e3b" stroke="#34d399" />
                  <rect x="732" y="120" width="58" height="76" rx="12" />
                  <rect x="792" y="120" width="58" height="76" rx="12" />
                </g>
                <g fill="#ddd6fe" fontSize="13">
                  <text x="521" y="150">fib[0]</text><text x="521" y="178">0</text>
                  <text x="581" y="150">fib[1]</text><text x="581" y="178">1</text>
                  <text x="641" y="150">fib[2]</text><text x="641" y="178">1</text>
                  <text x="761" y="150">fib[4]</text><text x="761" y="178">3</text>
                  <text x="821" y="150">fib[5]</text><text x="821" y="178">5</text>
                </g>
                <g fill="#a7f3d0" fontSize="13">
                  <text x="701" y="150">fib[3]</text><text x="701" y="178">2</text>
                </g>
              </g>
              <text x="641" y="277" textAnchor="middle" fill="#6ee7b7" fontSize="13">
                Saved once, available for reuse
              </text>
              <text x="674" y="323" textAnchor="middle" fill="#c4b5fd" fontSize="14" fontWeight="600">
                6 states → O(n) time
              </text>
              <text x="674" y="348" textAnchor="middle" fill="#9ca3af" fontSize="12">
                Each state is evaluated only once.
              </text>
            </svg>
          </div>
          <figcaption className="border-t border-violet-500/10 px-4 py-3 text-xs text-gray-500">
            Dynamic programming keeps the answers to overlapping subproblems instead of rebuilding
            the same branches. For Fibonacci, this reduces exponential repeated work to linear time.
          </figcaption>
        </figure>
      </Section>

      <Section title="A reliable problem-solving recipe">
        <ol className="list-decimal space-y-2 pl-5 marker:text-violet-300">
          <li>Define the state: what exact subproblem does each state represent?</li>
          <li>Write the transition: how do choices relate the current state to smaller states?</li>
          <li>Set base cases for the smallest states and impossible situations.</li>
          <li>Choose memoization or a table order that computes dependencies first.</li>
          <li>Return the required state, then verify it with a small example.</li>
        </ol>
        <p>
          State dimensions should capture every piece of information that can affect future choices,
          such as an index, remaining capacity, amount, or position in a second string.
        </p>
      </Section>

      <Section title="Memoization and tabulation">
        <p>
          <strong className="text-gray-200">Memoization (top-down)</strong> starts from the target
          state and caches results from recursive calls. <strong className="text-gray-200">Tabulation
          (bottom-up)</strong> fills a table iteratively, in an order where each dependency is already
          available.
        </p>
        <Code>{`# Fibonacci, bottom-up
fib[0] = 0
fib[1] = 1
for i from 2 to n:
  fib[i] = fib[i - 1] + fib[i - 2]
return fib[n]`}</Code>
        <p>
          Fibonacci takes O(n) time and O(n) table space; keeping only the previous two values
          reduces auxiliary space to O(1). Memoization may be easier to derive, while tabulation
          avoids recursion depth and can make space optimization clearer.
        </p>
      </Section>

      <Section title="Common patterns">
        <ul className="list-disc space-y-2 pl-5 marker:text-violet-300">
          <li>
            <strong className="text-gray-200">One-dimensional:</strong> define the best answer up to
            an index or amount; examples include Fibonacci and coin change.
          </li>
          <li>
            <strong className="text-gray-200">Pick or skip:</strong> for 0/1 Knapsack, track item
            index and remaining capacity; each item can be used at most once.
          </li>
          <li>
            <strong className="text-gray-200">Two sequences:</strong> use a 2D state for prefixes of
            both strings; LCS and edit distance compare matching or differing characters.
          </li>
          <li>
            <strong className="text-gray-200">Subsequence:</strong> define what the best answer
            ending at an index means, as in the O(n²) LIS recurrence.
          </li>
        </ul>
        <p>
          For 0/1 Knapsack with a one-dimensional capacity array, iterate capacities downward so an
          item cannot be reused during the same iteration. For unbounded coin change, the iteration
          order depends on whether the problem asks for combinations or ordered sequences.
        </p>
      </Section>

      <Section title="Complexity and space optimization">
        <p>
          A useful estimate is <strong className="text-gray-200">number of states × work per state</strong>.
          For example, a table with n × m states and O(1) work per state takes O(nm) time. Space is
          usually the number of stored states, unless older layers can be discarded safely.
        </p>
        <p>
          Before compressing a table to one or two rows, check the transition dependencies and update
          order. An incorrect iteration direction can silently change a 0/1 problem into an
          unbounded one.
        </p>
      </Section>

      <Section title="Quick checklist and common mistakes">
        <ul className="list-disc space-y-2 pl-5 marker:text-violet-300">
          <li>Explain the meaning of every state in one sentence.</li>
          <li>Check base cases, boundaries, and unreachable states explicitly.</li>
          <li>Confirm every transition uses valid smaller states and represents all allowed choices.</li>
          <li>Distinguish counting, minimizing, maximizing, and feasibility: they use different combine rules.</li>
          <li>For knapsack and coin change, verify whether items or coins may be reused and whether order matters.</li>
          <li>Trace a small input by hand and compare the table with the expected answer.</li>
        </ul>
      </Section>
    </article>
  );
}
