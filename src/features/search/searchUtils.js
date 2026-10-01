export function normalizeSearchValue(value = "") {
  return String(value).trim().toLowerCase();
}

/**
 * Build the searchable list from topics (with their algorithms, see
 * src/features/topics/curriculum.js) and the problem catalog. `category` holds the topic
 * name so every kind of entry matches on it.
 */
export function buildSearchIndex(topics = [], problems = []) {
  const topicName = new Map(topics.map((topic) => [topic.id, topic.name]));

  const topicItems = topics.map((topic) => ({
    type: "topic",
    label: topic.name,
    topicId: topic.id,
    category: topic.name,
    keywords: [topic.name.toLowerCase(), topic.id],
    description: topic.description || "",
  }));

  const algorithmItems = topics.flatMap((topic) =>
    (topic.algorithms || []).map((algorithm) => ({
      type: "algorithm",
      label: algorithm.name,
      topicId: topic.id,
      algorithmId: algorithm.id,
      category: topic.name,
      keywords: [algorithm.name.toLowerCase(), algorithm.id],
      description: algorithm.description || "",
    }))
  );

  const problemItems = problems
    .filter((problem) => topicName.has(problem.topicId))
    .map((problem) => ({
      type: "problem",
      label: problem.label,
      topicId: problem.topicId,
      category: topicName.get(problem.topicId),
      keywords: [...(problem.keywords || []), ...(problem.tags || []), ...(problem.platforms || [])],
      number: problem.number,
      platforms: problem.platforms || [],
      description: problem.description || "",
    }));

  return [...topicItems, ...algorithmItems, ...problemItems];
}

export function getSearchTokens(query = "") {
  return normalizeSearchValue(query)
    .split(/\s+/)
    .filter(Boolean);
}

export function scoreSearchItem(item, query = "") {
  const normalizedQuery = normalizeSearchValue(query);
  const tokens = getSearchTokens(query);

  if (!normalizedQuery || !tokens.length) return 0;

  const label = String(item.label || "").toLowerCase();
  const category = String(item.category || "").toLowerCase();
  const haystack = [
    label,
    category,
    ...(item.keywords || []).map((keyword) => String(keyword).toLowerCase()),
    ...(item.tags || []).map((tag) => String(tag).toLowerCase()),
    ...(item.platforms || []).map((platform) => String(platform).toLowerCase()),
  ].join(" ");

  let score = 0;

  if (label.startsWith(normalizedQuery)) score += 120;
  if (category.startsWith(normalizedQuery)) score += 90;
  if (label.includes(normalizedQuery)) score += 60;
  if (category.includes(normalizedQuery)) score += 30;

  for (const token of tokens) {
    if (!token) continue;
    if (label.includes(token)) score += 25;
    if (category.includes(token)) score += 15;
    if (haystack.includes(token)) score += 10;
  }

  if (item.type === "problem") score += 15;

  return score;
}

export function rankSearchResults(searchIndex = [], query = "") {
  const normalizedQuery = normalizeSearchValue(query);
  const tokens = getSearchTokens(query);

  if (!normalizedQuery || !tokens.length) return [];

  return searchIndex
    .filter((item) => {
      const haystack = [
        String(item.label || "").toLowerCase(),
        String(item.category || "").toLowerCase(),
        ...(item.keywords || []).map((keyword) => String(keyword).toLowerCase()),
      ].join(" ");

      return tokens.every((token) => haystack.includes(token));
    })
    .map((item) => ({
      ...item,
      score: scoreSearchItem(item, query),
    }))
    .sort((left, right) => {
      const leftExactTopic = left.type !== "problem" && normalizeSearchValue(left.label) === normalizedQuery;
      const rightExactTopic = right.type !== "problem" && normalizeSearchValue(right.label) === normalizedQuery;

      if (leftExactTopic !== rightExactTopic) {
        return Number(rightExactTopic) - Number(leftExactTopic);
      }

      if (right.score !== left.score) return right.score - left.score;
      if (left.type !== right.type) return left.type === "problem" ? -1 : 1;
      return String(left.label || "").localeCompare(String(right.label || ""));
    })
    .slice(0, 10);
}
