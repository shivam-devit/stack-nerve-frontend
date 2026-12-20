// Generates src/lib/api/schema.d.ts from the backend's canonical OpenAPI contract.
// The contract is read, never modified. Plain-scalar `description:` values that contain
// ": " (invalid YAML, e.g. "(`code: invalid_credentials`)") are quoted in memory until the
// backend contract is fixed.
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import openapiTS, { astToString } from "openapi-typescript";

const source = resolve(process.argv[2] ?? "../stack-nerve-backend/api/openapi.yaml");
const target = resolve("src/lib/api/schema.d.ts");

let patched = 0;
const text = readFileSync(source, "utf8").replace(
  /^(\s+description: )(?!["'|>])(.*: .*)$/gm,
  (_, key, value) => {
    patched += 1;
    return `${key}${JSON.stringify(value)}`;
  },
);

const ast = await openapiTS(text);
const header = `// Generated from ${source.replaceAll("\\", "/").split("/").slice(-3).join("/")} by scripts/generate-api-types.mjs. Do not edit.\n`;
writeFileSync(target, header + astToString(ast));
console.log(`Wrote ${target}${patched ? ` (quoted ${patched} invalid description line(s) in memory)` : ""}`);
