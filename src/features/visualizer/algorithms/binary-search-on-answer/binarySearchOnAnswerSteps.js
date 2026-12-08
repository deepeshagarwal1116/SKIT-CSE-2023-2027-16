// Pure step generator for Binary Search on Answer. It uses Koko Eating Bananas:
// search the smallest positive speed that makes every pile feasible within hours.

export const CODE = {
  1: "int lo = 1, hi = max(piles);",
  2: "while (lo < hi) {",
  3: "  int mid = lo + (hi - lo) / 2;",
  4: "  if (canFinish(piles, mid, hours)) hi = mid;",
  5: "  else lo = mid + 1;",
  6: "}",
  7: "return lo;",
};

export function requiredHours(piles, speed) {
  return piles.reduce((total, pile) => total + Math.ceil(pile / speed), 0);
}

const SAY = {
  start: ({ hi, hours }) => ({
    en: `We search for the smallest eating speed. The answer range starts at 1 and ends at ${hi}; ${hours} hours are available.`,
    hinglish: {
      text: `Hum sabse chhota eating speed search kar rahe hain. Answer range 1 se ${hi} tak hai; ${hours} hours available hain.`,
      speech: `हम सबसे छोटा ईटिंग स्पीड सर्च कर रहे हैं। आंसर रेंज 1 से ${hi} तक है; ${hours} घंटे उपलब्ध हैं।`,
    },
  }),
  keepSearching: ({ lo, hi }) => ({
    en: `The answer range is from ${lo} to ${hi}, so at least one candidate remains.`,
    hinglish: {
      text: `Answer range ${lo} se ${hi} tak hai, isliye kam se kam ek candidate baaki hai.`,
      speech: `आंसर रेंज ${lo} से ${hi} तक है, इसलिए कम से कम एक कैंडिडेट बाकी है।`,
    },
  }),
  middle: ({ mid, required }) => ({
    en: `We try a speed of ${mid}. It would require ${required} hours in total.`,
    hinglish: {
      text: `Hum speed ${mid} try karte hain. Isse total ${required} hours lagenge.`,
      speech: `हम स्पीड ${mid} ट्राई करते हैं। इससे टोटल ${required} घंटे लगेंगे।`,
    },
  }),
  feasible: ({ mid, required, hours, next }) => ({
    en: `${required} hours is at most ${hours}, so speed ${mid} works. We search for a smaller feasible speed: high becomes ${next}.`,
    hinglish: {
      text: `${required} hours, ${hours} hours se kam ya barabar hai, isliye speed ${mid} chalega. Chhota feasible speed search karenge: high ${next} ho jayega.`,
      speech: `${required} घंटे, ${hours} घंटे से कम या बराबर हैं, इसलिए स्पीड ${mid} चलेगा। छोटा फीज़िबल स्पीड सर्च करेंगे: हाई ${next} हो जाएगा।`,
    },
  }),
  infeasible: ({ mid, required, hours, next }) => ({
    en: `${required} hours exceeds ${hours}, so speed ${mid} is too slow. We eliminate it and move low to ${next}.`,
    hinglish: {
      text: `${required} hours, ${hours} hours se zyada hain, isliye speed ${mid} bahut slow hai. Hum ise hata kar low ko ${next} par le jaate hain.`,
      speech: `${required} घंटे, ${hours} घंटे से ज़्यादा हैं, इसलिए स्पीड ${mid} बहुत स्लो है। हम इसे हटा कर लो को ${next} पर ले जाते हैं।`,
    },
  }),
  answer: ({ answer }) => ({
    en: `Low and high meet at ${answer}, so ${answer} is the minimum eating speed.`,
    hinglish: {
      text: `Low aur high ${answer} par milte hain, isliye ${answer} minimum eating speed hai.`,
      speech: `लो और हाई ${answer} पर मिलते हैं, इसलिए ${answer} मिनिमम ईटिंग स्पीड है।`,
    },
  }),
};

export function binarySearchOnAnswerSteps(piles, hours) {
  const steps = [];
  let lo = 1;
  let hi = Math.max(...piles);

  const push = (line, message, { en, ...authored }, extra = {}) =>
    steps.push({ lo, hi, mid: null, answer: null, requiredHours: null, line, message, narration: en, authored, ...extra });

  push(1, `lo = 1, hi = ${hi}`, SAY.start({ hi, hours }));

  while (lo < hi) {
    push(2, `lo (${lo}) < hi (${hi})`, SAY.keepSearching({ lo, hi }));
    const mid = lo + Math.floor((hi - lo) / 2);
    const required = requiredHours(piles, mid);
    push(3, `mid = ${mid}; required hours = ${required}`, SAY.middle({ mid, required }), {
      mid,
      requiredHours: required,
    });

    if (required <= hours) {
      push(4, `${required} <= ${hours}  =>  hi = ${mid}`, SAY.feasible({ mid, required, hours, next: mid }), {
        mid,
        requiredHours: required,
      });
      hi = mid;
    } else {
      push(5, `${required} > ${hours}  =>  lo = ${mid + 1}`, SAY.infeasible({ mid, required, hours, next: mid + 1 }), {
        mid,
        requiredHours: required,
      });
      lo = mid + 1;
    }
  }

  push(6, `lo == hi`, SAY.keepSearching({ lo, hi }));
  push(7, `return ${lo}`, SAY.answer({ answer: lo }), { answer: lo, requiredHours: requiredHours(piles, lo) });
  return steps;
}

export function parsePilesInput(text) {
  const parts = text.split(/[\s,]+/).filter(Boolean);
  if (!parts.length) throw new Error("Enter at least one pile.");
  if (parts.length > 12) throw new Error("Use 12 piles or fewer.");
  const piles = parts.map(Number);
  if (piles.some((n) => !Number.isInteger(n) || n <= 0)) throw new Error("Use positive whole numbers for piles.");
  if (piles.some((n) => n > 1000)) throw new Error("Pile sizes must be at most 1000.");
  return piles;
}
