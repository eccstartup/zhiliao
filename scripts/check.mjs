import { existsSync, readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const html = readFileSync(path.join(root, "index.html"), "utf8");
const errors = [];

const attributePattern = /\b(?:href|src|data-full)="([^"]+)"/g;
const referencedFiles = new Set();
for (const [, raw] of html.matchAll(attributePattern)) {
  const value = raw.trim();
  if (!value || value.startsWith("http:") || value.startsWith("https:") || value.startsWith("mailto:")) continue;

  if (value.startsWith("#")) {
    const id = value.slice(1);
    if (id && !html.includes(`id="${id}"`)) errors.push(`missing anchor target: ${value}`);
    continue;
  }

  const local = value.split(/[?#]/)[0];
  if (!local) continue;
  const file = path.resolve(root, local);
  if (!file.startsWith(root)) {
    errors.push(`local reference leaves the site directory: ${value}`);
    continue;
  }
  referencedFiles.add(local);
  if (!existsSync(file) || !statSync(file).isFile()) errors.push(`missing local file: ${value}`);
}

const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);
for (const id of new Set(duplicateIds)) errors.push(`duplicate id: ${id}`);

const imgTags = [...html.matchAll(/<img\b[^>]*>/g)].map((match) => match[0]);
const missingAlt = imgTags.filter((tag) => !/\balt="[^"]*"/.test(tag));
if (missingAlt.length) errors.push(`${missingAlt.length} image(s) missing an alt attribute`);

const h1Count = (html.match(/<h1\b/g) || []).length;
if (h1Count !== 1) errors.push(`expected 1 h1, found ${h1Count}`);

const structuredDataMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
if (!structuredDataMatch) {
  errors.push("missing JSON-LD structured data");
} else {
  try {
    JSON.parse(structuredDataMatch[1]);
  } catch (error) {
    errors.push(`invalid JSON-LD: ${error.message}`);
  }
}

if (!existsSync(path.join(root, ".nojekyll"))) errors.push("missing .nojekyll");
if (!existsSync(path.join(root, "robots.txt"))) errors.push("missing robots.txt");
if (!existsSync(path.join(root, "sitemap.xml"))) errors.push("missing sitemap.xml");
if (!existsSync(path.join(root, "assets", "og.png"))) errors.push("missing Open Graph image");

if (errors.length) {
  console.error("Site check failed:");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`Site check passed: ${referencedFiles.size} local references, ${ids.length} ids, ${imgTags.length} images, valid JSON-LD.`);
