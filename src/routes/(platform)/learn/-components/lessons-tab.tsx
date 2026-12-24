import { Skeleton, Typography } from "@mui/material";

import { useLoad } from "#/hooks/use-load";
import lessons from "#/lib/data/lessons.json";
import { getPassedLessonsAction } from "#/lib/functions/rewards";
import { nextLesson } from "#/lib/lessons";

import FeaturedLesson from "./featured-lesson";
import LessonItem from "./lesson-item";

export default function LessonsTab() {
  // The lessons work without knowing which are passed, so a failure only leaves the marks and the next lesson out.
  const { data: passed, loading } = useLoad(getPassedLessonsAction);
  const next = passed && nextLesson(lessons, passed);
  const others = lessons.filter((lesson) => lesson !== next);

  if (loading) return <Skeleton className={"rounded-2xl"} variant={"rectangular"} height={288} aria-hidden />;

  return (
    <>
      {next && (
        <section className={"mb-8"}>
          <Typography className={"mb-3 text-xl font-bold"} component={"h2"}>
            {passed.length === 0 ? "Start Here" : "Up Next"}
          </Typography>
          <FeaturedLesson lesson={next} />
        </section>
      )}
      <section>
        <Typography className={"mb-3 text-xl font-bold"} component={"h2"}>
          {next ? "More Lessons" : "All Lessons"}
        </Typography>
        {passed && !next && (
          <Typography className={"-mt-2 mb-4"} color={"textSecondary"}>
            You have earned every lesson's points today. Practice any of them, or come back tomorrow.
          </Typography>
        )}
        <ul className={next ? "grid gap-4 sm:grid-cols-2" : "grid gap-4 sm:grid-cols-2 lg:grid-cols-3"}>
          {others.map((lesson) => (
            <LessonItem key={lesson.id} lesson={lesson} passed={passed?.find((item) => item.id === lesson.id)} />
          ))}
        </ul>
      </section>
    </>
  );
}
