/**
 * What the table server is given by the host: a D1 database and the built app's assets. The Worker itself is plain
 * JavaScript, so this file is the only description of its shape that the tests can type against.
 */

/** One prepared statement, in the shape D1 gives: bind, then read one row or run it. */
export interface TableStatement {
  bind(...values: unknown[]): TableStatement;
  first(): Promise<Record<string, unknown> | null>;
  run(): Promise<{ meta?: { changes?: number } }>;
}

export interface TableDatabase {
  prepare(sql: string): TableStatement;
}

export interface TableAssets {
  fetch(request: Request): Promise<Response>;
}

export interface TableServerEnv {
  DB: TableDatabase;
  ASSETS: TableAssets;
}

declare const worker: {
  fetch(request: Request, env: TableServerEnv): Promise<Response>;
  /** The Cron Trigger's sweep of old tables and counters; the controller is not read. */
  scheduled(controller: unknown, env: TableServerEnv): Promise<void>;
};

export default worker;
