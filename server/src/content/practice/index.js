// Registry of practice question lists, one file per topic (topic ids from
// src/features/topics/curriculum.js). Topics without a file simply have no questions yet.
// To add questions for a topic: copy binary-search.js to <topic-id>.js and add it below.
import binarySearch from "./binary-search.js";
import sorting from "./sorting.js";
import arrays from "./arrays.js";
import linkedList from "./linked-list.js";
import trees from "./trees.js";
import hashing from "./hashing.js";
import stack from "./stack.js";
import graphs from "./graphs.js";
import dynamicProgramming from "./dynamic-programming.js";
import recursion from "./recursion.js";
import heaps from "./heaps.js";
import searching from "./searching.js";
import backtracking from "./backtracking.js";
import pathfinding from "./pathfinding.js";

export const PRACTICE_TOPICS = [binarySearch, sorting, arrays, linkedList, trees, hashing, stack, graphs, dynamicProgramming, recursion, heaps, searching, backtracking, pathfinding];
