export const CODE = {
  1: "Create dp[0..n][0..m] and initialize it to 0;",
  2: "for (int i = 0; i <= n; i++) dp[i][0] = 0;",
  3: "for (int j = 0; j <= m; j++) dp[0][j] = 0;",
  4: "for (int i = 1; i <= n; i++)",
  5: "  for (int j = 1; j <= m; j++)",
  6: "    if (text1[i - 1] == text2[j - 1])",
  7: "      dp[i][j] = 1 + dp[i - 1][j - 1];",
  8: "    else dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]);",
  9: "i = n; j = m; reverseCollected = [];",
  10: "if (text1[i - 1] == text2[j - 1]) collect it; i--; j--;",
  11: "else if (dp[i - 1][j] >= dp[i][j - 1]) i--;",
  12: "else j--;",
  13: "return reverse(reverseCollected);",
};

const SAY = {
  start: ({ text1, text2 }) => ({
    en: `Find a longest common subsequence of ${JSON.stringify(text1)} and ${JSON.stringify(text2)}. The table stores answers for every pair of prefixes.`,
    hinglish: {
      text: `Humein ${JSON.stringify(text1)} aur ${JSON.stringify(text2)} ki longest common subsequence dhoondhni hai. Table har prefix pair ka answer store karti hai.`,
      speech: `हमें ${JSON.stringify(text1)} और ${JSON.stringify(text2)} की लॉन्गेस्ट कॉमन सबसीक्वेंस ढूँढनी है। टेबल हर प्रीफिक्स पेयर का आंसर स्टोर करती है।`,
    },
  }),
  initialize: ({ axis, index }) => ({
    en: axis === "row"
      ? `Initialize dp[0][${index}] to zero. An empty first string has no common characters with any prefix.`
      : `Initialize dp[${index}][0] to zero. An empty second string has no common characters with any prefix.`,
    hinglish: {
      text: axis === "row"
        ? `dp[0][${index}] ko zero set karo. Empty first string ka kisi bhi prefix ke saath common character nahi hota.`
        : `dp[${index}][0] ko zero set karo. Empty second string ka kisi bhi prefix ke saath common character nahi hota.`,
      speech: axis === "row"
        ? `डी पी ज़ीरो, ${index} को ज़ीरो सेट करो। एम्प्टी फर्स्ट स्ट्रिंग का किसी भी प्रीफिक्स के साथ कॉमन कैरेक्टर नहीं होता।`
        : `डी पी ${index}, ज़ीरो को ज़ीरो सेट करो। एम्प्टी सेकंड स्ट्रिंग का किसी भी प्रीफिक्स के साथ कॉमन कैरेक्टर नहीं होता।`,
    },
  }),
  match: ({ i, j, char1, char2, diagonal, value }) => ({
    en: `The characters ${JSON.stringify(char1)} match. Add one to the diagonal value ${diagonal}, giving dp[${i}][${j}] = ${value}.`,
    hinglish: {
      text: `Characters ${JSON.stringify(char1)} aur ${JSON.stringify(char2)} match karte hain. Diagonal value ${diagonal} mein one jodo; dp[${i}][${j}] = ${value}.`,
      speech: `कैरेक्टर्स ${JSON.stringify(char1)} और ${JSON.stringify(char2)} मैच करते हैं। डायगोनल वैल्यू ${diagonal} में एक जोड़ो; डी पी ${i}, ${j} बराबर ${value}।`,
    },
  }),
  mismatch: ({ i, j, char1, char2, upper, left, direction, value }) => ({
    en: `The characters ${JSON.stringify(char1)} and ${JSON.stringify(char2)} differ. Compare upper ${upper} with left ${left}; choose ${direction}, so dp[${i}][${j}] = ${value}.`,
    hinglish: {
      text: `Characters ${JSON.stringify(char1)} aur ${JSON.stringify(char2)} alag hain. Upper ${upper} aur left ${left} compare karo; ${direction} choose karke dp[${i}][${j}] = ${value}.`,
      speech: `कैरेक्टर्स ${JSON.stringify(char1)} और ${JSON.stringify(char2)} अलग हैं। अपर ${upper} और लेफ्ट ${left} कम्पेयर करो; ${direction} चुनकर डी पी ${i}, ${j} बराबर ${value}।`,
    },
  }),
  beginBacktrack: ({ length }) => ({
    en: `The table is complete. Its bottom-right value is ${length}; now trace backward to recover one subsequence.`,
    hinglish: {
      text: `Table complete hai. Bottom-right value ${length} hai; ab ek subsequence paane ke liye peeche trace karo.`,
      speech: `टेबल कम्प्लीट है। बॉटम राइट वैल्यू ${length} है; अब एक सबसीक्वेंस पाने के लिए पीछे ट्रेस करो।`,
    },
  }),
  matchBacktrack: ({ i, j, char }) => ({
    en: `The characters match at cell [${i}][${j}]. Add ${JSON.stringify(char)} to the reversed answer and move diagonally.`,
    hinglish: {
      text: `Cell [${i}][${j}] par characters match hain. Reversed answer mein ${JSON.stringify(char)} jodo aur diagonally move karo.`,
      speech: `सेल ${i}, ${j} पर कैरेक्टर्स मैच हैं। रिवर्स्ड आंसर में ${JSON.stringify(char)} जोड़ो और डायगोनली मूव करो।`,
    },
  }),
  backtrackUp: ({ i, j, upper, left, tie }) => ({
    en: tie
      ? `Upper and left are both ${upper}. The deterministic tie-break moves up, to [${i - 1}][${j}].`
      : `Upper ${upper} is at least left ${left}. Move up to [${i - 1}][${j}].`,
    hinglish: {
      text: tie
        ? `Upper aur left dono ${upper} hain. Fixed tie-break ke mutabik upar [${i - 1}][${j}] par jao.`
        : `Upper ${upper}, left ${left} se kam nahi hai. Upar [${i - 1}][${j}] par jao.`,
      speech: tie
        ? `अपर और लेफ्ट दोनों ${upper} हैं। फिक्स्ड टाई ब्रेक के मुताबिक ऊपर ${i - 1}, ${j} पर जाओ।`
        : `अपर ${upper}, लेफ्ट ${left} से कम नहीं है। ऊपर ${i - 1}, ${j} पर जाओ।`,
    },
  }),
  backtrackLeft: ({ i, j, left, upper }) => ({
    en: `Left ${left} is greater than upper ${upper}. Move left to [${i}][${j - 1}].`,
    hinglish: {
      text: `Left ${left}, upper ${upper} se bada hai. Left mein [${i}][${j - 1}] par jao.`,
      speech: `लेफ्ट ${left}, अपर ${upper} से बड़ा है। लेफ्ट में ${i}, ${j - 1} पर जाओ।`,
    },
  }),
  boundary: ({ i, j }) => ({
    en: `Backtracking reached the first row or column at [${i}][${j}]. No more characters can be added.`,
    hinglish: {
      text: `Backtracking first row ya column [${i}][${j}] tak pahunchi. Ab aur characters add nahi honge.`,
      speech: `बैकट्रैकिंग फर्स्ट रो या कॉलम ${i}, ${j} तक पहुँची। अब और कैरेक्टर्स ऐड नहीं होंगे।`,
    },
  }),
  done: ({ subsequence, length }) => ({
    en: `Reverse the collected characters to get ${JSON.stringify(subsequence)}, a common subsequence of length ${length}.`,
    hinglish: {
      text: `Collected characters ko reverse karne par ${JSON.stringify(subsequence)} milta hai, jiski length ${length} hai.`,
      speech: `कलेक्टेड कैरेक्टर्स को रिवर्स करने पर ${JSON.stringify(subsequence)} मिलता है, जिसकी लेंथ ${length} है।`,
    },
  }),
};

