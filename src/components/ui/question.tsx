import CancelIcon from "@mui/icons-material/Cancel";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import { ButtonBase, Typography } from "@mui/material";

import { cn } from "#/lib/utils";

type QuestionData = { statement: string; choices: string[]; answerIndex: number; explanation: string };

/**
 * A multiple-choice question. Once answered, it marks the correct choice and the one that was picked, and explains why.
 * Choices keep the index they have in the data, whatever `order` shows them in.
 */
export default function Question(props: {
  heading: "h1" | "h2" | "h3";
  question: QuestionData;
  answer?: number;
  order?: number[];
  onAnswer: (index: number) => void;
}) {
  const { answer, question } = props;
  const answered = answer !== undefined;
  const order = props.order ?? [...question.choices.keys()];

  return (
    <div>
      <Typography className={"text-2xl leading-snug font-bold text-balance"} component={props.heading}>
        {question.statement}
      </Typography>
      <ul className={"mt-5 flex flex-col gap-2"}>
        {order.map((index) => {
          const choice = question.choices[index];
          const correct = answered && index === question.answerIndex;
          const wrong = answered && index === answer && !correct;
          const Icon = correct ? CheckCircleIcon : wrong ? CancelIcon : RadioButtonUncheckedIcon;
          return (
            <li key={choice}>
              <ButtonBase
                className={cn(
                  "flex min-h-14 w-full items-start justify-start gap-3 rounded-xl border border-divider bg-ground px-4 py-3.5 text-left text-base transition duration-200 active:translate-y-0.5",
                  !answered && "hover:border-primary",
                  correct && "border-success bg-success/10",
                  wrong && "border-error bg-error/10",
                  answered && !correct && !wrong && "text-muted",
                )}
                disabled={answered}
                onClick={() => props.onAnswer(index)}
              >
                <Icon
                  key={String(answered)}
                  className={cn(
                    "shrink-0",
                    answered && "animate-pop",
                    correct ? "text-success" : wrong ? "text-error" : "text-muted",
                  )}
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
      <div aria-live={"polite"}>
        {answered && (
          <div className={"mt-5 animate-rise"}>
            <Typography className={"text-lg font-bold"}>
              {answer === question.answerIndex ? "Correct" : "Not Quite"}
            </Typography>
            <Typography className={"mt-1"} color={"textSecondary"}>
              {question.explanation}
            </Typography>
          </div>
        )}
      </div>
    </div>
  );
}
