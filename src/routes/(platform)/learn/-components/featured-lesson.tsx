import { Typography } from "@mui/material";

import { ButtonLink } from "#/components/ui/links";
import Points from "#/components/ui/points";
import type lessons from "#/lib/data/lessons.json";

/** The one lesson to take next, larger than the rest of the list. */
export default function FeaturedLesson({ lesson }: { lesson: (typeof lessons)[number] }) {
  return (
    <article className={"grid overflow-hidden rounded-2xl border border-divider bg-surface md:grid-cols-2"}>
      <div className={"relative h-44 md:h-auto md:min-h-72"}>
        <img className={"absolute inset-0 size-full object-cover"} src={lesson.imageUrl} alt={""} />
      </div>
      <div className={"flex flex-col items-start justify-center p-5 md:p-8"}>
        <Typography className={"text-2xl font-bold tracking-tight md:text-3xl"} component={"h3"}>
          {lesson.name}
        </Typography>
        <Typography className={"mt-2"} color={"textSecondary"}>
          {lesson.description}
        </Typography>
        <div className={"mt-5 flex flex-wrap items-center gap-x-4 gap-y-1"}>
          <Points value={lesson.points} />
          <span className={"text-sm text-muted"}>{lesson.questions.length} questions</span>
        </div>
        <ButtonLink
          className={"mt-6 max-sm:w-full"}
          params={{ id: lesson.id }}
          size={"large"}
          to={"/learn/$id"}
          variant={"contained"}
        >
          Start {lesson.name}
        </ButtonLink>
      </div>
    </article>
  );
}
