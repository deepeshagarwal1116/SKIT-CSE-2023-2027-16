export const CODE = {
  1: "int hashKey(int key) {",
  2: "  return key % table.size();",
  3: "}",
  4: "bool insert(int key) {",
  5: "  int index = hashKey(key);",
  6: "  do {",
  7: "    if (table[index] == EMPTY)",
  8: "      { table[index] = key; return true; }",
  9: "    if (table[index] == key) return false;",
  10: "    index = (index + 1) % table.size();",
  11: "  } while (index != hashKey(key));",
  12: "  return false;",
  13: "}",
};

const capacity = 7;
const DELETED = "DEL";

export function hashTableSteps(operation, key, previousTable) {
  const table = previousTable.map((entry) => entry ?? null);
  const base = ((key % capacity) + capacity) % capacity;
  const steps = [];
  let checks = 0;
  let foundIndex = null;

  const push = (line, message, extra = {}) => {
    steps.push({
      table: table.slice(), capacity, key, operation, base, checks, foundIndex,
      line, message, narration: message, ...extra,
    });
  };

  push(1, `Begin ${operation} for key ${key}. The hash index is ${key} mod ${capacity} = ${base}.`, { event: "start", activeIndex: base });

  let index = base;
  let probeCount = 0;
  do {
    checks += 1;
    push(operation === "insert" ? 5 : 6, `Probe bucket ${index}.`, { event: "probe", activeIndex: index, probeCount });

    if (operation === "search" && table[index] === key) {
      foundIndex = index;
      push(9, `Key ${key} is in bucket ${index}.`, { event: "found", activeIndex: index, probeCount });
      return steps;
    }

    if (operation === "delete" && table[index] === key) {
      foundIndex = index;
      table[index] = DELETED;
      push(10, `Key ${key} is deleted from bucket ${index}; the slot becomes a tombstone so later searches remain valid.`, { event: "delete", activeIndex: index, probeCount });
      return steps;
    }

    if (operation === "insert") {
      if (table[index] === null || table[index] === DELETED) {
        table[index] = key;
        foundIndex = index;
        push(7, `Bucket ${index} is empty, so insert key ${key} there.`, { event: "insert", activeIndex: index, probeCount });
        return steps;
      }
      if (table[index] === key) {
        foundIndex = index;
        push(9, `Key ${key} already exists in bucket ${index}; duplicate insertion is skipped.`, { event: "duplicate", activeIndex: index, probeCount });
        return steps;
      }
    }

    index = (index + 1) % capacity;
    probeCount += 1;
  } while (index !== base);

  push(operation === "search" ? 12 : 13,
    operation === "search" ? `Key ${key} was not found after checking every bucket.` : "Every bucket has been checked and the table is full.",
    { event: operation === "search" ? "not-found" : "full", activeIndex: null, probeCount });
  return steps;
}
