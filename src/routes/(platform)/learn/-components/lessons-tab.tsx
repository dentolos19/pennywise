import { Box } from "@mui/material";

import lessons from "#/data/lessons.json";

import LessonItem from "./lesson-item";

export default function LessonsTab() {
  return (
    <Box className={"grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-3"}>
      {lessons.map((lesson) => (
        <LessonItem
          key={lesson.id}
          id={lesson.id}
          name={lesson.name}
          description={lesson.description}
          points={lesson.points}
          imageUrl={lesson.imageUrl}
        />
      ))}
    </Box>
  );
}
