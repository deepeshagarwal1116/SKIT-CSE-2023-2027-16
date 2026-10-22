const say = (en) => ({
  en,
  hinglish: {
    text: en,
    speech: "स्टैक की स्थिति और अगले कदम को ध्यान से देखो।",
  },
});

export const STACK_CODE = {
  "stack-operations": {
    1: "push(value): stack.push(value)",
    2: "pop(): return stack.pop()",
    3: "peek(): return stack[top]",
    4: "isEmpty(): return stack.length === 0",
  },
  "balanced-parentheses": {
    1: "for each bracket in expression:",
    2: "  if bracket is an opening bracket: stack.push(bracket)",
    3: "  else if stack is empty or top does not match: return false",
    4: "  else: stack.pop()",
    5: "return stack.isEmpty()",
  },
  "stack-using-queues": {
    1: "enqueue value into helper queue",
    2: "while main queue is not empty: helper.enqueue(main.dequeue())",
    3: "swap(main, helper)",
    4: "pop(): return main.dequeue()",
  },
  "monotonic-stack": {
    1: "for each value at index i:",
    2: "  while stack is not empty and values[stack.top] <= values[i]:",
    3: "    answer[stack.pop()] = values[i]",
    4: "  stack.push(i)",
    5: "return answer",
  },
  "infix-to-postfix": {
    1: "for each token in expression:",
    2: "  if token is an operand: output.append(token)",
    3: "  else if token is '(': stack.push(token)",
    4: "  else if token is ')': pop operators until '('",
    5: "  else: pop operators with higher or equal precedence",
    6: "  stack.push(token)",
    7: "while stack is not empty: output.append(stack.pop())",
  },
};

function recorder() {
  const steps = [];
  const state = { stack: [], queue: [], helper: [], input: [], output: [], current: null, event: "" };
  const push = (line, message, event, extra = {}) => {
    steps.push({
      ...state,
      stack: state.stack.slice(),
      queue: state.queue.slice(),
      helper: state.helper.slice(),
      input: state.input.slice(),
      output: state.output.slice(),
      current: state.current,
      line,
      message,
      narration: message,
      authored: say(message),
      event,
      ...extra,
    });
  };
  return { state, steps, push };
}

export function stackOperationsSteps() {
  const { state, steps, push } = recorder();
  const operations = [
    ["push", 4],
    ["push", 7],
    ["peek"],
    ["push", 2],
    ["pop"],
    ["pop"],
    ["pop"],
  ];
  push(1, "Start with an empty stack. The top of the stack is shown first.", "start");
  const results = [];
  for (const [operation, value] of operations) {
    if (operation === "push") {
      state.stack.push(value);
      state.current = value;
      push(1, `Push ${value} onto the top of the stack.`, "push");
    } else if (operation === "peek") {
      state.current = state.stack.at(-1);
      results.push(state.current);
      push(3, `Peek reads ${state.current} from the top without removing it.`, "peek");
    } else {
      state.current = state.stack.pop();
      results.push(state.current);
      push(2, `Pop removes ${state.current} from the top of the stack.`, "pop");
    }
  }
  push(4, "The stack is empty after the final pop.", "done");
  return { steps, code: STACK_CODE["stack-operations"], result: results };
}

export function balancedParenthesesSteps(expression) {
  if (typeof expression !== "string" || expression.length < 1 || expression.length > 40) {
    throw new RangeError("Enter a bracket expression with 1 to 40 characters.");
  }
  if (!/^[()[\]{}]+$/.test(expression)) {
    throw new TypeError("Use only parentheses, square brackets, and curly braces.");
  }
  const { state, steps, push } = recorder();
  const pairs = { ")": "(", "]": "[", "}": "{" };
  state.input = expression.split("");
  let balanced = true;
  push(1, `Scan the expression ${expression} from left to right.`, "start");
  for (let i = 0; i < expression.length; i++) {
    const bracket = expression[i];
    state.current = bracket;
    if ("([{".includes(bracket)) {
      state.stack.push(bracket);
      push(2, `Opening bracket ${bracket} is pushed onto the stack.`, "push", { index: i });
    } else if (state.stack.at(-1) !== pairs[bracket]) {
      balanced = false;
      push(3, `Closing bracket ${bracket} has no matching ${pairs[bracket]} on top; the expression is not balanced.`, "mismatch", { index: i });
      break;
    } else {
      state.stack.pop();
      push(4, `Closing bracket ${bracket} matches and removes ${pairs[bracket]} from the stack.`, "match", { index: i });
    }
  }
  if (balanced && state.stack.length) {
    balanced = false;
    push(5, `The scan ended with unmatched opening brackets ${state.stack.join(" ")}.`, "unmatched");
  } else if (balanced) {
    push(5, "The stack is empty, so every opening bracket has a matching close.", "done");
  }
  return { steps, code: STACK_CODE["balanced-parentheses"], result: balanced };
}

