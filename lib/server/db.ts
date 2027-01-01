import "server-only";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { createClient, type Client, type InStatement } from "@libsql/client";
import { LOCAL_DATABASE_URL, schema } from "./schema.mjs";

/**
 * Customer database. SERVER ONLY.
 *
 * - Locally, or on a server with a persistent disk, it is a SQLite file and
 *   needs no setup (.data/mq-decor.db).
 * - On serverless hosting (Vercel, Netlify, …) the disk is temporary, so
 *   DATABASE_URL must point to a hosted libSQL database such as Turso.
 *   Without it, accounts report that they are unavailable instead of losing data.
 */
export class DatabaseNotConfiguredError extends Error {}

let ready: Promise<Client> | null = null;

async function connect(): Promise<Client> {
  const configured = process.env.DATABASE_URL?.trim();
  const serverless = process.env.VERCEL || process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME;
  if (!configured && serverless) {
    throw new DatabaseNotConfiguredError("DATABASE_URL is not set. Customer accounts need a hosted libSQL database here.");
  }

  const url = configured || LOCAL_DATABASE_URL;
  const isFile = url.startsWith("file:");
  if (isFile) mkdirSync(dirname(url.slice("file:".length)), { recursive: true });

  const client = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN?.trim() || undefined });
  if (isFile) {
    await client.execute("PRAGMA journal_mode = WAL");
    await client.execute("PRAGMA busy_timeout = 5000");
  }
  await client.batch(schema, "write");
  return client;
}

function db() {
  ready ??= connect().catch((error) => {
    ready = null; // try again on the next request
    throw error;
  });
  return ready;
}

type Args = (string | number | null)[];

export async function all<Row>(sql: string, args: Args = []): Promise<Row[]> {
  const result = await (await db()).execute({ sql, args });
  // Plain objects: libSQL rows also carry index keys, which React cannot pass to the browser.
  return result.rows.map((row) => Object.fromEntries(result.columns.map((column) => [column, row[column]])) as Row);
}

export async function one<Row>(sql: string, args: Args = []): Promise<Row | undefined> {
  return (await all<Row>(sql, args))[0];
}

/** Returns the number of changed rows. */
export async function run(sql: string, args: Args = []): Promise<number> {
  return (await (await db()).execute({ sql, args })).rowsAffected;
}

/** All statements succeed, or none are applied. Returns the changed rows of each. */
export async function transaction(statements: InStatement[]): Promise<number[]> {
  return (await (await db()).batch(statements, "write")).map((result) => result.rowsAffected);
}

/** True when an insert or update broke a UNIQUE constraint on the given column. */
export function isDuplicate(error: unknown, column: string) {
  return error instanceof Error && error.message.includes("UNIQUE constraint failed") && error.message.includes(column);
}
