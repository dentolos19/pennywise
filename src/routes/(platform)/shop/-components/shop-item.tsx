import { Button, Card, CardActions, CardContent, CardMedia, Chip, Typography } from "@mui/material";

import { useAuth } from "#/components/contexts/auth-context";
import { useToast } from "#/components/contexts/toast-context";
import Form from "#/components/ui/form";
import { redeemItemAction } from "#/lib/functions/rewards";

export default function ShopItem(props: { name: string; description?: string; points: number; imageUrl: string }) {
  const auth = useAuth();
  const toast = useToast();

  const handleRedeem = async () => {
    if (!auth.user) return;
    try {
      await redeemItemAction({ data: props.name });
      await auth.refresh();
      toast.show({
        message: "Demo redemption complete. Points were deducted; no item or email will be delivered.",
        severity: "success",
      });
    } catch {
      toast.show({ message: "Unable to redeem this item. Check your points and try again.", severity: "error" });
    }
  };

  return (
    <Card>
      <Form className={"flex h-full flex-col"} onSubmit={handleRedeem}>
        {(pending) => (
          <>
            <CardMedia className={"h-[150px]"} image={props.imageUrl} role={"presentation"} />
            <CardContent className={"flex-1"}>
              <Typography className={"text-2xl"} component={"h2"} gutterBottom>
                {props.name}
              </Typography>
              <Typography color={"textSecondary"}>{props.description}</Typography>
            </CardContent>
            <CardActions>
              <Button aria-label={`Redeem ${props.name}`} type={"submit"} loading={pending}>
                Redeem
              </Button>
              <Chip label={`${props.points} Points`} />
            </CardActions>
          </>
        )}
      </Form>
    </Card>
  );
}
