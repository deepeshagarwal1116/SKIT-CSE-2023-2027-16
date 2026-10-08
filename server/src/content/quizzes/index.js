import classicBinarySearch from "./classic-binary-search.js";
import sorting from "./sorting.js";
import arrays from "./arrays.js";
import binarySearch from "./binary-search.js";
import strings from "./strings.js";
import searching from "./searching.js";
import hashing from "./hashing.js";
import linkedList from "./linked-list.js";
import recursion from "./recursion.js";
import bitManipulation from "./bit-manipulation.js";
import stack from "./stack.js";
import queue from "./queue.js";
import slidingWindow from "./sliding-window.js";
import heaps from "./heaps.js";
import trees from "./trees.js";
import graphs from "./graphs.js";
import pathfinding from "./pathfinding.js";
import greedy from "./greedy.js";
import backtracking from "./backtracking.js";
import dynamicProgramming from "./dynamic-programming.js";
import design from "./design.js";
import math from "./math.js";
import singlyLinkedList from "./singly-linked-list.js";
import reverseLinkedList from "./reverse-linked-list.js";
import mergeTwoSortedLists from "./merge-two-sorted-lists.js";
import floydCycleDetection from "./floyd-cycle-detection.js";
import doublyLinkedList from "./doubly-linked-list.js";

const TOPIC_QUIZZES = [
  sorting, arrays, binarySearch, strings, searching, hashing, linkedList, recursion,
  bitManipulation, stack, queue, slidingWindow, heaps, trees, graphs, pathfinding,
  greedy, backtracking, dynamicProgramming, design, math,
];

const ALGORITHM_QUIZZES = [
  classicBinarySearch, singlyLinkedList, reverseLinkedList, mergeTwoSortedLists,
  floydCycleDetection, doublyLinkedList,
];

export const QUIZ_BANKS = [...TOPIC_QUIZZES, ...ALGORITHM_QUIZZES];