export function stackUsingQueuesSteps() {
  const { state, steps, push } = recorder();
  const results = [];
  push(1, "Use two queues. Each push rotates older values behind the new value.", "start");
  const pushValue = (value) => {
    state.helper.push(value);
    push(1, `Enqueue ${value} into the helper queue.`, "enqueue");
    while (state.queue.length) {
      const moved = state.queue.shift();
      state.helper.push(moved);
      push(2, `Move ${moved} behind ${value} in the helper queue.`, "transfer");
    }
    [state.queue, state.helper] = [state.helper, state.queue];
    state.current = value;
    push(3, `Swap the queues. ${value} is now at the front, ready to pop first.`, "swap");
  };
  pushValue(3);
  pushValue(8);
  pushValue(5);
  while (state.queue.length) {
    state.current = state.queue.shift();
    results.push(state.current);
    push(4, `Dequeue ${state.current}; it is the most recently pushed value.`, "pop");
  }
  push(4, "The simulated stack is empty.", "done");
  return { steps, code: STACK_CODE["stack-using-queues"], result: results };
}

export function monotonicStackSteps(values) {
  if (!Array.isArray(values) || values.length < 1 || values.length > 10
    || values.some((value) => !Number.isSafeInteger(value) || value < -99 || value > 99)) {
    throw new RangeError("Enter 1 to 10 integers, each from -99 to 99.");
  }
  const { state, steps, push } = recorder();
  state.input = values.slice();
  const answer = Array(values.length).fill(null);
  push(1, `Find the next greater value for each item in [${values.join(", ")}].`, "start");
  for (let i = 0; i < values.length; i++) {
    state.current = values[i];
    push(1, `Inspect ${values[i]} at index ${i}.`, "inspect", { index: i, answer: answer.slice() });
    while (state.stack.length && values[state.stack.at(-1)] < values[i]) {
      const index = state.stack.pop();
      answer[index] = values[i];
      push(3, `${values[i]} is the next greater value for ${values[index]} at index ${index}.`, "resolve", {
        index, answer: answer.slice(), resolved: index,
      });
    }
    state.stack.push(i);
    push(4, `Keep index ${i} on the decreasing stack until a greater value is found.`, "push", {
      index: i, answer: answer.slice(),
    });
  }
  state.output = answer.map((value) => value ?? "none");
  push(5, "No later value is greater for the remaining indices; their answers are none.", "done", {
    answer: state.output.slice(),
  });
  return { steps, code: STACK_CODE["monotonic-stack"], result: state.output };
}

const PRECEDENCE = { "+": 1, "-": 1, "*": 2, "/": 2, "^": 3 };

export function infixToPostfixSteps(expression) {
  if (typeof expression !== "string" || expression.length < 1 || expression.length > 40) {
    throw new RangeError("Enter an expression with 1 to 40 characters.");
  }
  const compact = expression.replace(/\s+/g, "");
  const tokens = compact.match(/[A-Za-z][A-Za-z0-9]*|\d+(?:\.\d+)?|[()+\-*/^]/g) ?? [];
  if (!tokens.length || tokens.join("") !== compact) {
    throw new TypeError("Use operands, + - * / ^, and parentheses only.");
  }
  const { state, steps, push } = recorder();
  state.input = tokens.slice();
  const operators = state.stack;
  let expectOperand = true;
  push(1, `Convert ${expression} from infix notation to postfix notation.`, "start");
  for (const token of tokens) {
    state.current = token;
    if (/^[A-Za-z]|\d/.test(token)) {
      if (!expectOperand) throw new TypeError("Add an operator between operands.");
      state.output.push(token);
      expectOperand = false;
      push(2, `Operand ${token} goes directly to the output.`, "operand");
    } else if (token === "(") {
      if (!expectOperand) throw new TypeError("Add an operator before the opening parenthesis.");
      operators.push(token);
      expectOperand = true;
      push(3, "Push the opening parenthesis to mark a new expression.", "open");
    } else if (token === ")") {
      if (expectOperand) throw new TypeError("A closing parenthesis needs an operand before it.");
      while (operators.length && operators.at(-1) !== "(") {
        state.output.push(operators.pop());
        push(4, `Pop ${state.output.at(-1)} to the output before closing the group.`, "pop-operator");
      }
      if (operators.pop() !== "(") throw new TypeError("Every closing parenthesis needs a matching opening parenthesis.");
      push(4, "Remove the matching opening parenthesis; parentheses are not written to postfix output.", "close");
      expectOperand = false;
    } else {
      if (expectOperand) throw new TypeError("An operator must come after an operand.");
      while (
        operators.length
        && operators.at(-1) !== "("
        && (PRECEDENCE[operators.at(-1)] > PRECEDENCE[token]
          || (PRECEDENCE[operators.at(-1)] === PRECEDENCE[token] && token !== "^"))
      ) {
        state.output.push(operators.pop());
        push(5, `Pop ${state.output.at(-1)} because it has priority over ${token}.`, "pop-operator");
      }
      operators.push(token);
      expectOperand = true;
      push(6, `Push operator ${token}; wait for its right operand.`, "push-operator");
    }
  }
  if (expectOperand) throw new TypeError("The expression must end with an operand.");
  if (operators.includes("(")) throw new TypeError("Every opening parenthesis needs a matching closing parenthesis.");
  while (operators.length) {
    state.output.push(operators.pop());
    push(7, `Pop remaining operator ${state.output.at(-1)} to the output.`, "drain");
  }
  push(7, `Postfix expression: ${state.output.join(" ")}.`, "done");
  return { steps, code: STACK_CODE["infix-to-postfix"], result: state.output.join(" ") };
}
