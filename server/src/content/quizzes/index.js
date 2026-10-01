// Registry of quiz question banks, keyed by topic id. The ids must match the topic ids in
// src/features/topics/topics.js on the frontend.
//
// To add a quiz: create <topic-id>.js next to this file (copy binary-search.js) and add it below.
import binarySearch from "./binary-search.js";
import dynamicProgramming from "./dynamic-programming.js";
import graphs from "./graphs.js";
import hashing from "./hashing.js";
import stack from "./stack.js";

export const QUIZ_BANKS = [binarySearch, dynamicProgramming, graphs, hashing, stack];
