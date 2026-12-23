import CancelIcon from "@mui/icons-material/Cancel";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import { ButtonBase, Typography } from "@mui/material";

import { cn } from "#/lib/utils";

export type QuestionData = { statement: string; choices: string[]; answerIndex: number };

/** A multiple-choice question. Once answered, it marks the correct choice and the one that was picked. */
export default function Question(props: {
  heading: "h1" | "h2";
  question: QuestionData;
  answer?: number;
  onAnswer: (index: number) => void;
}) {
  const { answer, question } = props;
  const answered = answer !== undefined;

  return (
    <div>
      <Typography className={"text-2xl leading-snug font-bold text-balance"} component={props.heading}>
        {question.statement}
      </Typography>
      <ul className={"mt-5 flex flex-col gap-2"}>
        {question.choices.map((choice, index) => {
          const correct = answered && index === question.answerIndex;
          const wrong = answered && index === answer && !correct;
          const Icon = correct ? CheckCircleIcon : wrong ? CancelIcon : RadioButtonUncheckedIcon;
          return (
            <li key={choice}>
              <ButtonBase
                className={cn(
                  "flex min-h-14 w-full items-start justify-start gap-3 rounded-xl border border-divider bg-ground px-4 py-3.5 text-left text-base transition-colors",
                  !answered && "hover:border-primary",
                  correct && "border-success bg-success/10",
                  wrong && "border-error bg-error/10",
                  answered && !correct && !wrong && "text-muted",
                )}
                disabled={answered}
                onClick={() => props.onAnswer(index)}
              >
                <Icon
                  className={cn("shrink-0", correct ? "text-success" : wrong ? "text-error" : "text-muted")}
                  aria-hidden
                />
                <span>
                  {choice}
                  {correct && <span className={"sr-only"}> (correct answer)</span>}
                  {wrong && <span className={"sr-only"}> (your answer, incorrect)</span>}
                </span>
              </ButtonBase>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
