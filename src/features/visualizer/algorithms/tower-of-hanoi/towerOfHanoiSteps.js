export const CODE = {
  1: "function hanoi(n, source, target, auxiliary) {",
  2: "  if (n === 1) {",
  3: "    moveDisk(source, target);",
  4: "    return;",
  5: "  }",
  6: "  hanoi(n - 1, source, auxiliary, target);",
  7: "  moveDisk(source, target);",
  8: "  hanoi(n - 1, auxiliary, target, source);",
  9: "  return;",
  10: "}",
};

const SAY = {
  enter: ({ n, source, target }) => ({
    en: `Start hanoi(${n}, ${source}, ${target}). This call must move ${n} disk${n === 1 ? "" : "s"}.`,
    hinglish: {
      text: `hanoi(${n}, ${source}, ${target}) shuru karo. Is call ko ${n} disk move karni hai.`,
      speech: `हनोई ${n}, ${source}, ${target} शुरू करो। इस कॉल को ${n} डिस्क मूव करनी है।`,
    },
  }),
  check: ({ n }) => ({
    en: `Check whether only one disk remains to move. The current disk count is ${n}.`,
    hinglish: {
      text: `Check karo ki sirf ek disk move karni baaki hai. Abhi ${n} disks hain.`,
      speech: `चेक करो कि सिर्फ़ एक डिस्क मूव करनी बाकी है। अभी ${n} डिस्क्स हैं।`,
    },
  }),
  base: ({ source, target }) => ({
    en: `This is the base case: move the single disk from ${source} to ${target}.`,
    hinglish: {
      text: `Yeh base case hai: ek disk ko ${source} se ${target} le jao.`,
      speech: `यह बेस केस है: एक डिस्क को ${source} से ${target} ले जाओ।`,
    },
  }),
  descend: ({ n, source, auxiliary }) => ({
    en: `First move the top ${n - 1} disk${n === 2 ? "" : "s"} from ${source} to ${auxiliary}, using the other peg.`,
    hinglish: {
      text: `Pehle upar ki ${n - 1} disks ko ${source} se ${auxiliary} le jao, teesri peg ka use karke.`,
      speech: `पहले ऊपर की ${n - 1} डिस्क्स को ${source} से ${auxiliary} ले जाओ, तीसरी पेग का यूज़ करके।`,
    },
  }),
  move: ({ disk, source, target }) => ({
    en: `Move disk ${disk} from ${source} to ${target}. Never place a larger disk on a smaller one.`,
    hinglish: {
      text: `Disk ${disk} ko ${source} se ${target} le jao. Badi disk ko chhoti disk ke upar nahi rakhna hai.`,
      speech: `डिस्क ${disk} को ${source} से ${target} ले जाओ। बड़ी डिस्क को छोटी डिस्क के ऊपर नहीं रखना है।`,
    },
  }),
  continue: ({ n, auxiliary, target }) => ({
    en: `Now move the remaining ${n - 1} disks from ${auxiliary} to ${target}, using the original source peg.`,
    hinglish: {
      text: `Ab baaki ${n - 1} disks ko ${auxiliary} se ${target} le jao, original source peg ka use karke.`,
      speech: `अब बाकी ${n - 1} डिस्क्स को ${auxiliary} से ${target} ले जाओ, ओरिजिनल सोर्स पेग का यूज़ करके।`,
    },
  }),
  returned: ({ n }) => ({
    en: `The hanoi call for ${n} disk${n === 1 ? "" : "s"} is complete and returns to its caller.`,
    hinglish: {
      text: `${n} disks wala hanoi call poora hua aur caller ko return karta hai.`,
      speech: `${n} डिस्क्स वाला हनोई कॉल पूरा हुआ और कॉलर को रिटर्न करता है।`,
    },
  }),
  done: ({ n, moves }) => ({
    en: `All ${n} disks are on the target peg after ${moves} moves, the minimum for this puzzle.`,
    hinglish: {
      text: `${moves} moves ke baad saari ${n} disks target peg par hain. Yeh minimum moves hain.`,
      speech: `${moves} मूव्स के बाद सारी ${n} डिस्क्स टार्गेट पेग पर हैं। यह मिनिमम मूव्स हैं।`,
    },
  }),
};

/** Build a narrated recursion trace and peg snapshot for Tower of Hanoi. */
export function towerOfHanoiSteps(n) {
  if (!Number.isSafeInteger(n) || n < 1 || n > 5) {
    throw new RangeError("Enter a disk count from 1 to 5.");
  }

  const pegs = { A: Array.from({ length: n }, (_, i) => n - i), B: [], C: [] };
  const stack = [];
  const steps = [];
  const moves = [];
  let lastMove = null;

  const push = (line, message, authored, event) => {
    steps.push({
      pegs: Object.fromEntries(Object.entries(pegs).map(([peg, disks]) => [peg, disks.slice()])),
      stack: stack.map((frame) => ({ ...frame })),
      moves: moves.map((move) => ({ ...move })),
      lastMove: lastMove ? { ...lastMove } : null,
      line,
      message,
      narration: authored.en,
      authored,
      event,
    });
  };

  const moveDisk = (source, target, line) => {
    const disk = pegs[source].pop();
    if (disk === undefined || (pegs[target].at(-1) ?? Infinity) < disk) {
      throw new Error("Invalid Tower of Hanoi move generated.");
    }
    pegs[target].push(disk);
    lastMove = { disk, source, target };
    moves.push(lastMove);
    push(line, `Move disk ${disk}: ${source} → ${target}`, SAY.move(lastMove), "move");
  };

  const solve = (count, source, target, auxiliary) => {
    stack.push({ n: count, source, target, auxiliary });
    push(1, `hanoi(${count}, ${source}, ${target}, ${auxiliary})`, SAY.enter({
      n: count, source, target,
    }), "enter");
    push(2, `Check whether n = 1 (${count} = 1)`, SAY.check({ n: count }), "check");

    if (count === 1) {
      push(2, "Base case: one disk", SAY.base({ source, target }), "base");
      moveDisk(source, target, 3);
    } else {
      push(4, `Move ${count - 1} disks from ${source} to ${auxiliary}`, SAY.descend({
        n: count, source, auxiliary,
      }), "call");
      solve(count - 1, source, auxiliary, target);
      moveDisk(source, target, 7);
      push(6, `Move ${count - 1} disks from ${auxiliary} to ${target}`, SAY.continue({
        n: count, auxiliary, target,
      }), "call");
      solve(count - 1, auxiliary, target, source);
    }

    push(count === 1 ? 4 : 9, `Return from hanoi(${count})`, SAY.returned({ n: count }), "return");
    stack.pop();
  };

  solve(n, "A", "C", "B");
  push(9, `Complete: ${moves.length} moves`, SAY.done({ n, moves: moves.length }), "done");
  return { n, pegs, moves, steps, code: CODE };
}
