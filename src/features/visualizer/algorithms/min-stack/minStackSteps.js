/**
 * Pure step generator for the Min Stack visualizer.
 *
 * The Min Stack supports:
 *   push(x)   - add an element
 *   pop()     - remove the top element
 *   top()     - read the top element
 *   getMin()  - read the minimum element in O(1)
 *
 * Two stacks are maintained:
 *   stack    -> all values
 *   minStack -> minimum value seen up to each position
 *
 * Kept free of React so it can be unit-tested independently.
 */

/** Shown in the code panel. */
export const CODE = {
  1: "push(x): stack.push(x);",
  2: "if (minStack.empty() || x <= minStack.top())",
  3: "  minStack.push(x);",
  4: "pop(): x = stack.top(); stack.pop();",
  5: "if (x == minStack.top()) minStack.pop();",
  6: "top(): return stack.top();",
  7: "getMin(): return minStack.top();",
};

/**
 * Hand-written narration.
 *
 * English is the source narration.
 * Hinglish contains:
 *   text   -> Roman Hindi shown on screen
 *   speech -> Devanagari used for Hindi speech
 */
const SAY = {
  start: () => ({
    en: "We begin with an empty stack and an empty minimum stack.",
    hinglish: {
      text: "Hum empty stack aur empty minimum stack se shuru karte hain.",
      speech: "हम एम्प्टी स्टैक और एम्प्टी मिनिमम स्टैक से शुरू करते हैं।",
    },
  }),

  push: ({ value }) => ({
    en: `We push ${value} onto the stack.`,
    hinglish: {
      text: `Hum ${value} ko stack mein push karte hain.`,
      speech: `हम ${value} को स्टैक में पुश करते हैं।`,
    },
  }),

  newMinimum: ({ value }) => ({
    en: `${value} is the new minimum, so we also push it onto the minimum stack.`,
    hinglish: {
      text: `${value} naya minimum hai, isliye hum ise minimum stack mein bhi push karte hain.`,
      speech: `${value} नया मिनिमम है, इसलिए हम इसे मिनिमम स्टैक में भी पुश करते हैं।`,
    },
  }),

  minimumUnchanged: ({ value, minimum }) => ({
    en: `${value} is not smaller than the current minimum ${minimum}, so the minimum stack stays unchanged.`,
    hinglish: {
      text: `${value}, current minimum ${minimum} se chhota nahi hai, isliye minimum stack same rahega.`,
      speech: `${value}, करंट मिनिमम ${minimum} से छोटा नहीं है, इसलिए मिनिमम स्टैक सेम रहेगा।`,
    },
  }),

  pop: ({ value }) => ({
    en: `We remove ${value} from the top of the stack.`,
    hinglish: {
      text: `Hum stack ke top se ${value} ko remove karte hain.`,
      speech: `हम स्टैक के टॉप से ${value} को रिमूव करते हैं।`,
    },
  }),

  popMinimum: ({ value }) => ({
    en: `${value} was also the current minimum, so we remove it from the minimum stack.`,
    hinglish: {
      text: `${value} current minimum bhi tha, isliye hum ise minimum stack se bhi remove karte hain.`,
      speech: `${value} करंट मिनिमम भी था, इसलिए हम इसे मिनिमम स्टैक से भी रिमूव करते हैं।`,
    },
  }),

  popKeepMinimum: ({ value, minimum }) => ({
    en: `${value} was not the current minimum ${minimum}, so the minimum stack stays unchanged.`,
    hinglish: {
      text: `${value} current minimum ${minimum} nahi tha, isliye minimum stack same rahega.`,
      speech: `${value} करंट मिनिमम ${minimum} नहीं था, इसलिए मिनिमम स्टैक सेम रहेगा।`,
    },
  }),

  top: ({ value }) => ({
    en: `The top element is ${value}.`,
    hinglish: {
      text: `Stack ka top element ${value} hai.`,
      speech: `स्टैक का टॉप एलिमेंट ${value} है।`,
    },
  }),

  getMin: ({ value }) => ({
    en: `The minimum element is ${value}. We get it directly from the top of the minimum stack.`,
    hinglish: {
      text: `Minimum element ${value} hai. Hum ise directly minimum stack ke top se lete hain.`,
      speech: `मिनिमम एलिमेंट ${value} है। हम इसे डायरेक्टली मिनिमम स्टैक के टॉप से लेते हैं।`,
    },
  }),

  emptyPop: () => ({
    en: "The stack is empty, so there is nothing to pop.",
    hinglish: {
      text: "Stack empty hai, isliye pop karne ke liye kuch nahi hai.",
      speech: "स्टैक एम्प्टी है, इसलिए पॉप करने के लिए कुछ नहीं है।",
    },
  }),

  emptyTop: () => ({
    en: "The stack is empty, so there is no top element.",
    hinglish: {
      text: "Stack empty hai, isliye koi top element nahi hai.",
      speech: "स्टैक एम्प्टी है, इसलिए कोई टॉप एलिमेंट नहीं है।",
    },
  }),

  emptyMin: () => ({
    en: "The stack is empty, so there is no minimum element.",
    hinglish: {
      text: "Stack empty hai, isliye koi minimum element nahi hai.",
      speech: "स्टैक एम्प्टी है, इसलिए कोई मिनिमम एलिमेंट नहीं है।",
    },
  }),
};

