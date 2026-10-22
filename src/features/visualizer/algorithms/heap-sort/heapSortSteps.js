// Step generator for in-place Heap Sort in either output order. Pure: no React.

export const CODE = {
  1: "void heapSort(int a[], int n) {",
  2: "  for (int i = n / 2 - 1; i >= 0; i--)",
  3: "    siftDown(a, n, i);",
  4: "  for (int end = n - 1; end > 0; end--) {",
  5: "    swap(a[0], a[end]);",
  6: "    siftDown(a, end, 0);",
  7: "  }",
  8: "}",
  9: "void siftDown(int a[], int heapSize, int root) {",
  10: "  while (true) {",
  11: "    int largest = root;",
  12: "    int left = 2 * root + 1;",
  13: "    if (left < heapSize && a[left] > a[largest]) largest = left;",
  14: "    int right = 2 * root + 2;",
  15: "    if (right < heapSize && a[right] > a[largest]) largest = right;",
  16: "    if (largest == root) break;",
  17: "    swap(a[root], a[largest]);",
  18: "    root = largest;",
  19: "  }",
  20: "}",
  21: "// The array is sorted in ascending order.",
};

const ORDER = {
  ascending: {
    direction: "ascending",
    hindiDirection: "ascending",
    heapKind: "max-heap",
    hindiHeapKind: "max-heap",
    extreme: "largest",
    hindiExtreme: "bada",
    relation: "at least as large as",
    hindiRelation: "barabar ya bada",
    hindiRelationSpeech: "बराबर या बड़ा",
    comparison: "greater",
    comparisonSymbol: ">",
    hindiComparison: "bada",
    region: "suffix",
    hindiRegion: "suffix",
    prefers: (candidate, current) => candidate > current,
  },
  descending: {
    direction: "descending",
    hindiDirection: "descending",
    heapKind: "min-heap",
    hindiHeapKind: "min-heap",
    extreme: "smallest",
    hindiExtreme: "chhota",
    relation: "at most as large as",
    hindiRelation: "barabar ya chhota",
    hindiRelationSpeech: "बराबर या छोटा",
    comparison: "smaller",
    comparisonSymbol: "<",
    hindiComparison: "chhota",
    region: "suffix",
    hindiRegion: "suffix",
    prefers: (candidate, current) => candidate < current,
  },
};

export function heapSortCode(order = "ascending") {
  const terms = ORDER[order];
  if (!terms) throw new Error(`Unsupported Heap Sort order: ${order}`);
  if (order === "ascending") return CODE;
  return {
    ...CODE,
    11: "    int smallest = root;",
    13: "    if (left < heapSize && a[left] < a[smallest]) smallest = left;",
    15: "    if (right < heapSize && a[right] < a[smallest]) smallest = right;",
    16: "    if (smallest == root) break;",
    21: "// The array is sorted in descending order.",
  };
}

