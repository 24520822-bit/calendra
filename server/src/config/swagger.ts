import fs from "node:fs";
import path from "node:path";
import { parse } from "yaml";

const openApiPath = path.resolve(__dirname, "../../../docs/openapi.yaml");

const openApiFile = fs.readFileSync(openApiPath, "utf8");

export const swaggerDocument = parse(openApiFile, {
  maxAliasCount: 1000,
});
