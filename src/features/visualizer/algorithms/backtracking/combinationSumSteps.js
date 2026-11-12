export const CODE = {
  1: "function search(index, remaining, chosen) {",
  2: "  if (remaining === 0) { output.push(chosen); return; }",
  3: "  if (remaining < 0 || index === candidates.length) return;",
  4: "  chosen.push(candidates[index]);",
  5: "  search(index, remaining - candidates[index], chosen);",
  6: "  chosen.pop();",
  7: "  search(index + 1, remaining, chosen);",
  8: "}",
};

const authored = (message) => ({
  en: message,
  hinglish: {
    text: message,
    speech: "हर विकल्प को आज़माएँ और ज़रूरत पड़ने पर पीछे लौटें।",
  },
});

export function combinationSumSteps(candidates, target) {
  if (!Array.isArray(candidates) || candidates.length < 1 || candidates.length > 4
    || candidates.some((value) => !Number.isSafeInteger(value) || value < 1 || value > 9)) {
    throw new RangeError("Enter 1 to 4 positive candidate values from 1 to 9.");
  }
  if (new Set(candidates).size !== candidates.length) {
    throw new TypeError("Candidate values must be distinct.");
  }
  if (!Number.isSafeInteger(target) || target < 1 || target > 12) {
    throw new RangeError("Enter a target from 1 to 12.");
  }

  const sorted = candidates.slice().sort((a, b) => a - b);
  const nodes = {};
  const stack = [];
  const outputs = [];
  const steps = [];
  let nextId = 0;

  const push = (line, message, current, event) => {
    steps.push({
      nodes: Object.fromEntries(Object.entries(nodes).map(([id, node]) => [id, { ...node }])),
      stack: stack.map((frame) => ({ ...frame, chosen: frame.chosen.slice() })),
      outputs: outputs.map((combo) => combo.slice()),
      current,
      line,
      message,
      narration: message,
      authored: authored(message),
      event,
    });
  };

  const search = (index, remaining, chosen, parent, side) => {
    const id = nextId++;
    nodes[id] = { value: `${remaining}`, left: null, right: null };
    if (parent !== null) nodes[parent][side] = id;
    stack.push({ index, remaining, chosen: chosen.slice() });
    push(1, `Search candidates from position ${index + 1} with ${remaining} left.`, id, "enter");

    if (remaining === 0) {
      outputs.push(chosen.slice());
      push(2, `The target is reached. Record ${chosen.join(" + ")}.`, id, "found");
    } else if (remaining < 0 || index === sorted.length) {
      push(3, remaining < 0 ? "The remaining target is negative; this branch cannot work." : "No candidates remain for this branch.", id, "prune");
    } else {
      const value = sorted[index];
      push(4, `Choose ${value}; it may be reused in the next call.`, id, "include");
      search(index, remaining - value, [...chosen, value], id, "left");
      push(6, `Undo ${value} and try excluding it.`, id, "backtrack");
      search(index + 1, remaining, chosen, id, "right");
    }

    stack.pop();
    return id;
  };

  const root = search(0, target, [], null, null);
  push(8, outputs.length
    ? `Found ${outputs.length} combination${outputs.length === 1 ? "" : "s"} for ${target}.`
    : `No combination makes ${target}.`, null, "done");
  return { candidates: sorted, target, nodes, root, outputs, steps, code: CODE };
}
