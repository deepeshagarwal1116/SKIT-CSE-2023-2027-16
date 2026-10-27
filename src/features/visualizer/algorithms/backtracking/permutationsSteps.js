export const CODE = {
  1: "function permute(index, items) {",
  2: "  if (index === items.length) {",
  3: "    output.push(items);",
  4: "  for (let i = index; i < items.length; i++) {",
  5: "    swap(items[index], items[i]);",
  6: "    swap(items[index], items[i]); // undo choice",
  7: "  }",
  8: "}",
};

const SAY = {
  enter: ({ index, items }) => ({
    en: `Enter permute at position ${index + 1} with ${items.join(", ")}.`,
    hinglish: {
      text: `Position ${index + 1} par permute call hua. Items hain ${items.join(", ")}.`,
      speech: `पोज़िशन ${index + 1} पर परम्यूट कॉल हुआ। आइटम्स हैं ${items.join(", ")}।`,
    },
  }),
  check: ({ index, count }) => ({
    en: `Check whether position ${index + 1} is past the last item. ${index === count ? "Every position is fixed." : "Choose an item for this position."}`,
    hinglish: {
      text: `Check karo ki position ${index + 1} aakhri item ke baad hai ya nahi. ${index === count ? "Saari positions fix ho gayi hain." : "Is position ke liye ek item chuno."}`,
      speech: `चेक करो कि पोज़िशन ${index + 1} आख़िरी आइटम के बाद है या नहीं। ${index === count ? "सारी पोज़िशन्स फिक्स हो गई हैं।" : "इस पोज़िशन के लिए एक आइटम चुनो।"}`,
    },
  }),
  output: ({ items }) => ({
    en: `All positions are fixed. Add the permutation ${items.join(", ")} to the output.`,
    hinglish: {
      text: `Saari positions fix hain. Permutation ${items.join(", ")} ko output mein jodo.`,
      speech: `सारी पोज़िशन्स फिक्स हैं। परम्यूटेशन ${items.join(", ")} को आउटपुट में जोड़ो।`,
    },
  }),
  choose: ({ item, position }) => ({
    en: `Choose ${item} for position ${position + 1}. Swap it into place, then explore that branch.`,
    hinglish: {
      text: `Position ${position + 1} ke liye ${item} chuno. Ise jagah par swap karke branch explore karo.`,
      speech: `पोज़िशन ${position + 1} के लिए ${item} चुनो। इसे जगह पर स्वैप करके ब्रांच एक्सप्लोर करो।`,
    },
  }),
  swap: ({ items, item, position }) => ({
    en: `Swap ${item} into position ${position + 1}. The fixed prefix is now ${items.slice(0, position + 1).join(", ")}.`,
    hinglish: {
      text: `${item} ko position ${position + 1} par swap karo. Fixed prefix ab ${items.slice(0, position + 1).join(", ")} hai.`,
      speech: `${item} को पोज़िशन ${position + 1} पर स्वैप करो। फिक्स्ड प्रीफिक्स अब ${items.slice(0, position + 1).join(", ")} है।`,
    },
  }),
  undo: ({ items, item, position }) => ({
    en: `Undo the choice of ${item} at position ${position + 1}. Restore ${items.join(", ")} before trying the next candidate.`,
    hinglish: {
      text: `Position ${position + 1} par ${item} ki choice undo karo. Agla candidate try karne se pehle ${items.join(", ")} restore karo.`,
      speech: `पोज़िशन ${position + 1} पर ${item} की चॉइस अनडू करो। अगला कैंडिडेट ट्राय करने से पहले ${items.join(", ")} रीस्टोर करो।`,
    },
  }),
  returned: ({ position }) => ({
    en: `All candidates for position ${position + 1} are explored. Return to the previous position.`,
    hinglish: {
      text: `Position ${position + 1} ke saare candidates explore ho gaye. Pichhli position par return karo.`,
      speech: `पोज़िशन ${position + 1} के सारे कैंडिडेट्स एक्सप्लोर हो गए। पिछली पोज़िशन पर रिटर्न करो।`,
    },
  }),
  done: ({ count, total }) => ({
    en: `Backtracking is complete. ${count} distinct items produce ${total} permutations.`,
    hinglish: {
      text: `Backtracking poora hua. ${count} distinct items se ${total} permutations bane.`,
      speech: `बैकट्रैकिंग पूरी हुई। ${count} अलग आइटम्स से ${total} परम्यूटेशन्स बने।`,
    },
  }),
};

/** Generate the swap-based recursion trace for all permutations of distinct items. */
export function permutationsSteps(items) {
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

  const working = normalized.slice();
  const stack = [];
  const outputs = [];
  const steps = [];

  const push = (line, message, authored, currentIndex, event, candidateIndex = null) => {
    const snapshot = working.slice();
    steps.push({
      items: snapshot,
      path: stack.map((frame) => frame.index),
      stack: stack.map((frame) => ({ ...frame })),
      choices: currentIndex < normalized.length
        ? working.slice(currentIndex).map((value, offset) => ({
            value,
            index: currentIndex + offset,
            state: currentIndex + offset === candidateIndex ? "active" : "default",
          }))
        : [],
      outputs: outputs.map((permutation) => permutation.slice()),
      currentIndex,
      candidateIndex,
      event,
      line,
      message,
      narration: authored.en,
      authored: { hinglish: authored.hinglish },
    });
  };

  const solve = (index) => {
    const frame = { index, candidateIndex: null };
    stack.push(frame);
    push(1, `permute(${index}, [${working.join(", ")}])`, SAY.enter({
      index, items: working,
    }), index, "enter");
    push(2, `check ${index} === ${working.length}`, SAY.check({
      index, count: working.length,
    }), index, "check");

    if (index === working.length) {
      outputs.push(working.slice());
      push(3, `output.push([${working.join(", ")}])`, SAY.output({
        items: working,
      }), index, "output");
    } else {
      for (let i = index; i < working.length; i++) {
        frame.candidateIndex = i;
        const item = working[i];
        push(4, `choose ${item} for position ${index}`, SAY.choose({
          item, position: index,
        }), index, "choose", i);
        [working[index], working[i]] = [working[i], working[index]];
        push(5, `swap items[${index}] and items[${i}]`, SAY.swap({
          items: working, item, position: index,
        }), index, "swap", i);
        solve(index + 1);
        [working[index], working[i]] = [working[i], working[index]];
        push(6, `undo swap at positions ${index} and ${i}`, SAY.undo({
          items: working, item, position: index,
        }), index, "undo", i);
      }
    }

    push(7, `return from position ${index}`, SAY.returned({
      position: index,
    }), index, "return");
    stack.pop();
    if (index === 0) {
      push(8, `generated ${outputs.length} permutations`, SAY.done({
        count: normalized.length, total: outputs.length,
      }), null, "done");
    }
  };

  solve(0);
  return { items: normalized, outputs, steps, code: CODE };
}