const cloneTable = (table) => table.map((row) => row.slice());
const romanize = (text) => Array.from(text, (character) => {
  const codePoint = character.codePointAt(0);
  return codePoint <= 0x7f ? character : `\\u{${codePoint.toString(16)}}`;
}).join("");

/**
 * Generate a snapshot for each initialized/computed cell and each backtracking move.
 * Characters are Unicode code points; matching is exact and case-sensitive.
 * Equal upper/left values always choose the upper cell during reconstruction.
 */
export function lcsSteps(text1, text2) {
  if (typeof text1 !== "string" || typeof text2 !== "string") {
    throw new TypeError("LCS inputs must be strings.");
  }

  const first = Array.from(text1);
  const second = Array.from(text2);
  const n = first.length;
  const m = second.length;
  const dp = Array.from({ length: n + 1 }, () => Array(m + 1).fill(null));
  const steps = [];
  const visited = [];
  const push = (line, message, { en, ...authored }, extra = {}) => {
    steps.push({
      dp: cloneTable(dp),
      text1: text1,
      text2: text2,
      text1Chars: first.slice(),
      text2Chars: second.slice(),
      phase: "start",
      i: null,
      j: null,
      char1: null,
      char2: null,
      currentCell: null,
      transition: null,
      sources: [],
      backtrackPath: visited.map((cell) => ({ ...cell })),
      collected: [],
      length: null,
      subsequence: null,
      line,
      message,
      narration: en,
      authored: authored.hinglish
        ? { ...authored, hinglish: { ...authored.hinglish, text: romanize(authored.hinglish.text) } }
        : authored,
      ...extra,
    });
  };

  push(1, `text1 = ${JSON.stringify(text1)}, text2 = ${JSON.stringify(text2)}`, SAY.start({ text1, text2 }));

  for (let j = 0; j <= m; j++) {
    dp[0][j] = 0;
    push(3, `dp[0][${j}] = 0`, SAY.initialize({ axis: "row", index: j }), {
      phase: "initialize",
      i: 0,
      j,
      currentCell: { i: 0, j },
    });
  }
  for (let i = 1; i <= n; i++) {
    dp[i][0] = 0;
    push(2, `dp[${i}][0] = 0`, SAY.initialize({ axis: "column", index: i }), {
      phase: "initialize",
      i,
      j: 0,
      currentCell: { i, j: 0 },
    });
  }

  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const char1 = first[i - 1];
      const char2 = second[j - 1];
      const diagonalCell = { i: i - 1, j: j - 1 };
      if (char1 === char2) {
        const diagonal = dp[i - 1][j - 1];
        dp[i][j] = diagonal + 1;
        push(7, `dp[${i}][${j}] = 1 + ${diagonal} = ${dp[i][j]}`, SAY.match({
          i, j, char1, char2, diagonal, value: dp[i][j],
        }), {
          phase: "compute",
          i,
          j,
          char1,
          char2,
          currentCell: { i, j },
          transition: "diagonal",
          sources: [{ ...diagonalCell, selected: true }],
        });
      } else {
        const upper = dp[i - 1][j];
        const left = dp[i][j - 1];
        const direction = upper >= left ? "upper" : "left";
        dp[i][j] = Math.max(upper, left);
        push(8, `dp[${i}][${j}] = max(${upper}, ${left}) = ${dp[i][j]}`, SAY.mismatch({
          i, j, char1, char2, upper, left, direction, value: dp[i][j],
        }), {
          phase: "compute",
          i,
          j,
          char1,
          char2,
          currentCell: { i, j },
          transition: direction,
          sources: [
            { i: i - 1, j, selected: direction === "upper" },
            { i, j: j - 1, selected: direction === "left" },
          ],
        });
      }
    }
  }

  const length = dp[n][m];
  let i = n;
  let j = m;
  const reverseCollected = [];
  visited.push({ i, j });
  push(9, `Start backtracking at [${i}][${j}]`, SAY.beginBacktrack({ length }), {
    phase: "backtrack",
    i,
    j,
    currentCell: { i, j },
    length,
  });

  while (i > 0 && j > 0) {
    const cell = { i, j };
    const char1 = first[i - 1];
    const char2 = second[j - 1];
    if (char1 === char2) {
      reverseCollected.push(char1);
      i--;
      j--;
      visited.push({ i, j });
      push(10, `Match ${JSON.stringify(char1)} at [${cell.i}][${cell.j}]; move to [${i}][${j}]`, SAY.matchBacktrack({
        i: cell.i, j: cell.j, char: char1,
      }), {
        phase: "backtrack",
        i: cell.i,
        j: cell.j,
        char1,
        char2,
        currentCell: cell,
        transition: "diagonal",
        sources: [{ i, j, selected: true }],
        backtrackPath: visited.map((item) => ({ ...item })),
        collected: reverseCollected.slice(),
        length,
      });
    } else {
      const upper = dp[i - 1][j];
      const left = dp[i][j - 1];
      if (upper >= left) {
        i--;
        visited.push({ i, j });
        push(11, upper === left
          ? `Tie at [${cell.i}][${cell.j}]; move up to [${i}][${j}]`
          : `Move up from [${cell.i}][${cell.j}] to [${i}][${j}]`, SAY.backtrackUp({
          i: cell.i, j: cell.j, upper, left, tie: upper === left,
        }), {
          phase: "backtrack",
          i: cell.i,
          j: cell.j,
          char1,
          char2,
          currentCell: cell,
          transition: "up",
          sources: [
            { i, j, selected: true },
            { i: cell.i, j: cell.j - 1, selected: false },
          ],
          backtrackPath: visited.map((item) => ({ ...item })),
          collected: reverseCollected.slice(),
          length,
        });
      } else {
        j--;
        visited.push({ i, j });
        push(12, `Move left from [${cell.i}][${cell.j}] to [${i}][${j}]`, SAY.backtrackLeft({
          i: cell.i, j: cell.j, upper, left,
        }), {
          phase: "backtrack",
          i: cell.i,
          j: cell.j,
          char1,
          char2,
          currentCell: cell,
          transition: "left",
          sources: [
            { i: cell.i - 1, j: cell.j, selected: false },
            { i, j, selected: true },
          ],
          backtrackPath: visited.map((item) => ({ ...item })),
          collected: reverseCollected.slice(),
          length,
        });
      }
    }
  }

  push(13, `Stop at [${i}][${j}]`, SAY.boundary({ i, j }), {
    phase: "backtrack",
    i,
    j,
    currentCell: { i, j },
    transition: "boundary",
    length,
  });

  const subsequence = reverseCollected.reverse().join("");
  push(13, `LCS = ${JSON.stringify(subsequence)}, length = ${length}`, SAY.done({ subsequence, length }), {
    phase: "done",
    i: n,
    j: m,
    currentCell: { i: n, j: m },
    length,
    subsequence,
  });

  return steps;
}
