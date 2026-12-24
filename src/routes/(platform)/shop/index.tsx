import { createFileRoute } from "@tanstack/react-router";

import { useAuth } from "#/components/contexts/auth-context";
import { Page, PageHeader } from "#/components/ui/page";
import items from "#/data/shop.json";
import { pageHead } from "#/lib/utils";

import ShopItem from "./-components/shop-item";

export const Route = createFileRoute("/(platform)/shop/")({
  head: pageHead("Shop"),
  component: ShopPage,
});

const sorted = [...items].sort((first, second) => first.points - second.points);

function ShopPage() {
  const auth = useAuth();
  if (!auth.user) return null;
  const { points } = auth.user;

  return (
    <Page>
      <PageHeader
        title={"Shop"}
        description={
          "These rewards are examples. Redeeming one only deducts points; no item or email will be delivered."
        }
      />
      <ul className={"grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3"}>
        {sorted.map((item) => (
          <ShopItem key={item.name} item={item} balance={points} />
        ))}
      </ul>
    </Page>
  );
}
