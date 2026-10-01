// Registry of quiz question banks, keyed by quiz id. A quiz id is a topic id or an
// algorithm id from src/features/topics/curriculum.js (the server tests check this).
//
// To add a quiz: create <id>.js next to this file (copy sorting.js, or
// classic-binary-search.js for a full 15-question bank) and add it below.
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
import classicBinarySearch from "./classic-binary-search.js";

// Topic quizzes, in curriculum order
const TOPIC_QUIZZES = [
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

// Algorithm quizzes
const ALGORITHM_QUIZZES = [classicBinarySearch];

export const QUIZ_BANKS = [...TOPIC_QUIZZES, ...ALGORITHM_QUIZZES];
