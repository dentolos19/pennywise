import resources from "#/lib/data/resources.json";

import ResourceItem from "./resource-item";

export default function ResourcesTab() {
  return (
    <ul className={"flex max-w-3xl flex-col gap-3"}>
      {resources.map((resource) => (
        <ResourceItem key={resource.url} name={resource.name} description={resource.description} url={resource.url} />
      ))}
    </ul>
  );
}
