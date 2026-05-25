import { readFile } from "node:fs/promises";

const registry = JSON.parse(await readFile("sources.json", "utf8"));
const errors = [];
if (registry.schemaVersion !== "omg-data-registry/v1") errors.push("schemaVersion must be omg-data-registry/v1");
if (registry.routeMode !== "query") errors.push("routeMode must be query");
const ids = new Set();
for (const source of registry.sources ?? []) {
  for (const field of ["id", "type", "label", "description", "enabled", "order", "latestUrl"]) {
    if (source[field] === undefined) errors.push(`${source.id ?? "source"} missing ${field}`);
  }
  if (!["wiki", "book-series"].includes(source.type)) errors.push(`${source.id}: invalid type ${source.type}`);
  if (ids.has(source.id)) errors.push(`duplicate source ${source.id}`);
  ids.add(source.id);
}
if (!ids.has("lantern-archive")) errors.push("registry must include lantern-archive live proof source");
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("omg registry ok");
