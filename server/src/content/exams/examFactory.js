export function makeExam(topicId, title, prefix, rows) {
  return {
    topicId,
    title,
    durationMinutes: 30,
    questions: rows.map(([prompt, options, answer, explanation], index) => ({
      id: `${prefix}-${String(index + 1).padStart(2, "0")}`,
      prompt,
      options,
      answer,
      explanation,
    })),
  };
}
