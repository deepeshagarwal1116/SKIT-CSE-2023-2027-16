# Building a visualizer

A visualizer is the **Visualize** tab of an algorithm: input + Run, an animation, the code
with the current line highlighted, an explanation for every step (read aloud in English,
Hinglish and Indian languages), and play / step / speed controls.

You only write **what the algorithm does** and **what to say**. The page layout, controls,
voice, translation and drawing are shared.

## 1. Pick the kit that matches how the algorithm looks

| Kit | Looks like | Use for | Copy this example |
|---|---|---|---|
| `ArrayBoxes` | boxes + pointer arrows | searching, two pointers, sliding window, prefix sum | `algorithms/classic-binary-search/` |
| `Bars` | bars by value | every sorting algorithm | `algorithms/bubble-sort/` |
| `LinkedListView` | nodes + next arrows | linked lists, stack/queue as lists | `algorithms/reverse-linked-list/` |
| `TreeView` | binary tree | traversals, BST, heaps, recursion trees | `algorithms/tree-traversals/` |
| `GraphView` | circles + edges | BFS, DFS, topological sort, Dijkstra, MST | `algorithms/bfs/` |
| `GridTable` | table of cells | dynamic programming, matrices, grids | `algorithms/fibonacci-dp/` |

All kits live in `src/features/visualizer/kits/` and are documented at the top of each file.
Heap Sort combines `TreeView` (the active heap, with array indices) and `Bars` (the full array
and its sorted suffix) so both representations stay synchronized during each step. Its
ascending mode uses a max-heap; descending mode uses a min-heap.
Counting Sort combines `GridTable` (frequency and cumulative-position rows) with `Bars` (input
and output arrays). Its visual demo accepts up to 10 integers from −9 to 9 to keep the key
range small enough to display; the stable placement pass scans the input right to left.
Its autoplay starts at the shared normal speed of 1.0× (1000 ms per step); the speed slider
shows a multiplier, not a duration in seconds.
Radix Sort combines `GridTable` (digit frequencies and cumulative positions) with `Bars`
(input and output arrays) to show stable least-significant-digit passes. Its visual demo accepts
up to 10 non-negative integers from 0 to 999.
Prefix Sum uses two `ArrayBoxes` rows to build a leading-zero prefix array, then highlights the
two prefix boundaries used for an inclusive range query: `prefix[right + 1] - prefix[left]`.
Array Rotation normalizes `k` and shows the three in-place reversals used for a right rotation:
the whole array, the first `k` values, and the remaining suffix. Negative counts rotate left.
Kadane's Algorithm tracks the best subarray ending at the current index and the overall best,
including the range bounds; initializing from the first value correctly handles all-negative input.
Boyer–Moore Majority Vote visualizes cancellation to select a candidate, then verifies its actual
frequency in a second pass so inputs without a strict majority return no result.
Frequency Counting scans the input once and maintains a hash map of distinct values and their
counts, then scans the map to find the highest frequency; ties keep whichever value is encountered
first in the map.
Separate Chaining uses a GridTable of seven bucket heads and LinkedListView chains. Its demo
supports insert, search, and delete, keeps colliding keys in the same bucket, and rejects duplicate
insertions. Deletion unlinks the matching node; miss and duplicate operations leave table state unchanged.

## 2. Copy the example folder

Copy it to `src/features/visualizer/algorithms/<algorithm-id>/` (the id from
`src/features/topics/curriculum.js`) and rename the three files:

| File | What you change |
|---|---|
| `<name>Steps.js` | `CODE` (the code panel), the `SAY` table (sentences), and the function that runs the algorithm and **records one object per step** |
| `<name>Steps.test.js` | checks the algorithm's result; keep the `checkNarration(steps, CODE)` test |
| `<Name>Visualizer.jsx` | inputs, how a step is coloured (`stateOf`), the stats shown |

### A step

Each step is a plain object: what the picture needs (array, pointers, current node…), plus

```js
{ line: 4,                         // highlighted line in CODE
  message: "a[1] = 5 > a[2] = 4 ?", // short technical line under the explanation
  narration: "Compare the values at index 1 and index 2: 5 and 4.",  // English, spoken
  authored: { hinglish: { text: "...Roman...", speech: "...देवनागरी..." } } }
```

Use the `push(line, message, SAY.something(...), extra)` helper from the examples; it fills
`narration` and `authored` from the `SAY` table.

### Colours: the step's state names

`default`, `dim`, `active`, `compare`, `swap`, `done`, `visited`, `queued` (see
`kits/theme.js`). Return one of these from `stateOf`; light mode is handled for you.

## 3. Writing the sentences (`SAY`)

* One `SAY` entry per kind of step, with `en` and `hinglish: { text, speech }`.
* **Name things**: "the low pointer moves to index 5", not "lo moves to 5". Bare variable
  names get machine-translated as ordinary words.
* Hinglish `text` uses Roman letters only; `speech` is the same sentence in Devanagari
  ("पॉइंटर", "इंडेक्स") so the Hindi voice pronounces it naturally. The test checks both.
* Keep each sentence short: one idea per step.

## 4. Register it (one line)

In `src/features/visualizer/registry.js`:

```js
"selection-sort": lazy(() => import("./algorithms/selection-sort/SelectionSortVisualizer")),
```

Always use `lazy(...)`: each visualizer then loads only when its page is opened, so the
site stays fast with 100+ algorithms. The algorithm card's **Visualize** chip turns on
automatically.

## 5. Check

```bash
npm test
npm run lint
npm run dev:all
```

In the browser: Run, step through, autoplay with **Voice on**, switch to Hinglish, try
light mode, and try a bad input (the error message should be friendly).

## Tips

* Keep inputs small (about 10 values) so the picture fits; validate with
  `parseNumbers(text, { min, max, maxCount })` from the kits.
* A new algorithm of the same family is mostly a new `*Steps.js`: e.g. Selection Sort can
  reuse `BubbleSortVisualizer.jsx` almost unchanged.
* If a picture needs something no kit offers, add an option to the kit (and update its
  example) instead of drawing from scratch, so every visualizer benefits.