/**
 * Create one immutable snapshot of the current stack state.
 */
function snapshot(stack, minStack, line, message, narration, extra = {}) {
  const topIndex = stack.length - 1;
  const minIndex = minStack.length - 1;

  return {
    stack: [...stack],
    minStack: [...minStack],
    topIndex,
    minIndex,
    top: stack.length ? stack[topIndex] : null,
    minimum: minStack.length ? minStack[minIndex] : null,
    line,
    message,
    narration: narration.en,
    authored: narration,
    ...extra,
  };
}

/**
 * Parse operation input.
 *
 * Accepted format:
 *   push(5), push(3), getMin(), pop(), top()
 *
 * Whitespace is ignored.
 */
export function parseOperationsInput(text) {
  const source = text.trim();

  if (!source) {
    throw new Error("Enter at least one operation.");
  }

  const rawOperations = source
    .split(/\s*(?:,|;)\s*/)
    .map((operation) => operation.trim())
    .filter(Boolean);

  if (!rawOperations.length) {
    throw new Error("Enter at least one operation.");
  }

  if (rawOperations.length > 15) {
    throw new Error("Use 15 operations or fewer.");
  }

  return rawOperations.map((operation) => {
    const pushMatch = operation.match(/^push\s*\(\s*(-?\d+(?:\.\d+)?)\s*\)$/i);

    if (pushMatch) {
      return {
        type: "push",
        value: Number(pushMatch[1]),
      };
    }

    if (/^pop\s*\(\s*\)$/i.test(operation)) {
      return { type: "pop" };
    }

    if (/^top\s*\(\s*\)$/i.test(operation)) {
      return { type: "top" };
    }

    if (/^getMin\s*\(\s*\)$/i.test(operation)) {
      return { type: "getMin" };
    }

    throw new Error(
      `Invalid operation "${operation}". Use push(5), pop(), top(), or getMin().`,
    );
  });
}

/**
 * Generate replayable Min Stack steps.
 *
 * @param {{type: string, value?: number}[]} operations
 */
export function minStackSteps(operations) {
  if (!Array.isArray(operations) || operations.length === 0) {
    throw new Error("Provide at least one operation.");
  }

  const stack = [];
  const minStack = [];
  const steps = [];

  const push = (line, message, narration, extra = {}) => {
    steps.push(snapshot(stack, minStack, line, message, narration, extra));
  };

  push(
    1,
    "Initialize stack and minStack",
    SAY.start(),
  );

  for (const operation of operations) {
    if (operation.type === "push") {
      const value = operation.value;

      stack.push(value);

      push(
        1,
        `push(${value}) -> stack.push(${value})`,
        SAY.push({ value }),
        { operation: "push", operationValue: value },
      );

      if (minStack.length === 0 || value <= minStack[minStack.length - 1]) {
        minStack.push(value);

        push(
          3,
          `minStack.push(${value})`,
          SAY.newMinimum({ value }),
          { operation: "push-min", operationValue: value },
        );
      } else {
        push(
          2,
          `${value} > current minimum ${minStack[minStack.length - 1]}`,
          SAY.minimumUnchanged({
            value,
            minimum: minStack[minStack.length - 1],
          }),
          { operation: "push-no-min", operationValue: value },
        );
      }

      continue;
    }

    if (operation.type === "pop") {
      if (stack.length === 0) {
        push(
          4,
          "pop() -> stack is empty",
          SAY.emptyPop(),
          { operation: "pop-empty" },
        );
        continue;
      }

      const value = stack[stack.length - 1];
      stack.pop();

      push(
        4,
        `pop() -> removed ${value}`,
        SAY.pop({ value }),
        { operation: "pop", operationValue: value },
      );

      if (minStack.length && value === minStack[minStack.length - 1]) {
        minStack.pop();

        push(
          5,
          `minStack.pop() -> removed ${value}`,
          SAY.popMinimum({ value }),
          { operation: "pop-min", operationValue: value },
        );
      } else {
        push(
          5,
          `minStack unchanged; current minimum is ${minStack[minStack.length - 1] ?? "none"}`,
          SAY.popKeepMinimum({
            value,
            minimum: minStack[minStack.length - 1],
          }),
          { operation: "pop-no-min", operationValue: value },
        );
      }

      continue;
    }

    if (operation.type === "top") {
      if (stack.length === 0) {
        push(
          6,
          "top() -> stack is empty",
          SAY.emptyTop(),
          { operation: "top-empty" },
        );
      } else {
        const value = stack[stack.length - 1];

        push(
          6,
          `top() -> ${value}`,
          SAY.top({ value }),
          {
            operation: "top",
            operationValue: value,
            highlightedTop: stack.length - 1,
          },
        );
      }

      continue;
    }

    if (operation.type === "getMin") {
      if (minStack.length === 0) {
        push(
          7,
          "getMin() -> stack is empty",
          SAY.emptyMin(),
          { operation: "get-min-empty" },
        );
      } else {
        const value = minStack[minStack.length - 1];

        push(
          7,
          `getMin() -> ${value}`,
          SAY.getMin({ value }),
          {
            operation: "get-min",
            operationValue: value,
            highlightedMin: minStack.length - 1,
          },
        );
      }
    }
  }

  return steps;
}