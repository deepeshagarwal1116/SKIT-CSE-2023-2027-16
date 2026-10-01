// Registry of quiz question banks, keyed by algorithm id. The ids must match the algorithm
// ids in src/features/topics/curriculum.js on the frontend (the server tests check this).
//
// To add a quiz: create <algorithm-id>.js next to this file (copy classic-binary-search.js)
// and add it below.
import bfs from "./bfs.js";
import classicBinarySearch from "./classic-binary-search.js";
import floydWarshall from "./floyd-warshall.js";
import hashTable from "./hash-table.js";
import stackUsingQueues from "./stack-using-queues.js";

export const QUIZ_BANKS = [bfs, classicBinarySearch, floydWarshall, hashTable, stackUsingQueues];
