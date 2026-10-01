// Date helpers for activity calendars and streaks, shared by submissions and quiz analytics.

/*
 * Convert a Date into a YYYY-MM-DD key.
 *
 * For the prototype we use UTC.
 * Later we can make this user-timezone aware.
 */
export function dateKey(date) {
  return new Date(date).toISOString().slice(0, 10);
}

export function addDays(dateString, amount) {
  const date = new Date(`${dateString}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return dateKey(date);
}

/*
 * Calculate current and longest streak from active dates.
 */
export function calculateStreak(activeDates) {
  if (!activeDates.length) {
    return {
      currentStreak: 0,
      longestStreak: 0,
    };
  }

  const dates = [...new Set(activeDates)].sort();

  const dateSet = new Set(dates);

  let longestStreak = 0;
  let currentRun = 0;

  for (let i = 0; i < dates.length; i++) {
    if (i === 0 || dates[i] === addDays(dates[i - 1], 1)) {
      currentRun += 1;
    } else {
      currentRun = 1;
    }

    longestStreak = Math.max(longestStreak, currentRun);
  }

  /*
   * Current streak is the consecutive run ending today.
   * If there was no activity today, we also allow yesterday
   * to represent the current streak.
   */
  const today = dateKey(new Date());
  const yesterday = addDays(today, -1);

  let currentStreak = 0;

  let cursor;

  if (dateSet.has(today)) {
    cursor = today;
  } else if (dateSet.has(yesterday)) {
    cursor = yesterday;
  } else {
    cursor = null;
  }

  while (cursor && dateSet.has(cursor)) {
    currentStreak += 1;
    cursor = addDays(cursor, -1);
  }

  return {
    currentStreak,
    longestStreak,
  };
}
