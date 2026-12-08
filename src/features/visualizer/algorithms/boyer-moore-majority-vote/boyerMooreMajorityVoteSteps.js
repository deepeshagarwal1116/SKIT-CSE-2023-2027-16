// Pure step generator for Boyer–Moore Majority Vote with candidate verification.

import { parseNumbers } from "../../kits/parse.js";

const MIN_VALUE = -999;
const MAX_VALUE = 999;
const MAX_ITEMS = 12;

export const CODE = {
  1: "int majorityElement(int[] a) {",
  2: "  int candidate = 0, votes = 0;",
  3: "  for (int i = 0; i < n; i++) {",
  4: "    if (votes == 0) {",
  5: "      candidate = a[i];",
  6: "      votes = 1;",
  7: "    } else if (a[i] == candidate) {",
  8: "      votes++;",
  9: "    } else {",
  10: "      votes--;",
  11: "    }",
  12: "  }",
  13: "  int occurrences = 0;",
  14: "  for (int i = 0; i < n; i++) {",
  15: "    if (a[i] == candidate) occurrences++;",
  16: "  }",
  17: "  if (occurrences > n / 2) return candidate;",
  18: "  return no majority;",
  19: "}",
};

const SAY = {
  start: ({ length }) => ({
    en: `Scan all ${length} values to select a candidate by canceling different values, then scan again to verify it occurs more than half the time.`,
    hinglish: {
      text: `${length} values ko scan karke different values cancel karein aur candidate chunein, phir dobara scan karke verify karein ki woh aadhe se zyada baar aata hai.`,
      speech: `${length} वैल्यूज़ को स्कैन करके अलग वैल्यूज़ कैंसल करें और कैंडिडेट चुनें, फिर दोबारा स्कैन करके वेरिफ़ाई करें कि वह आधे से ज़्यादा बार आता है।`,
    },
  }),
  voteLoop: ({ index, continues }) => ({
    en: continues
      ? `Index ${index} is within the array, so process its value in the candidate vote.`
      : `The scan reached the end of the array. Candidate selection is complete.`,
    hinglish: {
      text: continues
        ? `Index ${index} array ke andar hai, isliye is value ko candidate vote mein process karein.`
        : `Scan array ke end tak pahunch gaya. Candidate selection poori hui.`,
      speech: continues
        ? `इंडेक्स ${index} ऐरे के अंदर है, इसलिए इस वैल्यू को कैंडिडेट वोट में प्रोसेस करें।`
        : `स्कैन ऐरे के अंत तक पहुँच गया। कैंडिडेट सिलेक्शन पूरी हुई।`,
    },
  }),
  noVotes: () => ({
    en: "No votes remain for the previous candidate, so the current value can start a new candidate group.",
    hinglish: {
        text: "Pichhle candidate ke liye koi vote nahi bacha, isliye current value naya candidate group shuru kar sakti hai.",
        speech: "पिछले कैंडिडेट के लिए कोई वोट नहीं बचा, इसलिए करंट वैल्यू नया कैंडिडेट ग्रुप शुरू कर सकती है।",
    },
  }),
  select: ({ index, value }) => ({
    en: `The vote balance is zero, so start a new candidate group with value ${value} at index ${index}.`,
    hinglish: {
      text: `Vote balance zero hai, isliye index ${index} ki value ${value} se naya candidate group shuru karein.`,
      speech: `वोट बैलेंस ज़ीरो है, इसलिए इंडेक्स ${index} की वैल्यू ${value} से नया कैंडिडेट ग्रुप शुरू करें।`,
    },
  }),
  selectVote: ({ candidate, votes }) => ({
    en: `Set the candidate to ${candidate} and its vote balance to ${votes}.`,
    hinglish: {
      text: `Candidate ko ${candidate} aur uske vote balance ko ${votes} set karein.`,
      speech: `कैंडिडेट को ${candidate} और उसके वोट बैलेंस को ${votes} सेट करें।`,
    },
  }),
  compare: ({ index, value, candidate, matches }) => ({
    en: `Compare value ${value} at index ${index} with candidate ${candidate}. They ${matches ? "match" : "differ"}.`,
    hinglish: {
      text: `Index ${index} ki value ${value} ko candidate ${candidate} se compare karein. Dono ${matches ? "match karte hain" : "alag hain"}.`,
      speech: `इंडेक्स ${index} की वैल्यू ${value} को कैंडिडेट ${candidate} से कम्पेयर करें। दोनों ${matches ? "मैच करते हैं" : "अलग हैं"}।`,
    },
  }),
  support: ({ votes }) => ({
    en: `The value supports the candidate, so increase the vote balance to ${votes}.`,
    hinglish: {
      text: `Yeh value candidate ko support karti hai, isliye vote balance badhakar ${votes} karein.`,
      speech: `यह वैल्यू कैंडिडेट को सपोर्ट करती है, इसलिए वोट बैलेंस बढ़ाकर ${votes} करें।`,
    },
  }),
  cancel: ({ votes }) => ({
    en: `The different value cancels one candidate vote. The remaining balance is ${votes}.`,
    hinglish: {
      text: `Alag value candidate ka ek vote cancel karti hai. Bacha hua balance ${votes} hai.`,
      speech: `अलग वैल्यू कैंडिडेट का एक वोट कैंसल करती है। बचा हुआ बैलेंस ${votes} है।`,
    },
  }),
  voteDone: ({ candidate, votes }) => ({
    en: `The cancellation pass leaves ${candidate} as the candidate with balance ${votes}. This balance is not its exact frequency.`,
    hinglish: {
      text: `Cancellation pass ke baad ${candidate} candidate bachta hai aur balance ${votes} hai. Yeh balance uski exact frequency nahi hai.`,
      speech: `कैंसलेशन पास के बाद ${candidate} कैंडिडेट बचता है और बैलेंस ${votes} है। यह बैलेंस उसकी एग्ज़ैक्ट फ़्रीक्वेंसी नहीं है।`,
    },
  }),
  verifyStart: ({ candidate }) => ({
    en: `Count the original array values equal to candidate ${candidate}; only a count greater than half proves a majority.`,
    hinglish: {
      text: `Original array mein candidate ${candidate} ke barabar values ginein. Sirf aadhe se zyada count majority prove karta hai.`,
      speech: `ओरिजिनल ऐरे में कैंडिडेट ${candidate} के बराबर वैल्यूज़ गिनें। सिर्फ़ आधे से ज़्यादा काउंट मेजॉरिटी प्रूव करता है।`,
    },
  }),
  verifyLoop: ({ index, continues }) => ({
    en: continues
      ? `Verification is at index ${index}; check whether this value equals the candidate.`
      : `Verification reached the end. The candidate occurs ${continues ? "at least once" : "the counted number of times"}.`,
    hinglish: {
      text: continues
        ? `Verification index ${index} par hai; check karein ki yeh value candidate ke barabar hai.`
        : `Verification end tak pahunchi. Candidate jitni baar count hua, utni baar aaya.`,
      speech: continues
        ? `वेरिफ़िकेशन इंडेक्स ${index} पर है; चेक करें कि यह वैल्यू कैंडिडेट के बराबर है।`
        : `वेरिफ़िकेशन अंत तक पहुँची। कैंडिडेट जितनी बार काउंट हुआ, उतनी बार आया।`,
    },
  }),
  verifyValue: ({ index, value, occurrences, matches }) => ({
    en: matches
      ? `Value ${value} at index ${index} matches the candidate. Increase its verified frequency to ${occurrences}.`
      : `Value ${value} at index ${index} differs from the candidate. Keep the verified frequency at ${occurrences}.`,
    hinglish: {
      text: matches
        ? `Index ${index} ki value ${value} candidate se match karti hai. Verified frequency ${occurrences} karein.`
        : `Index ${index} ki value ${value} candidate se alag hai. Verified frequency ${occurrences} hi rakhein.`,
      speech: matches
        ? `इंडेक्स ${index} की वैल्यू ${value} कैंडिडेट से मैच करती है। वेरिफ़ाइड फ़्रीक्वेंसी ${occurrences} करें।`
        : `इंडेक्स ${index} की वैल्यू ${value} कैंडिडेट से अलग है। वेरिफ़ाइड फ़्रीक्वेंसी ${occurrences} ही रखें।`,
    },
  }),
  result: ({ candidate, occurrences, length, found }) => ({
    en: found
      ? `Candidate ${candidate} occurs ${occurrences} times, more than half of ${length}. It is the majority element.`
      : `Candidate ${candidate} occurs ${occurrences} times, not more than half of ${length}. No majority element exists.`,
    hinglish: {
      text: found
        ? `Candidate ${candidate}, ${length} mein ${occurrences} baar aata hai, jo aadhe se zyada hai. Yeh majority element hai.`
        : `Candidate ${candidate}, ${length} mein ${occurrences} baar aata hai, jo aadhe se zyada nahi. Majority element nahi hai.`,
      speech: found
        ? `कैंडिडेट ${candidate}, ${length} में ${occurrences} बार आता है, जो आधे से ज़्यादा है। यह मेजॉरिटी एलिमेंट है।`
        : `कैंडिडेट ${candidate}, ${length} में ${occurrences} बार आता है, जो आधे से ज़्यादा नहीं। मेजॉरिटी एलिमेंट नहीं है।`,
    },
  }),
};

