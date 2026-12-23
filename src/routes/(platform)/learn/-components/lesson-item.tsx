import { Card, CardActions, CardContent, CardMedia, Chip, Typography } from "@mui/material";

import { ButtonLink } from "#/components/ui/links";

export default function LessonItem(props: {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  points: number;
}) {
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
        <ButtonLink aria-label={`Start ${props.name}`} to={"/learn/$id"} params={{ id: props.id }}>
          Start
        </ButtonLink>
        <Chip label={`${props.points} Points`} />
      </CardActions>
    </Card>
  );
}
