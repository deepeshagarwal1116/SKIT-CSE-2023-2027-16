export function normalizeSearchValue(value = "") {
  return String(value).trim().toLowerCase();
}

export function buildSearchIndex(categories = [], problems = []) {
  const categoryItems = (categories || []).map((category) => ({
    type: "category",
    label: category.name,
    category: category.page,
    keywords: [category.name.toLowerCase()],
    description: category.description || "",
  }));

  const problemItems = (problems || [])
    .map((problem) => ({
      type: "problem",
      label: problem.label,
      category: problem.category,
      subpage: problem.subpage,
      keywords: [...(problem.keywords || []), ...(problem.tags || []), ...(problem.platforms || [])],
      number: problem.number,
      platforms: problem.platforms || [],
      description: problem.description || "",
    }))
    .filter((problem) => problem.category && problem.subpage);

  return [...categoryItems, ...problemItems];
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
      const leftExactCategory = left.type === "category" && normalizeSearchValue(left.label) === normalizedQuery;
      const rightExactCategory = right.type === "category" && normalizeSearchValue(right.label) === normalizedQuery;

      if (leftExactCategory !== rightExactCategory) {
        return Number(rightExactCategory) - Number(leftExactCategory);
      }

      if (right.score !== left.score) return right.score - left.score;
      if (left.type !== right.type) return left.type === "problem" ? -1 : 1;
      return String(left.label || "").localeCompare(String(right.label || ""));
    })
    .slice(0, 10);
}
