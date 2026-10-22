export const CODE = {
  1: "function generateSubsets(index, items, chosen) {",
  2: "  if (index === items.length) {",
  3: "    output.push(chosen);",
  4: "  chosen.push(items[index]);",
  5: "  generateSubsets(index + 1, items, chosen);",
  6: "  chosen.pop();",
  7: "  // Exclude the current item",
  8: "  generateSubsets(index + 1, items, chosen);",
  9: "  return;",
  10: "}",
};

const SAY = {
  enter: ({ index, chosen }) => ({
    en: `Enter generateSubsets at item ${index + 1}. The chosen subset is ${chosen.length ? chosen.join(", ") : "empty"}.`,
    hinglish: {
      text: `Item ${index + 1} par generateSubsets call hua. Chuna hua subset ${chosen.length ? chosen.join(", ") : "empty"} hai.`,
      speech: `आइटम ${index + 1} पर जनरेट सबसेट्स कॉल हुआ। चुना हुआ सबसेट ${chosen.length ? chosen.join(", ") : "एम्प्टी"} है।`,
    },
  }),
  check: ({ index, count }) => ({
    en: `Check the stopping condition: item index ${index} ${index === count ? "has reached" : "has not reached"} the item count ${count}.`,
    hinglish: {
      text: `Stop condition check karo: item index ${index}, item count ${count} ${index === count ? "tak pahunch gaya" : "tak nahi pahuncha"}.`,
      speech: `स्टॉप कंडीशन चेक करो: आइटम इंडेक्स ${index}, आइटम काउंट ${count} ${index === count ? "तक पहुँच गया" : "तक नहीं पहुँचा"}।`,
    },
  }),
  save: ({ chosen, count }) => ({
    en: `All ${count} items have a decision. Add ${chosen.length ? chosen.join(", ") : "the empty subset"} to the output.`,
    hinglish: {
      text: `Saare ${count} items par decision ho gaya. ${chosen.length ? chosen.join(", ") : "empty subset"} ko output mein jodo.`,
      speech: `सारे ${count} आइटम्स पर डिसीज़न हो गया। ${chosen.length ? chosen.join(", ") : "एम्प्टी सबसेट"} को आउटपुट में जोड़ो।`,
    },
  }),
  include: ({ item }) => ({
    en: `Choose to include ${item} in the current subset, then explore that branch first.`,
    hinglish: {
      text: `${item} ko current subset mein include karo, phir pehle is branch ko explore karo.`,
      speech: `${item} को करंट सबसेट में इन्क्लूड करो, फिर पहले इस ब्रांच को एक्सप्लोर करो।`,
    },
  }),
  backtrack: ({ item, chosen }) => ({
    en: `Backtrack by removing ${item}. The subset is now ${chosen.length ? chosen.join(", ") : "empty"}.`,
    hinglish: {
      text: `${item} ko hata kar backtrack karo. Ab subset ${chosen.length ? chosen.join(", ") : "empty"} hai.`,
      speech: `${item} को हटाकर बैकट्रैक करो। अब सबसेट ${chosen.length ? chosen.join(", ") : "एम्प्टी"} है।`,
    },
  }),
  exclude: ({ item }) => ({
    en: `Skip ${item} and explore the branch where it is not part of the subset.`,
    hinglish: {
      text: `${item} ko skip karo aur woh branch dekho jahan yeh subset ka part nahi hai.`,
      speech: `${item} को स्किप करो और वह ब्रांच देखो जहाँ यह सबसेट का पार्ट नहीं है।`,
    },
  }),
  returned: ({ index }) => ({
    en: `Both choices below item index ${index} are complete. Return to the previous decision.`,
    hinglish: {
      text: `Item index ${index} ke neeche dono choices poori hain. Pichhle decision par return karo.`,
      speech: `आइटम इंडेक्स ${index} के नीचे दोनों चॉइसेज़ पूरी हैं। पिछले डिसीजन पर रिटर्न करो।`,
    },
  }),
  done: ({ count, total }) => ({
    en: `The recursion is complete: ${count} items produced ${total} subsets, including the empty subset.`,
    hinglish: {
      text: `Recursion poora hua: ${count} items se empty subset samet ${total} subsets bane.`,
      speech: `रिकर्शन पूरा हुआ: ${count} आइटम्स से एम्प्टी सबसेट समेत ${total} सबसेट्स बने।`,
    },
  }),
};

/** Build the include/exclude recursion tree and a narrated snapshot for every decision. */
export function generateSubsetsSteps(items) {
  if (!Array.isArray(items) || items.length < 1 || items.length > 4) {
    throw new RangeError("Enter between 1 and 4 distinct items.");
  }
  if (items.some((item) => typeof item !== "string" || !item.trim() || item.trim().length > 3)) {
    throw new TypeError("Each item must be a non-empty label of at most 3 characters.");
  }
  const normalized = items.map((item) => item.trim());
  if (new Set(normalized).size !== normalized.length) {
    throw new TypeError("Enter distinct item labels.");
  }

  const nodes = {};
  const path = [];
  const stack = [];
  const outputs = [];
  const completed = [];
  const steps = [];
  let nextId = 0;

  const push = (line, message, authored, current, event) => {
    steps.push({
      nodes: Object.fromEntries(Object.entries(nodes).map(([id, node]) => [id, { ...node }])),
      path: path.slice(),
      stack: stack.map((frame) => ({ ...frame, chosen: frame.chosen.slice() })),
      outputs: outputs.map((subset) => subset.slice()),
      completed: completed.slice(),
      selected: stack.at(-1)?.chosen.slice() ?? [],
      current,
      line,
      message,
      narration: authored.en,
      authored,
      event,
    });
  };

  const solve = (index, chosen, parent, side) => {
    const id = nextId++;
    nodes[id] = { value: `i${index}`, left: null, right: null };
    if (parent !== null) nodes[parent][side] = id;
    path.push(id);
    stack.push({ index, chosen: chosen.slice() });
    push(1, `generateSubsets(${index}, [${chosen.join(", ")}])`, SAY.enter({
      index, chosen,
    }), id, "enter");
    push(2, `Check ${index} === ${normalized.length}`, SAY.check({
      index, count: normalized.length,
    }), id, "check");

    if (index === normalized.length) {
      const subset = chosen.slice();
      outputs.push(subset);
      nodes[id].subset = subset.length ? subset.join(",") : "∅";
      completed.push(id);
      push(3, `Save subset {${subset.join(", ")}}`, SAY.save({
        chosen: subset, count: normalized.length,
      }), id, "save");
    } else {
      const item = normalized[index];
      push(4, `Include ${item}`, SAY.include({ item }), id, "include");
      solve(index + 1, [...chosen, item], id, "left");
      push(6, `Remove ${item} and backtrack`, SAY.backtrack({
        item, chosen,
      }), id, "backtrack");
      push(7, `Exclude ${item}`, SAY.exclude({ item }), id, "exclude");
      solve(index + 1, chosen, id, "right");
    }

    push(9, `Return from index ${index}`, SAY.returned({ index }), id, "return");
    stack.pop();
    path.pop();
    if (index === 0) push(9, "All subsets generated", SAY.done({
      count: normalized.length, total: outputs.length,
    }), null, "done");
    return id;
  };

  const root = solve(0, [], null, null);
  return { nodes, root, items: normalized, outputs, steps, code: CODE };
}
