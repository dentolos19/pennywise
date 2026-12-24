import { ButtonBase, Typography } from "@mui/material";
import { useState } from "react";

import Points from "#/components/ui/points";
import Question from "#/components/ui/question";
import lessons from "#/lib/data/lessons.json";
import { cn } from "#/lib/utils";

// The question to show from each lesson.
const samples = [3, 0, 1];

/** The lessons, with one question to try from the chosen one. */
export default function SampleLesson() {
  const [selected, setSelected] = useState(0);
  const [answer, setAnswer] = useState<number>();
  const lesson = lessons[selected];

  const handleSelect = (index: number) => {
    setSelected(index);
    setAnswer(undefined);
  };

  return (
    <section className={"grid items-start gap-x-16 gap-y-8 lg:grid-cols-[2fr_3fr]"}>
      <div>
        <Typography className={"text-3xl font-bold tracking-tight text-balance sm:text-4xl"} component={"h2"}>
          Five questions a lesson
        </Typography>
        <Typography className={"mt-3 max-w-md text-lg"} color={"textSecondary"}>
          You see the right answer after each one, and why it is right. Pick a lesson and try one.
        </Typography>
        <ul className={"mt-6 flex flex-col gap-2"}>
          {lessons.map((item, index) => (
            <li key={item.id}>
              <ButtonBase
                aria-pressed={index === selected}
                className={cn(
                  "w-full justify-start gap-4 rounded-xl border p-2 text-left transition-colors duration-200",
                  index === selected ? "border-primary bg-primary/10" : "border-transparent hover:bg-surface",
                )}
                onClick={() => handleSelect(index)}
              >
                <img
                  className={"h-16 w-24 shrink-0 rounded-lg object-cover"}
                  src={item.imageUrl}
                  width={96}
                  height={64}
                  loading={"lazy"}
                  alt={""}
                />
                <span>
                  <span className={"block text-lg leading-tight font-semibold"}>{item.name}</span>
                  <Points className={"mt-1 text-sm text-muted"} value={item.points} />
                </span>
              </ButtonBase>
            </li>
          ))}
        </ul>
      </div>
      <div className={"rounded-2xl border border-divider bg-surface p-5 sm:p-7"}>
        <div key={lesson.id} className={"animate-rise"}>
          <Question
            heading={"h3"}
            question={lesson.questions[samples[selected]]}
            answer={answer}
            onAnswer={setAnswer}
          />
        </div>
      </div>
    </section>
  );
}
