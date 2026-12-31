// Registry of algorithm quiz banks, keyed by algorithm id from
// src/features/topics/curriculum.js (the server tests check this). Each attempt shows
// `questionsPerAttempt` questions picked from the bank. Topic-wide exams live in ../exams.
//
// To add a quiz: copy classic-binary-search.js to <algorithm-id>.js (~15 questions) and add it below.
import classicBinarySearch from "./classic-binary-search.js";
import lowerUpperBound from "./lower-upper-bound.js";
import rotatedArraySearch from "./rotated-array-search.js";
import binarySearchOnAnswer from "./binary-search-on-answer.js";
import matrixBinarySearch from "./matrix-binary-search.js";
import bubbleSort from "./bubble-sort.js";
import selectionSort from "./selection-sort.js";
import insertionSort from "./insertion-sort.js";
import mergeSort from "./merge-sort.js";
import quickSort from "./quick-sort.js";
import heapSort from "./heap-sort.js";
import countingSort from "./counting-sort.js";
import radixSort from "./radix-sort.js";
import singlyLinkedList from "./singly-linked-list.js";
import reverseLinkedList from "./reverse-linked-list.js";
import mergeTwoSortedLists from "./merge-two-sorted-lists.js";
import floydCycleDetection from "./floyd-cycle-detection.js";
import doublyLinkedList from "./doubly-linked-list.js";
import factorialFibonacci from "./factorial-fibonacci.js";
import towerOfHanoi from "./tower-of-hanoi.js";
import generateSubsets from "./generate-subsets.js";
import gcdEuclid from "./gcd-euclid.js";
import sieveOfEratosthenes from "./sieve-of-eratosthenes.js";
import fastExponentiation from "./fast-exponentiation.js";
import modularArithmetic from "./modular-arithmetic.js";
import trie from "./trie.js";
import lruCache from "./lru-cache.js";
import lfuCache from "./lfu-cache.js";
import dijkstra from "./dijkstra.js";
import kruskalMst from "./kruskal-mst.js";
import floydWarshall from "./floyd-warshall.js";
import gridBfs from "./grid-bfs.js";
import bellmanFord from "./bellman-ford.js";
import treeTraversals from "./tree-traversals.js";
import levelOrderTraversal from "./level-order-traversal.js";
import bstOperations from "./bst-operations.js";
import lowestCommonAncestor from "./lowest-common-ancestor.js";
import avlTree from "./avl-tree.js";
import binaryHeap from "./binary-heap.js";
import buildHeap from "./build-heap.js";
import topKElements from "./top-k-elements.js";
import mergeKSortedLists from "./merge-k-sorted-lists.js";
import bfs from "./bfs.js";
import dfs from "./dfs.js";
import topologicalSort from "./topological-sort.js";
import stronglyConnectedComponents from "./strongly-connected-components.js";
import unionFind from "./union-find.js";
import palindromeCheck from "./palindrome-check.js";
import stackOperations from "./stack-operations.js";
import balancedParentheses from "./balanced-parentheses.js";
import stackUsingQueues from "./stack-using-queues.js";
import monotonicStack from "./monotonic-stack.js";
import infixToPostfix from "./infix-to-postfix.js";
import kmpPatternMatching from "./kmp-pattern-matching.js";
import zAlgorithm from "./z-algorithm.js";
import manacher from "./manacher.js";
import twoPointers from "./two-pointers.js";
import prefixSum from "./prefix-sum.js";
import arrayRotation from "./array-rotation.js";
import kadanesAlgorithm from "./kadanes-algorithm.js";
import dutchNationalFlag from "./dutch-national-flag.js";
import boyerMooreMajorityVote from "./boyer-moore-majority-vote.js";
import longestCommonSubsequence from "./longest-common-subsequence.js";
import binaryTreeMaximumPathSum from "./binary-tree-maximum-path-sum.js";
import binaryTreeBoundaryTraversal from "./binary-tree-boundary-traversal.js";
import binaryTreeViews from "./binary-tree-views.js";
import binaryTreeToDll from "./binary-tree-to-dll.js";
import morrisTraversal from "./morris-traversal.js";
import threadedBinaryTree from "./threaded-binary-tree.js";
import verticalOrderTraversal from "./vertical-order-traversal.js";
import binaryTreeSerialization from "./binary-tree-serialization.js";
import permutations from "./permutations.js";
import combinationSum from "./combination-sum.js";
import ratInAMaze from "./rat-in-a-maze.js";
import nQueens from "./n-queens.js";
import sudokuSolver from "./sudoku-solver.js";
import linearSearch from "./linear-search.js";
import jumpSearch from "./jump-search.js";
import interpolationSearch from "./interpolation-search.js";
import exponentialSearch from "./exponential-search.js";
import aStar from "./a-star.js";
import fibonacciDp from "./fibonacci-dp.js";
import coinChange from "./coin-change.js";
import knapsack01 from "./knapsack-01.js";
import longestIncreasingSubsequence from "./longest-increasing-subsequence.js";
import editDistance from "./edit-distance.js";
import hashTable from "./hash-table.js";
import frequencyCounting from "./frequency-counting.js";
import separateChaining from "./separate-chaining.js";
export const QUIZ_BANKS = [
  classicBinarySearch,
  lowerUpperBound,
  rotatedArraySearch,
  binarySearchOnAnswer,
  matrixBinarySearch,
  bubbleSort,
  selectionSort,
  insertionSort,
  mergeSort,
  quickSort,
  heapSort,
  countingSort,
  radixSort,
  singlyLinkedList,
  reverseLinkedList,
  mergeTwoSortedLists,
  floydCycleDetection,
  doublyLinkedList,
  gcdEuclid,
  sieveOfEratosthenes,
  fastExponentiation,
  modularArithmetic,
  trie,
  lruCache,
  lfuCache,
  dijkstra,
  kruskalMst,
  floydWarshall,
  gridBfs,
  bellmanFord,
  treeTraversals,
  levelOrderTraversal,
  factorialFibonacci,
  towerOfHanoi,
  generateSubsets,
  bstOperations,
  lowestCommonAncestor,
  avlTree,
  binaryHeap,
  buildHeap,
  topKElements,
  mergeKSortedLists,
  bfs,
  dfs,
  topologicalSort,
  stronglyConnectedComponents,
  unionFind,
  palindromeCheck,
  stackOperations,
  balancedParentheses,
  stackUsingQueues,
  monotonicStack,
  infixToPostfix,
  kmpPatternMatching,
  zAlgorithm,
  manacher,
  twoPointers,
  prefixSum,
  arrayRotation,
  kadanesAlgorithm,
  dutchNationalFlag,
  boyerMooreMajorityVote,
  longestCommonSubsequence,
  binaryTreeMaximumPathSum,
  binaryTreeBoundaryTraversal,
  binaryTreeViews,
  binaryTreeToDll,
  morrisTraversal,
  threadedBinaryTree,
  verticalOrderTraversal,
  binaryTreeSerialization,
  permutations,
  combinationSum,
  ratInAMaze,
  nQueens,
  sudokuSolver,
  linearSearch,
  jumpSearch,
  interpolationSearch,
  exponentialSearch,
  aStar,
  fibonacciDp,
  coinChange,
  knapsack01,
  longestIncreasingSubsequence,
  editDistance,
  hashTable,
  frequencyCounting,
  separateChaining,
];
