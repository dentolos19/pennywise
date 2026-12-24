import LocalCafeIcon from "@mui/icons-material/LocalCafe";
import LocalMoviesIcon from "@mui/icons-material/LocalMovies";
import LocalTaxiIcon from "@mui/icons-material/LocalTaxi";
import LunchDiningIcon from "@mui/icons-material/LunchDining";
import SavingsIcon from "@mui/icons-material/Savings";
import SportsEsportsIcon from "@mui/icons-material/SportsEsports";
import { ButtonBase, Link, Typography } from "@mui/material";
import { useState } from "react";

import { cn } from "#/lib/utils";

const ALLOWANCE = 100;

const choices = [
  { icon: LocalCafeIcon, name: "Bubble Tea", price: 6, note: "One a week adds up to about $26 a month." },
  { icon: LunchDiningIcon, name: "Burger Meal", price: 9, note: "Two a week come to about $78 a month." },
  { icon: LocalMoviesIcon, name: "Movie", price: 12, note: "Fine once a month. Every week, it is about $52." },
  { icon: LocalTaxiIcon, name: "Ride Home", price: 15, note: "The bus takes longer, but it leaves you most of this." },
  { icon: SportsEsportsIcon, name: "New Game", price: 30, note: "That is almost a third of the month on one thing." },
  {
    icon: SavingsIcon,
    name: "Savings",
    price: 20,
    note: "Do this every month and you have $240 in a year.",
    kept: true,
  },
];

/** A month's pocket money as 100 coins, one for each dollar. Spent coins empty out, and saved ones turn white. */
export default function PocketMoney() {
  const [picked, setPicked] = useState<(typeof choices)[number][]>([]);
  const saved = picked.filter((choice) => choice.kept).reduce((total, choice) => total + choice.price, 0);
  const left = ALLOWANCE - picked.reduce((total, choice) => total + choice.price, 0);
  const note = picked.at(-1)?.note ?? "It is the first of the month, and you have $100. Tap what you would buy.";

  return (
    <section
      aria-label={"Try spending $100"}
      className={"rounded-2xl border border-divider bg-surface p-4 sm:p-7 lg:p-8"}
    >
      <div className={"flex items-end justify-between gap-4"}>
        <div className={"flex items-end gap-4"}>
          <img
            className={"-mt-32 size-32 max-sm:hidden lg:-mt-44 lg:size-44"}
            src={"/raccoon.png"}
            width={176}
            height={176}
            alt={""}
          />
          <Typography className={"max-w-md text-lg sm:pb-1 sm:text-xl"} aria-live={"polite"}>
            <span key={picked.length} className={"block animate-rise"}>
              {note}
            </span>
            {picked.length > 0 && (
              <Link className={"text-base"} component={"button"} onClick={() => setPicked([])}>
                Start the Month Over
              </Link>
            )}
          </Typography>
        </div>
        <Typography
          className={"shrink-0 text-right text-5xl font-extrabold tabular-nums sm:text-6xl"}
          component={"div"}
        >
          ${left}
          <span className={"block text-base font-medium text-muted"}>{saved ? `left, $${saved} saved` : "left"}</span>
        </Typography>
      </div>
      <div className={"mt-6 grid grid-cols-20 gap-1 sm:grid-cols-25 sm:gap-2"} aria-hidden>
        {Array.from({ length: ALLOWANCE }, (_, index) => {
          const spent = index >= saved + left;
          const distance = spent ? index - saved - left : Math.max(0, index - saved + 20);
          return (
            <span
              // biome-ignore lint/suspicious/noArrayIndexKey: The coins never change order.
              key={index}
              className={"aspect-square animate-coin"}
              style={{ animationDelay: `${index * 6}ms` }}
            >
              <span
                className={cn(
                  "flex size-full items-center justify-center rounded-full border-2 text-[clamp(0.5rem,1.4vw,1rem)] font-extrabold transition duration-300 ease-out",
                  spent
                    ? "scale-75 border-divider bg-transparent text-transparent"
                    : index < saved
                      ? "border-muted bg-white text-ground"
                      : "border-[#5b9bd0] bg-primary text-[#2b6595]",
                )}
                style={{ transitionDelay: `${Math.min(distance, 30) * 12}ms` }}
              >
                $
              </span>
            </span>
          );
        })}
      </div>
      <div className={"mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6"}>
        {choices.map((choice) => (
          <ButtonBase
            key={choice.name}
            className={cn(
              "min-h-14 justify-start gap-3 rounded-xl border border-divider bg-ground px-3 py-2.5 text-left transition duration-150 active:translate-y-0.5",
              choice.price > left ? "opacity-45" : "hover:border-primary",
            )}
            disabled={choice.price > left}
            onClick={() => setPicked([...picked, choice])}
          >
            <choice.icon className={"text-primary"} aria-hidden />
            <span>
              <span className={"block leading-tight font-semibold"}>{choice.name}</span>
              <span className={"block text-sm text-muted tabular-nums"}>${choice.price}</span>
            </span>
          </ButtonBase>
        ))}
      </div>
    </section>
  );
}