const SAY = {
  start: ({ n, direction, heapKind, extreme, hindiExtreme, hindiDirection, relation, hindiRelation, hindiRelationSpeech }) => ({
    en: `We will sort ${n} numbers in ${direction} order. A ${heapKind} is a complete binary tree where each parent is ${relation} both children. Heap Sort builds one, then repeatedly moves its root, the ${extreme} remaining value, to the end.`,
    hinglish: {
      text: `Hum ${n} numbers ko ${hindiDirection} order mein sort karenge. ${heapKind} ek complete binary tree hai jahan har parent apne dono children se ${hindiRelation} hota hai. Heap Sort ise banata hai, phir root ke sabse ${hindiExtreme} bache number ko baar-baar end mein bhejta hai.`,
      speech: `हम ${n} नंबर्स को ${direction} ऑर्डर में सॉर्ट करेंगे। ${heapKind} एक कम्प्लीट बाइनरी ट्री है, जहाँ हर पेरेंट अपने दोनों चिल्ड्रन से ${hindiRelationSpeech} होता है। हीप सॉर्ट इसे बनाता है, फिर रूट के सबसे ${hindiExtreme} बचे नंबर को बार-बार एंड में भेजता है।`,
    },
  }),
  build: ({ heapKind, hindiHeapKind, relation, hindiRelation, hindiRelationSpeech }) => ({
    en: `Build a ${heapKind} from the last parent back to the root. Every parent must be ${relation} its children.`,
    hinglish: {
      text: `Last parent se root tak ${hindiHeapKind} banao. Har parent apne children se ${hindiRelation} hona chahiye.`,
      speech: `लास्ट पेरेंट से रूट तक ${hindiHeapKind} बनाओ। हर पेरेंट अपने चिल्ड्रन से ${hindiRelationSpeech} होना चाहिए।`,
    },
  }),
  parent: ({ index, value, heapKind, hindiHeapKind }) => ({
    en: `Sift down the value ${value} at parent index ${index} until the ${heapKind} property is restored below it.`,
    hinglish: {
      text: `Parent index ${index} par value ${value} ko neeche sift karo, jab tak neeche ${hindiHeapKind} property sahi na ho.`,
      speech: `पेरेंट इंडेक्स ${index} पर वैल्यू ${value} को नीचे शिफ्ट करो, जब तक नीचे ${hindiHeapKind} प्रॉपर्टी सही न हो।`,
    },
  }),
  childCheck: ({ side, index, heapSize }) => ({
    en: `Check the ${side} child at index ${index}. It ${index < heapSize ? "is inside" : "is outside"} the active heap of size ${heapSize}.`,
    hinglish: {
      text: `${side} child index ${index} check karo. Yeh size ${heapSize} ke active heap ke ${index < heapSize ? "andar hai" : "bahar hai"}.`,
      speech: `${side} चाइल्ड इंडेक्स ${index} चेक करो। यह साइज़ ${heapSize} के एक्टिव हीप के ${index < heapSize ? "अंदर है" : "बाहर है"}।`,
    },
  }),
  compare: ({ side, child, childIndex, extremeValue, extremeIndex, extreme }) => ({
    en: `Compare ${side} child ${child} at index ${childIndex} with the current ${extreme} value ${extremeValue} at index ${extremeIndex}.`,
    hinglish: {
      text: `${side} child ${childIndex} par ${child} ko abhi wale ${extreme} ${extremeIndex} par ${extremeValue} se compare karo.`,
      speech: `${side} चाइल्ड ${childIndex} पर ${child} को अभी वाले ${extreme} ${extremeIndex} पर ${extremeValue} से कम्पेयर करो।`,
    },
  }),
  selected: ({ value, index, extreme, hindiComparison }) => ({
    en: `${value} at index ${index} is the ${extreme} value, so it becomes the value to keep at the top of this subtree.`,
    hinglish: {
      text: `Index ${index} par ${value} ${hindiComparison} hai, isliye yeh subtree ke top par rahega.`,
      speech: `इंडेक्स ${index} पर ${value} ${hindiComparison} है, इसलिए यह सबट्री के टॉप पर रहेगा।`,
    },
  }),
  leaf: ({ root, value, extreme, heapKind, hindiExtreme, hindiHeapKind }) => ({
    en: `The value ${value} at root index ${root} is already the ${extreme} of this node and its children. This subtree is a ${heapKind}.`,
    hinglish: {
      text: `Root index ${root} par ${value} apne node aur children mein sabse ${hindiExtreme} hai. Yeh subtree ${hindiHeapKind} hai.`,
      speech: `रूट इंडेक्स ${root} पर ${value} अपने नोड और चिल्ड्रन में सबसे ${hindiExtreme} है। यह सबट्री ${hindiHeapKind} है।`,
    },
  }),
  swap: ({ rootValue, childValue, root, child, comparison, extreme, hindiComparison, hindiExtreme }) => ({
    en: `The child value ${childValue} is ${comparison} than ${rootValue}. Swap indices ${root} and ${child} so the ${extreme} value rises.`,
    hinglish: {
      text: `Child value ${childValue}, ${rootValue} se ${hindiComparison} hai. ${hindiExtreme} value ko upar lane ke liye indices ${root} aur ${child} swap karo.`,
      speech: `चाइल्ड वैल्यू ${childValue}, ${rootValue} से ${hindiComparison} है। ${hindiExtreme} वैल्यू को ऊपर लाने के लिए इंडिसीज़ ${root} और ${child} स्वैप करो।`,
    },
  }),
  continue: ({ index, value }) => ({
    en: `Continue sifting from index ${index}, where the displaced value ${value} moved.`,
    hinglish: {
      text: `Index ${index} se shift jaari rakho, jahan displaced value ${value} gayi hai.`,
      speech: `इंडेक्स ${index} से शिफ्ट जारी रखो, जहाँ डिस्प्लेस्ड वैल्यू ${value} गई है।`,
    },
  }),
  built: ({ heapKind, extreme, hindiHeapKind, hindiExtreme }) => ({
    en: `The whole array is now a ${heapKind}. Its root is the ${extreme} value in the active heap.`,
    hinglish: {
      text: `Poora array ab ${hindiHeapKind} hai. Iska root active heap ka sabse ${hindiExtreme} value hai.`,
      speech: `पूरा ऐरे अब ${hindiHeapKind} है। इसका रूट एक्टिव हीप का सबसे ${hindiExtreme} वैल्यू है।`,
    },
  }),
  extract: ({ value, end, extreme, hindiExtreme }) => ({
    en: `The heap root ${value} is the ${extreme}. Move it to index ${end}, where it is now in its final sorted position.`,
    hinglish: {
      text: `Heap root ${value} ${hindiExtreme} hai. Ise index ${end} par bhejo, jahan yeh final sorted position mein hai.`,
      speech: `हीप रूट ${value} ${hindiExtreme} है। इसे इंडेक्स ${end} पर भेजो, जहाँ यह फाइनल सॉर्टेड पोज़िशन में है।`,
    },
  }),
  extracted: ({ value, size, heapKind, hindiHeapKind, region, hindiRegion }) => ({
    en: `${value} is fixed in the sorted ${region}. Reduce the active heap to ${size} values before restoring its ${heapKind} property.`,
    hinglish: {
      text: `${value} sorted ${hindiRegion} mein fix hai. ${hindiHeapKind} property sahi karne se pehle active heap ko ${size} values tak chhota karo.`,
      speech: `${value} सॉर्टेड ${hindiRegion} में फिक्स है। ${hindiHeapKind} प्रॉपर्टी सही करने से पहले एक्टिव हीप को ${size} वैल्यूज़ तक छोटा करो।`,
    },
  }),
  done: ({ direction, hindiDirection }) => ({
    en: `Heap Sort is complete. The array is ${direction}; the algorithm used constant auxiliary space and is not stable.`,
    hinglish: {
      text: `Heap Sort complete hai. Array ${hindiDirection} order mein hai; algorithm ne constant extra space use ki aur stable nahi hai.`,
      speech: `हीप सॉर्ट कम्प्लीट है। ऐरे ${direction} ऑर्डर में है; एल्गोरिदम ने कॉन्स्टेंट एक्स्ट्रा स्पेस यूज़ की और स्टेबल नहीं है।`,
    },
  }),
};

