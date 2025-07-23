import * as Sentry from "@sentry/react";

export const initSentry = () => {
  Sentry.init({
    dsn: import.meta.env.VITE_SENTRY_DSN, // Add this to your env
    tracesSampleRate: 1.0,
    environment: import.meta.env.MODE,
  });
};

export { Sentry };