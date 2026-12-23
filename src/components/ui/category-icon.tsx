import CardGiftcardIcon from "@mui/icons-material/CardGiftcard";
import DirectionsBusIcon from "@mui/icons-material/DirectionsBus";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import ReceiptIcon from "@mui/icons-material/Receipt";
import RestaurantIcon from "@mui/icons-material/Restaurant";
import SchoolIcon from "@mui/icons-material/School";
import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";
import SportsEsportsIcon from "@mui/icons-material/SportsEsports";

import type { Category } from "#/lib/categories";

const icons = {
  Food: RestaurantIcon,
  Transport: DirectionsBusIcon,
  Shopping: ShoppingBagIcon,
  Fun: SportsEsportsIcon,
  School: SchoolIcon,
  Bills: ReceiptIcon,
  Gifts: CardGiftcardIcon,
  Other: MoreHorizIcon,
} satisfies Record<Category, unknown>;

export default function CategoryIcon(props: { className?: string; category: Category }) {
  const Icon = icons[props.category];
  return <Icon className={props.className} fontSize={"small"} aria-hidden />;
}
