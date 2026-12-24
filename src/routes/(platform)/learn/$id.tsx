import CancelIcon from "@mui/icons-material/Cancel";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CloseIcon from "@mui/icons-material/Close";
import { Alert, Button, Typography } from "@mui/material";
import { createFileRoute } from "@tanstack/react-router";
import { type ReactNode, useEffect, useEffectEvent, useRef, useState } from "react";

import { useAuth } from "#/components/contexts/auth-context";
import NotFound from "#/components/not-found";
import { ButtonLink, IconButtonLink } from "#/components/ui/links";
import { Page } from "#/components/ui/page";
import Points from "#/components/ui/points";
import Question from "#/components/ui/question";
import lessons from "#/data/lessons.json";
import { completeLessonAction, getPassedLessonsAction } from "#/lib/functions/rewards";
import { formatPoints } from "#/lib/money";
import { shuffle } from "#/lib/shuffle";
import { useLoad } from "#/lib/use-load";
import { cn } from "#/lib/utils";

const find = (id: string) => lessons.find((lesson) => lesson.id === id);

export const Route = createFileRoute("/(platform)/learn/$id")({
  head: ({ params }) => ({ meta: [{ title: `${find(params.id)?.name ?? "Page Not Found"} | Pennywise` }] }),
  component: LessonPage,
});

function LessonPage() {
  const { id } = Route.useParams();
  const lesson = find(id);
  return lesson ? <Quiz key={id} lesson={lesson} /> : <NotFound />;
}

type Lesson = (typeof lessons)[number];

/** A new order for each question's choices, so an attempt cannot be passed by remembering positions. */
const mix = (lesson: Lesson) => lesson.questions.map((question) => shuffle([...question.choices.keys()]));

function Quiz({ lesson }: { lesson: Lesson }) {
  const [phase, setPhase] = useState<"start" | "questions" | "end">("start");
  const [answers, setAnswers] = useState<number[]>([]);
  const [index, setIndex] = useState(0);
  const [orders, setOrders] = useState(() => mix(lesson));

  const handleNext = () => {
    if (index === lesson.questions.length - 1) setPhase("end");
    else setIndex(index + 1);
  };

  const handleReset = () => {
    setPhase("questions");
    setAnswers([]);
    setOrders(mix(lesson));
    setIndex(0);
  };

  if (phase === "start") return <Start lesson={lesson} onStart={() => setPhase("questions")} />;
  if (phase === "end") return <Result lesson={lesson} answers={answers} onReset={handleReset} />;

  const question = lesson.questions[index];
  const answer = answers.at(index);

  return (
    <Panel>
      <div className={"mb-6"}>
        <div className={"-mt-2 -mr-2 mb-1 flex items-center justify-between gap-4"}>
          <Typography className={"text-sm"} color={"textSecondary"}>
            {lesson.name}, question {index + 1} of {lesson.questions.length}
          </Typography>
          <IconButtonLink aria-label={"Leave lesson"} className={"text-muted"} to={"/learn"}>
            <CloseIcon />
          </IconButtonLink>
        </div>
        <div className={"flex gap-1.5"} aria-hidden>
          {lesson.questions.map((item, position) => (
            <span
              key={item.statement}
              className={cn(
                "h-1.5 flex-1 rounded-full bg-track",
                position === index && "bg-primary",
                position < answers.length && (answers[position] === item.answerIndex ? "bg-success" : "bg-error"),
              )}
            />
          ))}
        </div>
      </div>
      <Question
        key={index}
        heading={"h1"}
        question={question}
        answer={answer}
        order={orders[index]}
        onAnswer={(choice) => setAnswers((current) => (current.length === index ? [...current, choice] : current))}
      />
      {answer !== undefined && (
        <Button className={"mt-6 max-sm:w-full"} variant={"contained"} onClick={handleNext} autoFocus>
          {index === lesson.questions.length - 1 ? "See Results" : "Next Question"}
        </Button>
      )}
    </Panel>
  );
}

/** Starts at the top of the page, so the choices stay in place when an answer adds its explanation below them. */
function Panel(props: { children: ReactNode }) {
  return (
    <Page className={"max-w-2xl"}>
      <div className={"rounded-2xl border border-divider bg-surface p-5 sm:p-8"}>{props.children}</div>
    </Page>
  );
}

function Start(props: { lesson: Lesson; onStart: () => void }) {
  const { lesson } = props;
  const passed = useLoad(getPassedLessonsAction).data?.find((item) => item.id === lesson.id);

  return (
    <Page className={"max-w-2xl"}>
      <div className={"overflow-hidden rounded-2xl border border-divider bg-surface"}>
        <img className={"h-44 w-full object-cover sm:h-56"} src={lesson.imageUrl} alt={""} />
        <div className={"p-5 sm:p-8"}>
          <Typography className={"text-3xl font-bold tracking-tight"} component={"h1"}>
            {lesson.name}
          </Typography>
          <Typography className={"mt-2"} color={"textSecondary"}>
            {lesson.description}
          </Typography>
          <Typography className={"mt-6"} component={"div"}>
            {passed?.earnedToday ? (
              "You already earned this lesson's points today. You can still practice."
            ) : (
              <>
                Answer all {lesson.questions.length} questions correctly to earn <Points value={lesson.points} />.
              </>
            )}
          </Typography>
          <div className={"mt-6 flex flex-wrap gap-2"}>
            <Button className={"max-sm:w-full"} variant={"contained"} onClick={props.onStart}>
              Begin
            </Button>
            <ButtonLink className={"max-sm:w-full"} color={"inherit"} to={"/learn"}>
              All Lessons
            </ButtonLink>
          </div>
        </div>
      </div>
    </Page>
  );
}

