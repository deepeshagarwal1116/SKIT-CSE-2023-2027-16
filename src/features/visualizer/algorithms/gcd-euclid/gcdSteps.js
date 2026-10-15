export const CODE = {
  1: "a = abs(a); b = abs(b);",
  2: "while (b != 0) {",
  3: "  remainder = a % b;",
  4: "  a = b;",
  5: "  b = remainder;",
  6: "}",
  7: "return a;",
};

const SAY = {
  start: ({ a, b }) => ({
    en: `Find the GCD of ${a} and ${b} using repeated remainders.`,
    hinglish: {
      text: `${a} aur ${b} ka GCD repeated remainder se nikaalenge.`,
      speech: `${a} और ${b} का जीसीडी बार बार remainder निकालकर पता करेंगे।`,
    },
  }),

  normalize: ({ a, b }) => ({
    en: `Normalize the inputs. The current values are a = ${a} and b = ${b}.`,
    hinglish: {
      text: `Inputs ko normalize kiya. Ab a = ${a} aur b = ${b} hai.`,
      speech: `इनपुट्स को normalize किया। अब a बराबर ${a} और b बराबर ${b} हैं।`,
    },
  }),

  iterate: ({ a, b, remainder }) => ({
    en: `${a} divided by ${b} leaves remainder ${remainder}. Replace a with ${b} and b with ${remainder}.`,
    hinglish: {
      text: `${a} ko ${b} se divide karne par remainder ${remainder} hai. Ab a ko ${b} aur b ko ${remainder} karenge.`,
      speech: `${a} को ${b} से divide करने पर remainder ${remainder} आता है। अब a बराबर ${b} और b बराबर ${remainder} करेंगे।`,
    },
  }),

  done: ({ a }) => ({
    en: `The second value is zero. The GCD is ${a}.`,
    hinglish: {
      text: `Doosri value zero hai. GCD ${a} hai.`,
      speech: `दूसरी value zero है। जीसीडी ${a} है।`,
    },
  }),
};

export function gcdSteps(inputA, inputB) {
  if (
    !Number.isSafeInteger(inputA) ||
    !Number.isSafeInteger(inputB)
  ) {
    throw new TypeError("Both inputs must be safe integers.");
  }

  let a = Math.abs(inputA);
  let b = Math.abs(inputB);

  const steps = [];
  const columns = [];

  const addStep = (line, message, authored, extra = {}) => {
    steps.push({
      a,
      b,
      columns: columns.map((column) => ({ ...column })),
      line,
      message,
      narration: authored.en,
      authored,
      ...extra,
    });
  };

  addStep(
    1,
    `Start with a = ${inputA}, b = ${inputB}`,
    SAY.start({ a: inputA, b: inputB }),
  );

  if (a !== inputA || b !== inputB) {
    addStep(
      1,
      `Normalize inputs: a = ${a}, b = ${b}`,
      SAY.normalize({ a, b }),
    );
  }

  let iteration = 1;

  while (b !== 0) {
    const oldA = a;
    const oldB = b;
    const remainder = oldA % oldB;

    columns.push({
      iteration,
      a: oldA,
      b: oldB,
      remainder,
    });

    const authored = SAY.iterate({
      a: oldA,
      b: oldB,
      remainder,
    });

    steps.push({
      a: oldA,
      b: oldB,
      remainder,
      columns: columns.map((column) => ({ ...column })),
      line: 3,
      message: `${oldA} % ${oldB} = ${remainder}`,
      narration: authored.en,
      authored,
    });

    a = oldB;
    b = remainder;

    addStep(
      5,
      `Update values: a = ${a}, b = ${b}`,
      SAY.normalize({ a, b }),
    );

    iteration += 1;
  }

  addStep(
    7,
    `return ${a}`,
    SAY.done({ a }),
    { result: a },
  );

  return steps;
}