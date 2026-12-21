import type { Instrumentation } from 'next';

// Server error reporting (ROADMAP B6.5). Every uncaught error in a page, API
// route or server action is logged as one structured line, which Vercel's
// Logs view can search and filter (e.g. "event":"server_error").
// To use an error tracker such as Sentry later, forward these from here.
export function register() {}

export const onRequestError: Instrumentation.onRequestError = async (error, request, context) => {
  const err = error as Error & { digest?: string };
  console.error(
    JSON.stringify({
      event: 'server_error',
      message: err.message,
      digest: err.digest,
      method: request.method,
      path: request.path,
      routePath: context.routePath,
      routeType: context.routeType,
      renderSource: context.renderSource,
      stack: err.stack?.split('\n').slice(0, 6).join('\n'),
    })
  );
};
