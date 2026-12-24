/** The first lesson a user has not passed, or else the first whose points they can earn again today. */
export function nextLesson<T extends { id: string }>(lessons: T[], passed: { id: string; earnedToday: boolean }[]) {
  const marks = new Map(passed.map((item) => [item.id, item.earnedToday]));
  return lessons.find((lesson) => !marks.has(lesson.id)) ?? lessons.find((lesson) => !marks.get(lesson.id));
}
