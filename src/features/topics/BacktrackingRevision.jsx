import React from "react";

const Section = ({ title, children }) => (
  <section className="rounded-2xl border border-gray-800 bg-gray-900/50 p-5">
    <h2 className="text-lg font-semibold text-gray-200">{title}</h2>
    <div className="mt-3 space-y-3 text-sm leading-7 text-gray-400">{children}</div>
  </section>
);

const Code = ({ children }) => (
  <pre className="overflow-x-auto rounded-xl border border-gray-800 bg-gray-950 p-4 font-mono text-sm leading-6 text-pink-200">
    <code>{children}</code>
  </pre>
);

export default function BacktrackingRevision() {
  return (
    <article className="mx-auto max-w-4xl space-y-5">
      <header className="rounded-2xl border border-pink-500/20 bg-pink-500/5 p-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-pink-300">Revision notes</p>
        <h1 className="mt-2 text-2xl font-bold text-gray-100">Backtracking</h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-gray-400">
          Backtracking incrementally builds a candidate solution, abandons branches that violate
          constraints, and restores state before exploring the next choice.
        </p>
      </header>

      <Section title="The general pattern">
        <p>Choose an option, recurse with that choice, and undo the choice after the branch returns.</p>
        <Code>{`search(state, choices):
  if state is complete:
    record solution
    return
  for choice in choices:
    if choice is allowed:
      apply choice
      search(state, remaining choices)
      undo choice`}</Code>
        <figure className="overflow-hidden rounded-xl border border-pink-500/20 bg-gray-950/40">
          <img
            src="/backtracking-tree.svg"
            alt="Decision tree showing choices being explored and rejected branches being pruned and undone"
            className="h-auto w-full"
          />
          <figcaption className="border-t border-pink-500/10 px-4 py-3 text-xs text-gray-500">
            Each branch applies a choice, explores deeper, then backtracks to undo that choice before
            trying the next one.
          </figcaption>
        </figure>
      </Section>

      <Section title="Permutations">
        <p>
          Fix one position at each recursion depth. Swap or mark a candidate, recurse on the remaining
          positions, then restore it. Distinct values produce n! arrangements; duplicate values need
          duplicate removal at each depth.
        </p>
        <p>The output-sensitive worst-case time is O(n · n!), and recursion uses O(n) stack space.</p>
      </Section>

      <Section title="Combination Sum">
        <p>
          Keep the current candidate index when reuse is allowed, and advance the index after excluding
          it. Reuse prevents artificial ordering duplicates. A positive remainder less than every
          remaining candidate can be pruned.
        </p>
      </Section>

      <Section title="Rat in a Maze">
        <p>
          Start at the top-left, explore only legal adjacent open cells, and add the destination path
          to the result. Remove the current cell from the path while returning, so sibling branches
          do not inherit it.
        </p>
        <p>With right/down moves on an n x n grid, the search depth can reach n² and worst-case time is exponential.</p>
      </Section>

      <Section title="N-Queens">
        <p>
          Place exactly one queen per row. Reject a column or diagonal already occupied by an earlier
          queen. Reaching row N records a solution and backtracking removes the current queen before
          trying another column.
        </p>
        <p>Worst-case search is exponential; basic auxiliary space is O(N) for the active row path.</p>
      </Section>

      <Section title="Sudoku Solver">
        <p>
          Try digits 1-9 in empty cells, checking the row, column, and 3 x 3 box. Undo a trial digit
          when it fails. A minimum-remaining-values heuristic searches the most constrained cell first.
        </p>
        <p>Worst-case time is exponential; active recursion depth is at most the number of empty cells.</p>
      </Section>

      <Section title="Quick checklist and common mistakes">
        <ul className="list-disc space-y-2 pl-5 marker:text-pink-300">
          <li>Define an exact base case before tracing the recursive branch.</li>
          <li>Undo every mutation with try/recursion/unchoose structure.</li>
          <li>Use constraint checks early to prune invalid branches.</li>
          <li>Be explicit about whether choices are reusable or may only be used once.</li>
          <li>Prevent duplicate permutations or combinations by using a depth-level rule.</li>
          <li>Copy a found path or output before continuing, if the same state object is reused.</li>
        </ul>
      </Section>
    </article>
  );
}