/**
 * Trace candidate selection and verification for a strict majority element.
 * @param {number[]} input
 */
export function boyerMooreMajorityVoteSteps(input) {
  if (!Array.isArray(input) || input.length < 1) throw new Error("Enter at least one number.");
  if (input.length > MAX_ITEMS) throw new Error(`Use ${MAX_ITEMS} numbers or fewer.`);
  if (input.some((value) => !Number.isSafeInteger(value) || value < MIN_VALUE || value > MAX_VALUE)) {
    throw new Error(`Use whole numbers from ${MIN_VALUE} to ${MAX_VALUE} in the array.`);
  }

  const array = [...input];
  const steps = [];
  let phase = "vote";
  let index = 0;
  let candidate = null;
  let candidateIndex = null;
  let votes = 0;
  let occurrences = 0;
  let result = null;

  const push = (line, message, narration, extra = {}) => {
    const { en, ...authored } = narration;
    steps.push({
      array: [...array],
      phase,
      index,
      candidate,
      candidateIndex,
      votes,
      occurrences,
      result,
      event: "start",
      line,
      message,
      narration: en,
      authored,
      ...extra,
    });
  };

  push(2, "candidate = none, votes = 0", SAY.start({ length: array.length }));

  while (index < array.length) {
    push(3, `i = ${index} < ${array.length}`, SAY.voteLoop({ index, continues: true }), { event: "vote-loop" });
    const value = array[index];

    if (votes === 0) {
      push(4, "votes == 0", SAY.noVotes(), { event: "select" });
      candidate = value;
      candidateIndex = index;
      push(5, `candidate = a[${index}] = ${value}`, SAY.select({ index, value }), { event: "select-candidate" });
      votes = 1;
      push(6, `votes = ${votes}`, SAY.selectVote({ candidate, votes }), { event: "select-vote" });
    } else {
      const matches = value === candidate;
      push(7, `a[${index}] = ${value} ${matches ? "==" : "!="} candidate ${candidate}`,
        SAY.compare({ index, value, candidate, matches }), { event: "compare", matches });
      if (matches) {
        votes++;
        push(8, `votes = ${votes}`, SAY.support({ votes }), { event: "support" });
      } else {
        votes--;
        push(10, `votes = ${votes}`, SAY.cancel({ votes }), { event: "cancel" });
      }
    }

    index++;
  }

  push(3, `i = ${index} == ${array.length}`, SAY.voteLoop({ index, continues: false }), { event: "vote-done" });
  push(12, `candidate = ${candidate}, votes = ${votes}`, SAY.voteDone({ candidate, votes }), { event: "candidate-ready" });

  phase = "verify";
  index = 0;
  push(13, "occurrences = 0", SAY.verifyStart({ candidate }), { event: "verify-start" });

  while (index < array.length) {
    push(14, `i = ${index} < ${array.length}`, SAY.verifyLoop({ index, continues: true }), { event: "verify-loop" });
    const value = array[index];
    const matches = value === candidate;
    if (matches) occurrences++;
    push(15, `a[${index}] ${matches ? "==" : "!="} candidate; occurrences = ${occurrences}`,
      SAY.verifyValue({ index, value, candidate, occurrences, matches }), { event: "verify-value", matches });
    index++;
  }

  push(14, `i = ${index} == ${array.length}`, SAY.verifyLoop({ index, continues: false }), { event: "verify-done" });
  const found = occurrences > array.length / 2;
  result = found ? candidate : null;
  push(found ? 17 : 18, found ? `return ${candidate}` : "return no majority",
    SAY.result({ candidate, occurrences, length: array.length, found }), { event: "complete", found });
  return steps;
}

/** Parse a small integer array for the visualizer. */
export function parseBoyerMooreArray(text) {
  return parseNumbers(text, { min: MIN_VALUE, max: MAX_VALUE, maxCount: MAX_ITEMS });
}
