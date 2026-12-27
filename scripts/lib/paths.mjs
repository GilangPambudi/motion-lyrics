import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = fileURLToPath(new URL("../..", import.meta.url));
export const TOOLS = path.join(ROOT, ".tools");
export const fromRoot = (...parts) => path.join(ROOT, ...parts);
export const relative = (file) => path.relative(ROOT, file).split(path.sep).join("/");

export const checkSlug = (slug) => {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug ?? "")) {
    throw new Error(`"${slug}" is not a slug. Use lowercase letters, digits and hyphens, such as love-me-not.`);
  }
  return slug;
};
