import { Button, Card, CardMedia, LinearProgress, Typography } from "@mui/material";
import { useState } from "react";

import { useAuth } from "#/components/contexts/auth-context";
import { useToast } from "#/components/contexts/toast-context";
import ConfirmDialog from "#/components/ui/confirm-dialog";
import Points from "#/components/ui/points";
import type items from "#/data/shop.json";
import { redeemItemAction } from "#/lib/functions/rewards";
import { formatPoints } from "#/lib/money";
import { cn } from "#/lib/utils";

export default function ShopItem(props: { item: (typeof items)[number]; balance: number }) {
  const { balance, item } = props;
  const auth = useAuth();
  const toast = useToast();
  const [confirming, setConfirming] = useState(false);
  const missing = item.points - balance;

  const handleRedeem = async () => {
    try {
      await redeemItemAction({ data: item.name });
    } catch {
      toast.show({ message: "Unable to redeem this item. Check your points and try again.", severity: "error" });
      return;
    }
    void auth.refresh().catch(() => undefined);
    toast.show({
      message: `${formatPoints(item.points)} deducted. This is a demo, so nothing will be delivered.`,
      severity: "success",
    });
  };

  return (
    <Card className={"flex rounded-2xl border border-divider sm:flex-col"} component={"li"}>
      <CardMedia
        className={cn(
          "w-24 shrink-0 sm:h-40 sm:w-full",
          item.imageUrl === "/assets/voucher.jpg" && "bg-[#fdfdf8] object-contain p-2",
        )}
        component={"img"}
        image={item.imageUrl}
        loading={"lazy"}
        alt={""}
      />
      <div className={"flex min-w-0 flex-1 flex-col p-4 sm:p-5"}>
        <Typography className={"text-lg leading-snug font-bold sm:text-xl"} component={"h2"}>
          {item.name}
        </Typography>
        <Typography className={"mt-1 mb-3 flex-1 max-sm:text-sm sm:mb-5"} color={"textSecondary"}>
          {item.description}
        </Typography>
        <div className={"flex min-h-11 flex-wrap items-center justify-between gap-x-2 gap-y-2"}>
          <Points value={item.points} />
          {missing > 0 ? (
            <div className={"w-full sm:w-32 sm:text-right"}>
              <LinearProgress
                aria-hidden
                className={"h-1.5 rounded-full bg-track [&>.MuiLinearProgress-bar]:bg-coin"}
                variant={"determinate"}
                value={(Math.max(balance, 0) / item.points) * 100}
              />
              <Typography className={"mt-1.5 text-sm tabular-nums"} color={"textSecondary"}>
                {missing.toLocaleString("en-US")} to go
              </Typography>
            </div>
          ) : (
            <Button aria-label={`Redeem ${item.name}`} variant={"contained"} onClick={() => setConfirming(true)}>
              Redeem
            </Button>
          )}
        </div>
      </div>
      <ConfirmDialog
        open={confirming}
        title={`Redeem ${item.name}?`}
        message={`This deducts ${formatPoints(item.points)} and leaves you with ${formatPoints(Math.max(-missing, 0))}. This is a demo, so nothing will be delivered.`}
        confirmLabel={"Redeem"}
        onConfirm={handleRedeem}
        onClose={() => setConfirming(false)}
      />
    </Card>
  );
}
