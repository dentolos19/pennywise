import lessons from "#/data/lessons.json";
import { getPassedLessonsAction } from "#/lib/functions/rewards";
import { useLoad } from "#/lib/use-load";

import LessonItem from "./lesson-item";

export default function LessonsTab() {
  // The lessons work without knowing which are passed, so a failure only leaves the marks out.
  const passed = useLoad(getPassedLessonsAction);

  return (
    <ul className={"grid gap-4 sm:grid-cols-2 lg:grid-cols-3"}>
      {lessons.map((lesson) => (
        <LessonItem key={lesson.id} lesson={lesson} passed={passed.data?.find((item) => item.id === lesson.id)} />
      ))}
    </ul>
  );
}
