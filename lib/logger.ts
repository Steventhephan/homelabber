import pino from "pino";

// Pretty output in dev; plain JSON under test/production (per the prior-architecture convention).
const isDev = process.env.NODE_ENV === "development";

export const logger = pino(
  isDev
    ? { level: "debug", transport: { target: "pino-pretty", options: { colorize: true } } }
    : { level: process.env.LOG_LEVEL ?? "info" },
);
