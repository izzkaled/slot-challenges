import { neon } from "@neondatabase/serverless";

/** Pooled Neon HTTP client for serverless / Netlify-friendly queries. */
export function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set");
  }
  return neon(url);
}
