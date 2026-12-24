import ForumIcon from "@mui/icons-material/Forum";
import MessageIcon from "@mui/icons-material/Message";
import SavingsIcon from "@mui/icons-material/Savings";
import { Typography } from "@mui/material";
import { createFileRoute } from "@tanstack/react-router";

import { ButtonLink } from "#/components/ui/links";
import Points from "#/components/ui/points";
import { useAuth } from "#/hooks/use-auth";
import rewards from "#/lib/data/shop.json";
import { homeHead } from "#/lib/seo";

import PocketMoney from "./-components/pocket-money";
import SampleLesson from "./-components/sample-lesson";

export const Route = createFileRoute("/(public)/")({
  component: Page,
  head: homeHead,
});

// One reward for each photo.
const shelf = rewards.filter(
  (reward, index) => rewards.findIndex((other) => other.imageUrl === reward.imageUrl) === index,
);

const features = [
  {
    icon: SavingsIcon,
    name: "Budgeting",
    description: "Record what you spend, sort it into categories, and see what is left of your monthly budget.",
  },
  { icon: ForumIcon, name: "Community", description: "Share what works for you and read what others are trying." },
  { icon: MessageIcon, name: "Assistance", description: "Ask an AI assistant to explain a money term in plain words." },
];

function Page() {
  const auth = useAuth();

  return (
    <div className={"mx-auto w-full max-w-6xl px-4 pb-20 md:px-8"}>
      <section className={"pt-8 lg:pt-14"}>
        <Typography
          className={"text-[clamp(3rem,8.6vw,6.5rem)] leading-none font-extrabold tracking-tighter text-balance"}
          component={"h1"}
        >
          Learn how money works
        </Typography>
        <div className={"mt-6 flex flex-wrap items-center justify-between gap-x-10 gap-y-6 sm:mb-20 lg:mb-22"}>
          <Typography className={"max-w-lg text-lg sm:text-xl"} color={"textSecondary"}>
            Pennywise teaches teenagers about money with short lessons, and helps them see where their own goes.
          </Typography>
          <ButtonLink size={"large"} state={{ signUp: true }} to={"/learn"} variant={"contained"}>
            {auth.user ? "Continue Learning" : "Get Started"}
          </ButtonLink>
        </div>
        <div className={"max-sm:mt-8"}>
          <PocketMoney />
        </div>
      </section>
      <div className={"mt-20 lg:mt-28"}>
        <SampleLesson />
      </div>
      <section className={"mt-20 lg:mt-28"}>
        <Typography className={"text-3xl font-bold tracking-tight text-balance sm:text-4xl"} component={"h2"}>
          Pass a lesson, earn points
        </Typography>
        <Typography className={"mt-3 max-w-xl text-lg"} color={"textSecondary"}>
          Save them up or spend them in the shop. The rewards are examples, so nothing is sent to you.
        </Typography>
        <ul className={"-mx-4 mt-8 flex snap-x scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:px-0"}>
          {shelf.map((reward) => (
            <li key={reward.name} className={"w-44 shrink-0 snap-start md:w-auto md:flex-1"}>
              <img
                className={"aspect-4/5 w-full rounded-2xl object-cover"}
                src={reward.imageUrl}
                width={208}
                height={260}
                loading={"lazy"}
                alt={""}
              />
              <Typography className={"mt-3 leading-snug font-semibold"} component={"h3"}>
                {reward.name}
              </Typography>
              <Points className={"mt-1 text-sm text-muted"} value={reward.points} />
            </li>
          ))}
        </ul>
      </section>
      <ul className={"mt-20 grid gap-x-10 gap-y-8 border-t border-divider pt-10 sm:grid-cols-3 lg:mt-28"}>
        {features.map(({ icon: Icon, name, description }) => (
          <li key={name}>
            <Typography className={"flex items-center gap-2.5 text-lg font-semibold"} component={"h2"}>
              <Icon className={"text-primary"} aria-hidden />
              {name}
            </Typography>
            <Typography className={"mt-2"} color={"textSecondary"}>
              {description}
            </Typography>
          </li>
        ))}
      </ul>
    </div>
  );
}
