// Step generator for the Fibonacci tabulation visualizer (example of the GridTable kit).

export const CODE = {
  1: "dp[0] = 0; dp[1] = 1;",
  2: "for (int i = 2; i <= n; i++) {",
  3: "  dp[i] = dp[i - 1] + dp[i - 2];",
  4: "}",
  5: "return dp[n];",
};

const SAY = {
  start: ({ n }) => ({
    en: `We want Fibonacci of ${n}. Instead of recomputing smaller answers again and again, we store each one in a table, starting with the two base cases.`,
    hinglish: {
      text: `Humein ${n} ka Fibonacci chahiye. Chhote answers baar baar calculate karne ke bajaye, hum har answer ek table mein store karenge, do base cases se shuru karke.`,
      speech: `हमें ${n} का फिबोनाची चाहिए। छोटे आंसर्स बार बार कैलकुलेट करने के बजाय, हम हर आंसर एक टेबल में स्टोर करेंगे, दो बेस केसेज़ से शुरू करके।`,
    },
  }),
  base: () => ({
    en: `The base cases are known: position 0 holds 0 and position 1 holds 1.`,
    hinglish: {
      text: `Base cases pata hain: position 0 par 0 aur position 1 par 1.`,
      speech: `बेस केसेज़ पता हैं: पोज़िशन 0 पर 0 और पोज़िशन 1 पर 1।`,
    },
  }),
  fill: ({ i, a, b, sum }) => ({
    en: `Position ${i} is the sum of the two positions before it, which are already in the table: ${a} plus ${b} is ${sum}.`,
    hinglish: {
      text: `Position ${i} pichhli do positions ka sum hai, jo table mein pehle se hain: ${a} plus ${b} barabar ${sum}.`,
      speech: `पोज़िशन ${i} पिछली दो पोज़िशन्स का सम है, जो टेबल में पहले से हैं: ${a} प्लस ${b} बराबर ${sum}।`,
    },
  }),
  done: ({ n, value, calls }) => ({
    en: `Fibonacci of ${n} is ${value}. The table needed only ${n + 1} entries, while plain recursion would make ${calls} calls.`,
    hinglish: {
      text: `${n} ka Fibonacci ${value} hai. Table ko sirf ${n + 1} entries chahiye thi, jabki simple recursion ${calls} calls karta.`,
      speech: `${n} का फिबोनाची ${value} है। टेबल को सिर्फ ${n + 1} एंट्रीज़ चाहिए थीं, जबकि सिंपल रिकर्शन ${calls} कॉल्स करता।`,
    },
  }),
};

/** Number of calls a plain recursive fib(n) makes: calls(n) = 1 + calls(n-1) + calls(n-2). */
export function naiveCalls(n) {
  const c = [1, 1];
  for (let i = 2; i <= n; i++) c[i] = 1 + c[i - 1] + c[i - 2];
  return c[n];
}

/**
 * @returns steps: { dp (null = not filled yet), i, sources: [i-1, i-2] | [], line, message, narration, authored }
 */
export function fibonacciSteps(n) {
  const dp = Array(n + 1).fill(null);
  const steps = [];
  const push = (line, message, { en, ...authored }, extra = {}) =>
    steps.push({ dp: dp.slice(), i: null, sources: [], line, message, narration: en, authored, ...extra });

  push(1, `n = ${n}`, SAY.start({ n }));
  dp[0] = 0;
  dp[1] = 1;
  push(1, "dp[0] = 0, dp[1] = 1", SAY.base(), { i: 1 });

  for (let i = 2; i <= n; i++) {
    dp[i] = dp[i - 1] + dp[i - 2];
    push(3, `dp[${i}] = dp[${i - 1}] + dp[${i - 2}] = ${dp[i - 1]} + ${dp[i - 2]} = ${dp[i]}`, SAY.fill({ i, a: dp[i - 1], b: dp[i - 2], sum: dp[i] }), {
      i,
      sources: [i - 1, i - 2],
    });
  }

  push(5, `return dp[${n}] = ${dp[n]}`, SAY.done({ n, value: dp[n], calls: naiveCalls(n) }), { i: n });
  return steps;
}
