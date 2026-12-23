import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import { Card, CardActionArea, Typography } from "@mui/material";

export default function ResourceItem(props: { name: string; description: string; url: string }) {
  return (
    <Card className={"rounded-2xl border border-divider"} component={"li"}>
      <CardActionArea className={"flex items-start gap-4 p-5"} href={props.url} rel={"noreferrer"} target={"_blank"}>
        <div className={"min-w-0 flex-1"}>
          <Typography className={"text-lg font-bold"} component={"h2"}>
            {props.name}
          </Typography>
          <Typography className={"mt-1"} color={"textSecondary"}>
            {props.description}
          </Typography>
          <Typography className={"mt-3 text-sm text-primary"}>
            {new URL(props.url).hostname.replace("www.", "")}
            <span className={"sr-only"}> (opens in a new tab)</span>
          </Typography>
        </div>
        <OpenInNewIcon className={"mt-1 text-muted"} fontSize={"small"} aria-hidden />
      </CardActionArea>
    </Card>
  );
}
