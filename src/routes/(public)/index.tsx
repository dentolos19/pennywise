import ForumIcon from "@mui/icons-material/Forum";
import MessageIcon from "@mui/icons-material/Message";
import SavingsIcon from "@mui/icons-material/Savings";
import SchoolIcon from "@mui/icons-material/School";
import StorefrontIcon from "@mui/icons-material/Storefront";
import { Typography } from "@mui/material";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { ButtonLink } from "#/components/ui/links";
import Points from "#/components/ui/points";
import Question from "#/components/ui/question";
import { useAuth } from "#/hooks/use-auth";
import lessons from "#/lib/data/lessons.json";
import { homeHead } from "#/lib/seo";

export const Route = createFileRoute("/(public)/")({
  component: Page,
  head: homeHead,
});

const [lesson] = lessons;
const sample = lesson.questions[3];

const features = [
  {
    icon: SchoolIcon,
    name: "Learn",
    description: "Take short quizzes on credit, saving, and investing, and see the right answer after every question.",
  },
  {
    icon: SavingsIcon,
    name: "Budgeting",
    description: "Record what you spend, sort it into categories, and see what is left of your monthly budget.",
  },
  {
    icon: StorefrontIcon,
    name: "Shop",
    description: "Pass a lesson to earn points, then try redeeming them for example rewards.",
  },
  { icon: ForumIcon, name: "Community", description: "Share what works for you and read what others are trying." },
  { icon: MessageIcon, name: "Assistance", description: "Ask an AI assistant to explain a money term in plain words." },
];

function Page() {
  const auth = useAuth();
  const [answer, setAnswer] = useState<number>();

  return (
    <div className={"mx-auto w-full max-w-6xl px-4 pb-16 md:px-8"}>
      <section className={"grid items-start gap-x-16 gap-y-12 pt-6 pb-16 lg:min-h-[78dvh] lg:grid-cols-2 lg:pt-20"}>
        <div>
          <Typography
            className={"text-5xl leading-[1.05] font-extrabold tracking-tight text-balance sm:text-6xl lg:text-7xl"}
            component={"h1"}
          >
            Learn how money works
          </Typography>
          <Typography className={"mt-5 max-w-md text-lg"} color={"textSecondary"}>
            Pennywise teaches teenagers about money with short lessons, and helps them see where their own goes.
          </Typography>
          <ButtonLink className={"mt-8"} size={"large"} state={{ signUp: true }} to={"/learn"} variant={"contained"}>
            {auth.user ? "Continue Learning" : "Get Started"}
          </ButtonLink>
        </div>
        <section aria-label={"Sample question"} className={"rounded-2xl border border-divider bg-surface p-5 sm:p-7"}>
          <div className={"mb-5 flex items-center gap-3"}>
            <img className={"size-14"} src={"/icon-192.png"} width={56} height={56} alt={""} />
            <Typography color={"textSecondary"}>Try a question from {lesson.name}.</Typography>
          </div>
          <Question heading={"h2"} question={sample} answer={answer} onAnswer={setAnswer} />
          <div aria-live={"polite"}>
            {answer !== undefined && (
              <Typography className={"mt-5"}>
                {auth.user ? "Take" : "Sign up to take"} the whole lesson and earn <Points value={lesson.points} />.
              </Typography>
            )}
          </div>
        </section>
      </section>
      <section className={"grid gap-x-16 gap-y-8 border-t border-divider pt-12 lg:grid-cols-[1fr_2fr]"}>
        <div>
          <Typography className={"text-3xl font-bold tracking-tight text-balance"} component={"h2"}>
            What you can do
          </Typography>
          <img
            className={"mt-8 size-48 max-lg:hidden"}
            src={"/assets/money.png"}
            width={192}
            height={192}
            loading={"lazy"}
            alt={""}
          />
        </div>
        <ul className={"grid gap-x-10 gap-y-8 sm:grid-cols-2"}>
          {features.map(({ icon: Icon, name, description }) => (
            <li key={name} className={"flex gap-4"}>
              <Icon className={"mt-0.5 text-primary"} aria-hidden />
              <div>
                <Typography className={"text-lg font-semibold"} component={"h3"}>
                  {name}
                </Typography>
                <Typography className={"mt-1"} color={"textSecondary"}>
                  {description}
                </Typography>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
