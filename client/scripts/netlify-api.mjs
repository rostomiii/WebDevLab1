import { readFile, writeFile } from "node:fs/promises";

// Netlify serves React. Forward same-origin API requests to the Express host.
if (process.env.PORTFOLIO_API_ORIGIN) {
  const url = new URL(process.env.PORTFOLIO_API_ORIGIN);
  if (url.protocol !== "https:" || url.href !== url.origin + "/") {
    throw new Error("PORTFOLIO_API_ORIGIN must be an HTTPS origin without a path or credentials.");
  }
  const redirects = new URL("../dist/_redirects", import.meta.url);
  const fallback = await readFile(new URL("../public/_redirects", import.meta.url), "utf8");
  await writeFile(redirects, `/api/*  ${url.origin}/api/:splat  200\n${fallback}\n`);
}