function Result(props: { lesson: Lesson; answers: number[]; onReset: () => void }) {
  const { answers, lesson } = props;
  const auth = useAuth();
  const [reward, setReward] = useState<{ status: "pending" | "failed" | "done"; earned?: number }>({
    status: "pending",
  });
  const heading = useRef<HTMLHeadingElement>(null);
  const submitted = useRef(false);

  const missed = lesson.questions
    .map((question, index) => ({ answer: answers[index], question }))
    .filter(({ answer, question }) => answer !== question.answerIndex);
  const passed = missed.length === 0;
  const next = lessons.at(lessons.indexOf(lesson) + 1);

  const submit = async () => {
    setReward({ status: "pending" });
    try {
      const { earned } = await completeLessonAction({ data: { id: lesson.id, answers } });
      setReward({ status: "done", earned });
      if (earned) void auth.refresh();
    } catch {
      setReward({ status: "failed" });
    }
  };

  const finish = useEffectEvent(() => {
    heading.current?.focus();
    if (!passed || submitted.current) return;
    submitted.current = true;
    void submit();
  });

  useEffect(() => finish(), []);

  return (
    <Panel>
      {passed && <img className={"mb-4 size-20"} src={"/android-chrome-192x192.png"} width={80} height={80} alt={""} />}
      <Typography
        ref={heading}
        className={"text-3xl font-bold tracking-tight outline-none"}
        component={"h1"}
        tabIndex={-1}
      >
        {passed ? "You Passed!" : "Not Quite"}
      </Typography>
      <Typography className={"mt-2 text-lg"} color={"textSecondary"}>
        You answered {lesson.questions.length - missed.length} of {lesson.questions.length} questions correctly.
      </Typography>
      {passed ? (
        <div className={"mt-6"} aria-live={"polite"}>
          {reward.status === "failed" ? (
            <Alert
              severity={"error"}
              variant={"outlined"}
              action={
                <Button color={"inherit"} onClick={() => void submit()}>
                  Try Again
                </Button>
              }
            >
              Your points were not added.
            </Alert>
          ) : (
            <Typography className={"text-lg"} component={"div"}>
              {reward.status === "pending" ? (
                "Adding your points..."
              ) : reward.earned ? (
                <>
                  <span className={"block text-base text-muted"}>You earned</span>
                  <Points
                    className={"mt-1 gap-2 text-4xl font-extrabold tracking-tight sm:text-5xl [&_svg]:text-[1em]"}
                    value={reward.earned}
                  />
                </>
              ) : (
                `You already earned ${formatPoints(lesson.points)} from this lesson today. Come back tomorrow to earn them again.`
              )}
            </Typography>
          )}
        </div>
      ) : (
        <section className={"mt-6"}>
          <Typography className={"text-lg font-semibold"} component={"h2"}>
            Review What You Missed
          </Typography>
          <ul className={"mt-2 divide-y divide-divider"}>
            {missed.map(({ answer, question }) => (
              <li key={question.statement} className={"py-4"}>
                <Typography className={"font-medium"}>{question.statement}</Typography>
                <Typography className={"mt-2 flex items-start gap-2"} color={"textSecondary"}>
                  <CancelIcon className={"mt-0.5 text-error"} fontSize={"small"} titleAccess={"Your answer"} />
                  {question.choices[answer]}
                </Typography>
                <Typography className={"mt-1 flex items-start gap-2"}>
                  <CheckCircleIcon
                    className={"mt-0.5 text-success"}
                    fontSize={"small"}
                    titleAccess={"Correct answer"}
                  />
                  {question.choices[question.answerIndex]}
                </Typography>
                <Typography className={"mt-2"} color={"textSecondary"}>
                  {question.explanation}
                </Typography>
              </li>
            ))}
          </ul>
        </section>
      )}
      <div className={"mt-8 flex flex-wrap gap-2"}>
        {passed ? (
          <>
            {next && (
              <ButtonLink className={"max-sm:w-full"} variant={"contained"} to={"/learn/$id"} params={{ id: next.id }}>
                Next: {next.name}
              </ButtonLink>
            )}
            <ButtonLink
              className={"max-sm:w-full"}
              color={next ? "inherit" : "primary"}
              variant={next ? "text" : "contained"}
              to={"/learn"}
            >
              All Lessons
            </ButtonLink>
            <ButtonLink className={"max-sm:w-full"} color={"inherit"} to={"/shop"}>
              Go to Shop
            </ButtonLink>
          </>
        ) : (
          <>
            <Button className={"max-sm:w-full"} variant={"contained"} onClick={props.onReset}>
              Try Again
            </Button>
            <ButtonLink className={"max-sm:w-full"} color={"inherit"} to={"/learn"}>
              All Lessons
            </ButtonLink>
          </>
        )}
      </div>
    </Panel>
  );
}