/**
 * @param {number[]} input
 * @returns {Array<object>} Snapshots with heap boundaries, active indices, counts, and narration.
 */
export function heapSortSteps(input, order = "ascending") {
  const terms = ORDER[order];
  if (!terms) throw new Error(`Unsupported Heap Sort order: ${order}`);
  const { direction, heapKind, extreme, hindiExtreme, comparison, comparisonSymbol, hindiComparison, region, hindiRegion, prefers } = terms;
  const array = input.slice();
  const n = array.length;
  const steps = [];
  let comparisons = 0;
  let swaps = 0;
  let heapSize = n;
  let sortedFrom = n;
  let phase = "build";

  const push = (line, message, narration, extra = {}) => {
    const { en, ...authored } = narration;
    steps.push({
      array: array.slice(),
      order,
      heapSize,
      sortedFrom,
      phase,
      rootIndex: null,
      leftIndex: null,
      rightIndex: null,
      largestIndex: null,
      compare: null,
      swapped: null,
      comparisons,
      swaps,
      line,
      message,
      narration: en,
      authored,
      ...extra,
    });
  };

  push(1, `n = ${n}`, SAY.start({ n, ...terms }), { event: "start" });
  push(2, `Build a ${heapKind} from the final parent back to index 0`, SAY.build(terms), { event: "build-start" });

  const siftDown = (initialRoot, eventName = "sift") => {
    let root = initialRoot;

    while (true) {
      let extremeIndex = root;
      const left = 2 * root + 1;
      const right = 2 * root + 2;

      push(11, `${extreme} = root = ${root}`, SAY.parent({ index: root, value: array[root], ...terms }), {
        event: eventName,
        rootIndex: root,
        largestIndex: extremeIndex,
        leftIndex: left,
        rightIndex: right,
      });
      push(12, `left = 2 * ${root} + 1 = ${left}`, SAY.childCheck({ side: "left", index: left, heapSize }), {
        event: "child-check",
        rootIndex: root,
        largestIndex: extremeIndex,
        leftIndex: left,
        rightIndex: right,
      });

      if (left < heapSize) {
        comparisons++;
        push(13, `a[${left}] = ${array[left]} ${comparisonSymbol} a[${extremeIndex}] = ${array[extremeIndex]}?`, SAY.compare({
          side: "left",
          child: array[left],
          childIndex: left,
          extremeValue: array[extremeIndex],
          extremeIndex,
          extreme,
        }), {
          event: "compare",
          rootIndex: root,
          largestIndex: extremeIndex,
          leftIndex: left,
          rightIndex: right,
          compare: [left, extremeIndex],
        });
        if (prefers(array[left], array[extremeIndex])) {
          const previousExtreme = extremeIndex;
          extremeIndex = left;
          push(13, `${extreme} = ${extremeIndex}`, SAY.selected({ value: array[extremeIndex], index: extremeIndex, extreme, hindiComparison }), {
            event: "extreme-selected",
            rootIndex: root,
            largestIndex: extremeIndex,
            leftIndex: left,
            rightIndex: right,
            compare: [left, previousExtreme],
          });
        }
      }

      push(14, `right = 2 * ${root} + 2 = ${right}`, SAY.childCheck({ side: "right", index: right, heapSize }), {
        event: "child-check",
        rootIndex: root,
        largestIndex: extremeIndex,
        leftIndex: left,
        rightIndex: right,
      });
      if (right < heapSize) {
        comparisons++;
        push(15, `a[${right}] = ${array[right]} ${comparisonSymbol} a[${extremeIndex}] = ${array[extremeIndex]}?`, SAY.compare({
          side: "right",
          child: array[right],
          childIndex: right,
          extremeValue: array[extremeIndex],
          extremeIndex,
          extreme,
        }), {
          event: "compare",
          rootIndex: root,
          largestIndex: extremeIndex,
          leftIndex: left,
          rightIndex: right,
          compare: [right, extremeIndex],
        });
        if (prefers(array[right], array[extremeIndex])) {
          const previousExtreme = extremeIndex;
          extremeIndex = right;
          push(15, `${extreme} = ${extremeIndex}`, SAY.selected({ value: array[extremeIndex], index: extremeIndex, extreme, hindiComparison }), {
            event: "extreme-selected",
            rootIndex: root,
            largestIndex: extremeIndex,
            leftIndex: left,
            rightIndex: right,
            compare: [right, previousExtreme],
          });
        }
      }

      if (extremeIndex === root) {
        push(16, `${extreme} == root == ${root}: stop`, SAY.leaf({ root, value: array[root], extreme, heapKind, hindiExtreme, hindiHeapKind: terms.hindiHeapKind }), {
          event: "sift-complete",
          rootIndex: root,
          largestIndex: extremeIndex,
          leftIndex: left,
          rightIndex: right,
        });
        return;
      }

      const rootValue = array[root];
      const childValue = array[extremeIndex];
      [array[root], array[extremeIndex]] = [array[extremeIndex], array[root]];
      swaps++;
      push(17, `swap(a[${root}], a[${extremeIndex}])`, SAY.swap({ rootValue, childValue, root, child: extremeIndex, comparison, extreme, hindiComparison, hindiExtreme }), {
        event: "swap",
        rootIndex: root,
        largestIndex: extremeIndex,
        leftIndex: left,
        rightIndex: right,
        swapped: [root, extremeIndex],
      });

      root = extremeIndex;
      push(18, `root = ${root}`, SAY.continue({ index: root, value: array[root] }), {
        event: "sift-continue",
        rootIndex: root,
        largestIndex: root,
      });
    }
  };

  for (let parent = Math.floor(n / 2) - 1; parent >= 0; parent--) {
    push(2, `i = ${parent}`, SAY.parent({ index: parent, value: array[parent], ...terms }), {
      event: "build-parent",
      rootIndex: parent,
      largestIndex: parent,
    });
    siftDown(parent, "build-sift");
  }

  push(3, "All parents have been sifted down", SAY.built({ heapKind, extreme, hindiHeapKind: terms.hindiHeapKind, hindiExtreme }), { event: "heap-built" });
  phase = "extract";

  for (let end = n - 1; end > 0; end--) {
    const extractedValue = array[0];
    const last = array[end];
    [array[0], array[end]] = [array[end], array[0]];
    swaps++;
    heapSize = end;
    sortedFrom = end;
    push(5, `swap(a[0] = ${extractedValue}, a[${end}] = ${last})`, SAY.extract({ value: extractedValue, end, extreme, hindiExtreme }), {
      event: "extract",
      rootIndex: 0,
      largestIndex: 0,
      swapped: [0, end],
    });
    push(4, `heapSize = ${end}`, SAY.extracted({ value: extractedValue, size: end, heapKind, hindiHeapKind: terms.hindiHeapKind, region, hindiRegion }), {
      event: "heap-shrink",
      rootIndex: 0,
      largestIndex: 0,
    });
    siftDown(0, "extract-sift");
  }

  heapSize = 0;
  sortedFrom = 0;
  push(21, `The array is sorted in ${direction} order`, SAY.done({ direction, hindiDirection: terms.hindiDirection }), { event: "done" });
  return steps;
}

/** Build the active complete binary heap as nodes for the shared TreeView kit. */
export function heapTreeForStep(step) {
  const nodes = {};
  for (let index = 0; index < step.heapSize; index++) {
    const left = 2 * index + 1;
    const right = left + 1;
    nodes[index] = {
      value: step.array[index],
      left: left < step.heapSize ? String(left) : null,
      right: right < step.heapSize ? String(right) : null,
    };
  }
  return { nodes, root: step.heapSize > 0 ? "0" : null };
}
