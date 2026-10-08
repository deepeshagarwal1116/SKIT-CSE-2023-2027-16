// Registry of topic exams, keyed by topic id (src/features/topics/curriculum.js).
// Every topic must have one (the server tests check this). Each exam is a fixed set of
// questions (aim for 30) shown in a shuffled order, with a time limit.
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

export const EXAMS = [
  sorting,
  arrays,
  binarySearch,
  strings,
  searching,
  hashing,
  linkedList,
  recursion,
  bitManipulation,
  stack,
  queue,
  slidingWindow,
  heaps,
  trees,
  graphs,
  pathfinding,
  greedy,
  backtracking,
  dynamicProgramming,
  design,
  math,
];
