import React, { useMemo } from "react";

// Past-year solved practice questions, drawn month by month like the LeetCode submission
// calendar. Quizzes and exams do not count here.

const LEVELS = ["bg-gray-800/70", "bg-green-900", "bg-green-700", "bg-green-500", "bg-green-400"];
const level = (count) => (count === 0 ? 0 : count === 1 ? 1 : count === 2 ? 2 : count <= 4 ? 3 : 4);

function groupByMonth(calendar) {
  const months = [];
  for (const day of calendar) {
    const key = day.date.slice(0, 7);
    if (months.at(-1)?.key !== key) months.push({ key, days: [] });
    months.at(-1).days.push(day);
  }
  return months;
}

const monthName = (key) => new Date(`${key}-01T00:00:00Z`).toLocaleString("en-US", { month: "short", timeZone: "UTC" });
const weekday = (date) => new Date(`${date}T00:00:00Z`).getUTCDay();

export default function ActivityHeatmap({ activity }) {
  const months = useMemo(() => groupByMonth(activity.calendar), [activity.calendar]);

  return (
    <div className="rounded-3xl border border-gray-800 bg-gray-900/60 p-6">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
        <p className="text-gray-300">
          <span className="text-xl font-bold text-gray-200">{activity.solvedInYear}</span> questions solved in the past one year
        </p>
        <p className="text-sm text-gray-500">
          Total active days: <span className="text-gray-300">{activity.activeDays}</span>
          <span className="mx-3">Max streak: <span className="text-gray-300">{activity.maxStreak}</span></span>
          Current: <span className="text-gray-300">{activity.currentStreak}</span>
        </p>
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="flex min-w-max gap-2">
          {months.map(({ key, days }) => {
            const first = weekday(days[0].date);
            return (
              <div key={key} className="flex flex-col items-center gap-2">
                <div className="grid grid-flow-col grid-rows-7 gap-[3px]">
                  {days.map((d, i) => (
                    <div
                      key={d.date}
                      title={`${d.count} question${d.count === 1 ? "" : "s"} solved on ${d.date}`}
                      className={`h-[10px] w-[10px] rounded-[2px] ${LEVELS[level(d.count)]}`}
                      style={{ gridRow: weekday(d.date) + 1, gridColumn: Math.floor((first + i) / 7) + 1 }}
                    />
                  ))}
                </div>
                <span className="text-xs text-gray-500">{monthName(key)}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
