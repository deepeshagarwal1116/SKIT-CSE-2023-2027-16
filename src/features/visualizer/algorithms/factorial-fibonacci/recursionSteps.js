export const CODE = {
  factorial: {
    1: "int factorial(int n) {",
    2: "  if (n <= 1) return 1;",
    3: "  return n * factorial(n - 1);",
    4: "}",
  },
  fibonacci: {
    1: "int fibonacci(int n) {",
    2: "  if (n <= 1) return n;",
    3: "  return fibonacci(n - 1) + fibonacci(n - 2);",
    4: "}",
  },
};

const SAY = {
  enter: ({ name, n }) => ({
    en: `Call ${name}(${n}) and add it to the recursion tree.`,
    hinglish: {
      text: `${name}(${n}) ko call karo aur recursion tree mein jodo.`,
      speech: `${name}(${n}) को कॉल करो और रिकर्शन ट्री में जोड़ो।`,
    },
  }),
  check: ({ n }) => ({
    en: `Check whether ${n} is a base case. If it is, return without making another call.`,
    hinglish: {
      text: `Check karo ki ${n} base case hai ya nahi. Agar hai, toh nayi call ke bina return karo.`,
      speech: `चेक करो कि ${n} बेस केस है या नहीं। अगर है, तो नई कॉल के बिना रिटर्न करो।`,
    },
  }),
  base: ({ name, n, value }) => ({
    en: `${name}(${n}) is a base case, so it returns ${value}.`,
    hinglish: {
      text: `${name}(${n}) base case hai, isliye ${value} return karta hai.`,
      speech: `${name}(${n}) बेस केस है, इसलिए ${value} रिटर्न करता है।`,
    },
  }),
  call: ({ name, n, child }) => ({
    en: `To solve ${name}(${n}), make a recursive call to ${name}(${child}).`,
    hinglish: {
      text: `${name}(${n}) solve karne ke liye ${name}(${child}) ki recursive call karo.`,
      speech: `${name}(${n}) सॉल्व करने के लिए ${name}(${child}) की रिकर्सिव कॉल करो।`,
    },
  }),
  resume: ({ name, n, child, value, side }) => ({
    en: `${name}(${child}) returned ${value}${side ? `; now make the ${side} recursive call` : ""} for ${name}(${n}).`,
    hinglish: {
      text: `${name}(${child}) ne ${value} return kiya${side ? `; ab ${name}(${n}) ke liye ${side} recursive call karo` : ""}.`,
      speech: `${name}(${child}) ने ${value} रिटर्न किया${side ? `; अब ${name}(${n}) के लिए ${side === "second" ? "दूसरी" : "पहली"} रिकर्सिव कॉल करो` : ""}।`,
    },
  }),
  combine: ({ name, n, values, result }) => ({
    en: `${name}(${n}) combines the returned values ${values.join(" and ")} to get ${result}.`,
    hinglish: {
      text: `${name}(${n}) returned values ${values.join(" aur ")} ko mila kar ${result} deta hai.`,
      speech: `${name}(${n}) रिटर्न हुए वैल्यूज़ ${values.join(" और ")} को मिलाकर ${result} देता है।`,
    },
  }),
  return: ({ name, n, result }) => ({
    en: `Return ${result} from ${name}(${n}) to the call that requested it.`,
    hinglish: {
      text: `${name}(${n}) se ${result} return karke us call ko do jisne ise manga tha.`,
      speech: `${name}(${n}) से ${result} रिटर्न करके उस कॉल को दो जिसने इसे माँगा था।`,
    },
  }),
  done: ({ name, n, result, calls }) => ({
    en: `The recursion is complete. ${name}(${n}) returns ${result} after ${calls} calls.`,
    hinglish: {
      text: `Recursion poora hua. ${name}(${n}) ${calls} calls ke baad ${result} return karta hai.`,
      speech: `रिकर्शन पूरा हुआ। ${name}(${n}) ${calls} कॉल्स के बाद ${result} रिटर्न करता है।`,
    },
  }),
};

/** Build a call tree and a narrated snapshot for each recursive call and return. */
export function recursionSteps(mode, n) {
  const isFactorial = mode === "factorial";
  const name = isFactorial ? "factorial" : "fibonacci";
  const code = CODE[mode];
  const nodes = {};
  const path = [];
  const results = {};
  const steps = [];
  let nextId = 0;

  const push = (line, message, { en, ...authored }, current, event) => {
    steps.push({
      nodes: Object.fromEntries(Object.entries(nodes).map(([id, node]) => [id, { ...node }])),
      path: path.slice(),
      results: { ...results },
      current,
      event,
      line,
      message,
      narration: en,
      authored,
    });
  };

  const solve = (value, parent, side) => {
    const id = nextId++;
    nodes[id] = { value: `${isFactorial ? "F" : "fib"}(${value})`, left: null, right: null };
    if (parent !== null) nodes[parent][side] = id;
    path.push(id);
    push(1, `${name}(${value})`, SAY.enter({ name, n: value }), id, "enter");
    push(2, `check ${value} <= 1`, SAY.check({ n: value }), id, "check");

    if (value <= 1) {
      const result = isFactorial ? 1 : value;
      results[id] = result;
      push(2, `return ${result}`, SAY.base({ name, n: value, value: result }), id, "return");
    } else {
      const childValues = isFactorial ? [value - 1] : [value - 1, value - 2];
      const returned = [];
      for (let i = 0; i < childValues.length; i++) {
        const childValue = childValues[i];
        const childSide = i === 0 ? "left" : "right";
        push(3, `${name}(${childValue})`, SAY.call({ name, n: value, child: childValue }), id, "call");
        returned.push(solve(childValue, id, childSide));
        if (i + 1 < childValues.length) {
          push(3, `${name}(${childValue}) returned ${returned[i]}`, SAY.resume({
            name, n: value, child: childValue, value: returned[i], side: "second",
          }), id, "resume");
        }
      }
      const result = isFactorial ? value * returned[0] : returned[0] + returned[1];
      results[id] = result;
      push(3, `combine ${returned.join(" + ")} = ${result}`, SAY.combine({ name, n: value, values: returned, result }), id, "combine");
      push(3, `return ${result}`, SAY.return({ name, n: value, result }), id, "return");
    }

    path.pop();
    return results[id];
  };

  const result = solve(n, null, null);
  push(3, `result = ${result}`, SAY.done({ name, n, result, calls: nextId }), null, "done");
  return { nodes, root: 0, result, calls: nextId, steps, code };
}
