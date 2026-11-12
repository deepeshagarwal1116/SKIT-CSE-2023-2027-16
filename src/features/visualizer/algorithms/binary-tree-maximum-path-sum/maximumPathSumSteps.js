import { parseBinaryTree } from "../lowest-common-ancestor/lcaSteps.js";

export const CODE = {
  1: "int maxPathSum(Node* root) {",
  2: "  if (root == nullptr) return 0;",
  3: "  int left = max(0, dfs(root->left));",
  4: "  int right = max(0, dfs(root->right));",
  5: "  best = max(best, root->value + left + right);",
  6: "  return root->value + max(left, right);",
  7: "}",
};

const SAY = {
  start: ({ root }) => ({
    en: `Find the maximum sum of any path in this binary tree rooted at ${root}. A path may begin and end at any nodes.`,
    hinglish: {
      text: `Is binary tree mein kisi bhi path ka maximum sum dhoondho, jiska root ${root} hai. Path kisi bhi nodes par shuru aur khatam ho sakta hai.`,
      speech: `इस बाइनरी ट्री में किसी भी पाथ का मैक्सिमम सम ढूँढो, जिसका रूट ${root} है। पाथ किसी भी नोड्स पर शुरू और खत्म हो सकता है।`,
    },
  }),
  enter: ({ value, side, depth }) => ({
    en: side
      ? `Recurse into the ${side} child at depth ${depth}${value === null ? "; this child is empty." : `, node ${value}.`}`
      : `Start DFS at root node ${value}.`,
    hinglish: {
      text: side
        ? `${side} child mein depth ${depth} par recurse karo${value === null ? "; yeh child khaali hai." : `, node ${value}.`}`
        : `Root node ${value} se DFS shuru karo.`,
      speech: side
        ? `${side === "left" ? "लेफ्ट" : "राइट"} चाइल्ड में डेप्थ ${depth} पर रिकर्स करो${value === null ? "; यह चाइल्ड खाली है।" : `, नोड ${value}।`}`
        : `रूट नोड ${value} से डी एफ एस शुरू करो।`,
    },
  }),
  empty: ({ side }) => ({
    en: `The ${side || "current"} child is null, so its contribution is zero.`,
    hinglish: {
      text: `${side || "Current"} child null hai, isliye uska contribution zero hai.`,
      speech: `${side === "left" ? "लेफ्ट" : side === "right" ? "राइट" : "करंट"} चाइल्ड नल है, इसलिए उसका कॉन्ट्रिब्यूशन ज़ीरो है।`,
    },
  }),
  target: ({ value, p, q }) => ({
    en: `Node ${value} has contributions left ${p} and right ${q}.`,
    hinglish: {
      text: `Node ${value} ke contributions left ${p} aur right ${q} hain.`,
      speech: `नोड ${value} के कॉन्ट्रिब्यूशन्स लेफ्ट ${p} और राइट ${q} हैं।`,
    },
  }),
  gotChild: ({ value, side, contribution, ignored, globalMax }) => ({
    en: `${side} subtree of ${value} returned ${contribution}.${ignored ? " Its negative or zero gain is ignored." : ""} Global maximum remains ${globalMax}.`,
    hinglish: {
      text: `${value} ki ${side} subtree ne ${contribution} return kiya.${ignored ? " Is negative ya zero gain ko ignore karenge." : ""} Global maximum abhi ${globalMax} hai.`,
      speech: `${value} की ${side === "left" ? "लेफ्ट" : "राइट"} सबट्री ने ${contribution} रिटर्न किया।${ignored ? " इस नेगेटिव या ज़ीरो गेन को इग्नोर करेंगे।" : ""} ग्लोबल मैक्सिमम अभी ${globalMax} है।`,
    },
  }),
  ignored: ({ value, side, gain }) => ({
    en: `The ${side} branch at node ${value} contributes ${gain}, which is not positive. Ignore this branch by using zero.`,
    hinglish: {
      text: `${value} par ${side} branch ka contribution ${gain} hai, jo positive nahi hai. Is branch ko zero se ignore karo.`,
      speech: `${value} पर ${side === "left" ? "लेफ्ट" : "राइट"} ब्रांच का कॉन्ट्रिब्यूशन ${gain} है, जो पॉज़िटिव नहीं है। इस ब्रांच को ज़ीरो से इग्नोर करो।`,
    },
  }),
  candidate: ({ value, left, right, sum, globalMax, updated }) => ({
    en: `At node ${value}, path through both branches sums to ${value} + ${left} + ${right} = ${sum}.${updated ? ` This improves the global maximum to ${globalMax}.` : ` The global maximum stays ${globalMax}.`}`,
    hinglish: {
      text: `Node ${value} par dono branches se path sum ${value} + ${left} + ${right} = ${sum} hai.${updated ? ` Yeh global maximum ko ${globalMax} tak badhata hai.` : ` Global maximum ${globalMax} hi rahega.`}`,
      speech: `नोड ${value} पर दोनों ब्रांच से पाथ सम ${value} प्लस ${left} प्लस ${right} बराबर ${sum} है।${updated ? ` यह ग्लोबल मैक्सिमम को ${globalMax} तक बढ़ाता है।` : ` ग्लोबल मैक्सिमम ${globalMax} ही रहेगा।`}`,
    },
  }),
  returned: ({ value, contribution, branch }) => ({
    en: `Return ${value} + ${branch} contribution = ${contribution} to the parent. This uses at most one child branch, so it remains a path.`,
    hinglish: {
      text: `Parent ko ${value} + ${branch} contribution = ${contribution} return karo. Ismein maximum ek child branch hai, isliye yeh path bana rehta hai.`,
      speech: `पैरेंट को ${value} प्लस ${branch} कॉन्ट्रिब्यूशन बराबर ${contribution} रिटर्न करो। इसमें ज़्यादा से ज़्यादा एक चाइल्ड ब्रांच है, इसलिए यह पाथ बना रहता है।`,
    },
  }),
  done: ({ sum, path }) => ({
    en: `Complete. The maximum path sum is ${sum}; one path achieving it is ${path}.`,
    hinglish: {
      text: `Complete. Maximum path sum ${sum} hai; isse paane wala ek path ${path} hai.`,
      speech: `कम्प्लीट। मैक्सिमम पाथ सम ${sum} है; इसे पाने वाला एक पाथ ${path} है।`,
    },
  }),
};

