import { Button, Card, CardActions, CardContent, CardMedia, Typography } from "@mui/material";

export default function ResourceItem(props: { name: string; description: string; url: string; imageUrl: string }) {
  return (
    <Card className={"flex flex-col"}>
      <CardMedia className={"h-[150px]"} image={props.imageUrl} role={"presentation"} />
      <CardContent className={"flex-1"}>
        <Typography className={"text-2xl"} component={"h2"} gutterBottom>
          {props.name}
        </Typography>
        <Typography color={"textSecondary"}>{props.description}</Typography>
      </CardContent>
      <CardActions>
        <Button aria-label={`Read more about ${props.name}`} target={"_blank"} rel={"noreferrer"} href={props.url}>
          Read More
        </Button>
      </CardActions>
    </Card>
  );
}
