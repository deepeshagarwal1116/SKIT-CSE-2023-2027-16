// Registry of algorithm quiz banks, keyed by algorithm id from
// src/features/topics/curriculum.js (the server tests check this). Each attempt shows
// `questionsPerAttempt` questions picked from the bank. Topic-wide exams live in ../exams.
//
// To add a quiz: copy classic-binary-search.js to <algorithm-id>.js (~15 questions) and add it below.
import classicBinarySearch from "./classic-binary-search.js";
import bubbleSort from "./bubble-sort.js";

export const QUIZ_BANKS = [classicBinarySearch, bubbleSort];
