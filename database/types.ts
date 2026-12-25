/** A function that runs one SQL statement and returns the rows — supplied by the backend. */
export type Query = <T = Record<string, unknown>>(sql: string, params?: unknown[]) => Promise<T[]>;
