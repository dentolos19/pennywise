import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { Card, CardMedia, Typography } from "@mui/material";

import { CardActionAreaLink } from "#/components/ui/links";
import Points from "#/components/ui/points";
import type lessons from "#/lib/data/lessons.json";

export default function LessonItem(props: { lesson: (typeof lessons)[number]; passed?: { earnedToday: boolean } }) {
  const { lesson, passed } = props;

  return (
    <Card className={"rounded-2xl border border-divider"} component={"li"}>
      <CardActionAreaLink className={"flex h-full flex-col items-stretch"} to={"/learn/$id"} params={{ id: lesson.id }}>
        <CardMedia className={"h-40"} component={"img"} image={lesson.imageUrl} alt={""} />
        <div className={"flex flex-1 flex-col p-5"}>
          <Typography className={"text-xl font-bold"} component={"h3"}>
            {lesson.name}
          </Typography>
          <Typography className={"mt-1 mb-5 flex-1"} color={"textSecondary"}>
            {lesson.description}
          </Typography>
          <div className={"flex min-h-6 flex-wrap items-center justify-between gap-x-4 gap-y-2"}>
            <Points value={lesson.points} />
            {passed ? (
              <span className={"inline-flex items-center gap-1.5 text-sm font-medium"}>
                <CheckCircleIcon className={"text-success"} fontSize={"small"} aria-hidden />
                {passed.earnedToday ? "Earned today" : "Passed"}
              </span>
            ) : (
              <span className={"text-sm text-muted"}>{lesson.questions.length} questions</span>
            )}
          </div>
        </div>
      </CardActionAreaLink>
    </Card>
  );
}