const cloneStack = (stack) => stack.map((frame) => ({ ...frame }));
const labelPath = (nodes, path) => path.map((id) => nodes[id].value).join(" to ");

/**
 * Generate a recursion trace for maximum path sum in a binary tree.
 * The parser accepts level-order values separated by commas, including negatives and nulls.
 */
export function maximumPathSumSteps(input) {
  const { nodes, root } = parseBinaryTree(input, { allowDuplicates: true });
  const steps = [];
  const stack = [];
  const visited = new Set();
  let bestSum = -Infinity;
  let bestPath = [];

  const snapshot = (line, phase, message, narration, extra = {}) => {
    const { en, ...authored } = narration;
    const current = extra.current ?? null;
    const marks = Object.fromEntries([...visited].map((id) => [id, "visited"]));
    for (const id of extra.candidatePath ?? []) marks[id] = "compare";
    for (const id of extra.returnedPath ?? []) marks[id] = "queued";
    for (const id of bestPath) marks[id] = "done";
    if (current !== null) marks[current] = extra.phase === "final" || bestPath.includes(current) ? "done" : "active";
    const activeEdges = new Map();
    const markPathEdges = (path, state) => {
      for (let index = 1; index < path.length; index++) {
        const key = [path[index - 1], path[index]].sort().join(":");
        activeEdges.set(key, state);
      }
    };
    markPathEdges(bestPath, "done");
    markPathEdges(extra.candidatePath ?? [], "compare");
    markPathEdges(extra.returnedPath ?? [], "queued");
    steps.push({
      line,
      phase,
      message,
      narration: en,
      authored,
      current,
      callSide: extra.callSide ?? null,
      stack: cloneStack(stack),
      path: stack.flatMap((frame) => frame.nodeId === null ? [] : [frame.nodeId]),
      marks,
      edgeMarks: Object.fromEntries(activeEdges),
      leftGain: extra.leftGain ?? null,
      rightGain: extra.rightGain ?? null,
      rawLeftGain: extra.rawLeftGain ?? null,
      rawRightGain: extra.rawRightGain ?? null,
      currentPathSum: extra.currentPathSum ?? null,
      returnedContribution: extra.returnedContribution ?? null,
      returnedPath: (extra.returnedPath ?? []).slice(),
      candidatePath: (extra.candidatePath ?? []).slice(),
      ignoredBranches: (extra.ignoredBranches ?? []).slice(),
      ...extra,
      globalMax: Number.isFinite(bestSum) ? bestSum : null,
      bestPath: bestPath.slice(),
    });
  };

  const valueOf = (id) => id === null ? "null" : String(nodes[id].value);
  snapshot(1, "start", `maxPathSum(root=${valueOf(root)})`, SAY.start({ root: valueOf(root) }), { current: root });

  function dfs(nodeId, side = null, depth = 0) {
    const node = nodeId === null ? null : nodes[nodeId];
    const frame = {
      nodeId,
      side,
      stage: "enter",
      leftGain: null,
      rightGain: null,
      leftPath: [],
      rightPath: [],
    };
    stack.push(frame);
    if (nodeId !== null) visited.add(nodeId);
    snapshot(1, "call", `Call dfs(${valueOf(nodeId)})`, SAY.enter({
      value: valueOf(nodeId), side, depth,
    }), { current: nodeId, callSide: side });

    const popAndReturn = (contribution, path) => {
      stack.pop();
      snapshot(6, "return", `Return contribution ${contribution}`, SAY.returned({
        value: node?.value ?? 0,
        branch: contribution - (node?.value ?? 0),
        contribution,
      }), {
        current: nodeId,
        callSide: side,
        returnedContribution: contribution,
        returnedPath: path,
        leftGain: frame.leftGain,
        rightGain: frame.rightGain,
        rawLeftGain: frame.leftGain,
        rawRightGain: frame.rightGain,
      });
      return { gain: contribution, path };
    };

    if (nodeId === null) {
      snapshot(2, "base-case", "Null node returns 0", SAY.empty({ side }), {
        current: null,
        callSide: side,
        returnedContribution: 0,
      });
      stack.pop();
      snapshot(2, "return", "Return 0 for null child", SAY.empty({ side }), {
        current: null,
        callSide: side,
        returnedContribution: 0,
        returnedPath: [],
      });
      return { gain: 0, path: [] };
    }

    frame.stage = "left";
    snapshot(3, "call-left", `Search left child of ${node.value}`, SAY.enter({
      value: valueOf(node.left), side: "left", depth: depth + 1,
    }), { current: nodeId, callSide: "left" });
    const left = dfs(node.left, "left", depth + 1);
    frame.leftGain = left.gain;
    frame.leftPath = left.path;
    const leftIgnored = left.gain <= 0;
    const leftContribution = Math.max(0, left.gain);
    snapshot(3, "left-result", `Left gain at ${node.value}: ${left.gain}; use ${leftContribution}`, SAY.gotChild({
      value: node.value,
      side: "left",
      contribution: left.gain,
      ignored: leftIgnored,
      globalMax: Number.isFinite(bestSum) ? bestSum : "not set",
    }), {
      current: nodeId,
      callSide: "left",
      leftGain: leftContribution,
      rawLeftGain: left.gain,
      ignoredBranches: leftIgnored ? [node.left].filter(Boolean) : [],
      candidatePath: leftIgnored ? [] : left.path,
    });
    if (leftIgnored && node.left !== null) {
      snapshot(3, "ignore-left", `Ignore left branch contribution ${left.gain}`, SAY.ignored({
        value: node.value, side: "left", gain: left.gain,
      }), {
        current: nodeId,
        callSide: "left",
        leftGain: 0,
        rawLeftGain: left.gain,
        ignoredBranches: [node.left],
      });
    }

    frame.stage = "right";
    snapshot(4, "call-right", `Search right child of ${node.value}`, SAY.enter({
      value: valueOf(node.right), side: "right", depth: depth + 1,
    }), { current: nodeId, callSide: "right", leftGain: leftContribution });
    const right = dfs(node.right, "right", depth + 1);
    frame.rightGain = right.gain;
    frame.rightPath = right.path;
    const rightIgnored = right.gain <= 0;
    const rightContribution = Math.max(0, right.gain);
    snapshot(4, "right-result", `Right gain at ${node.value}: ${right.gain}; use ${rightContribution}`, SAY.gotChild({
      value: node.value,
      side: "right",
      contribution: right.gain,
      ignored: rightIgnored,
      globalMax: Number.isFinite(bestSum) ? bestSum : "not set",
    }), {
      current: nodeId,
      callSide: "right",
      leftGain: leftContribution,
      rightGain: rightContribution,
      rawLeftGain: left.gain,
      rawRightGain: right.gain,
      ignoredBranches: [
        ...(leftIgnored && node.left !== null ? [node.left] : []),
        ...(rightIgnored && node.right !== null ? [node.right] : []),
      ],
      candidatePath: [
        ...(!leftIgnored ? left.path : []),
        ...(!rightIgnored ? right.path : []),
      ],
    });
    if (rightIgnored && node.right !== null) {
      snapshot(4, "ignore-right", `Ignore right branch contribution ${right.gain}`, SAY.ignored({
        value: node.value, side: "right", gain: right.gain,
      }), {
        current: nodeId,
        callSide: "right",
        leftGain: leftContribution,
        rightGain: 0,
        rawLeftGain: left.gain,
        rawRightGain: right.gain,
        ignoredBranches: [node.right],
      });
    }

    const currentPathSum = node.value + leftContribution + rightContribution;
    const candidatePath = [
      ...(!leftIgnored ? left.path.slice().reverse() : []),
      nodeId,
      ...(!rightIgnored ? right.path : []),
    ];
    const updated = currentPathSum > bestSum;
    if (updated) {
      bestSum = currentPathSum;
      bestPath = candidatePath;
    }
    snapshot(5, "candidate", `Path through ${node.value} sums to ${currentPathSum}`, SAY.candidate({
      value: node.value,
      left: leftContribution,
      right: rightContribution,
      sum: currentPathSum,
      globalMax: bestSum,
      updated,
    }), {
      current: nodeId,
      leftGain: leftContribution,
      rightGain: rightContribution,
      rawLeftGain: left.gain,
      rawRightGain: right.gain,
      currentPathSum,
      candidatePath,
      updatedGlobal: updated,
    });

    const child = leftContribution >= rightContribution ? left : right;
    const branchContribution = Math.max(leftContribution, rightContribution);
    const returnedContribution = node.value + branchContribution;
    const returnedPath = [nodeId, ...(branchContribution === 0 ? [] : child.path)];
    snapshot(6, "propagate", `Return one branch contribution ${returnedContribution}`, SAY.returned({
      value: node.value,
      contribution: returnedContribution,
      branch: branchContribution,
    }), {
      current: nodeId,
      leftGain: leftContribution,
      rightGain: rightContribution,
      rawLeftGain: left.gain,
      rawRightGain: right.gain,
      currentPathSum,
      returnedContribution,
      returnedPath,
      candidatePath,
    });
    return popAndReturn(returnedContribution, returnedPath);
  }

  dfs(root);
  const finalPath = labelPath(nodes, bestPath);
  snapshot(7, "final", `Maximum path sum = ${bestSum}`, SAY.done({
    sum: bestSum, path: finalPath,
  }), {
    current: null,
    currentPathSum: bestSum,
    returnedContribution: null,
    returnedPath: [],
    candidatePath: [],
    result: bestSum,
    finalPath: bestPath.slice(),
  });
  return { nodes, root, maxSum: bestSum, path: bestPath, steps };
}
