import test from 'node:test';
import assert from 'node:assert/strict';

import { normalizeProgressInput } from '../src/routes/progress.js';
import { sanitizeProfileInput } from '../src/routes/profile.js';

test('normalizeProgressInput sanitizes user progress payloads', () => {
  const normalized = normalizeProgressInput({
    starred: ['p1', 'p2', 'p2'],
    quizScore: -5,
    completedQuizzes: ['quiz-1', 42, null],
  });

  assert.deepEqual(normalized, {
    starred: ['p1', 'p2'],
    quizScore: 0,
    completedQuizzes: ['quiz-1', '42'],
  });
});

test('normalizeProgressInput falls back to empty values', () => {
  const normalized = normalizeProgressInput(undefined);

  assert.deepEqual(normalized, {
    starred: [],
    quizScore: 0,
    completedQuizzes: [],
  });
});

test('sanitizeProfileInput trims and caps profile names', () => {
  const normalized = sanitizeProfileInput({ name: '  Alice   Smith   ' });

  assert.deepEqual(normalized, {
    name: 'Alice   Smith',
  });
});

test('sanitizeProfileInput handles missing or invalid values', () => {
  assert.deepEqual(sanitizeProfileInput(undefined), { name: '' });
  assert.deepEqual(sanitizeProfileInput({ name: 123 }), { name: '' });
});
