/** Runs over every page as it is built: the Japanese ones get their line breaks (lib/phrases.ts). */
import { defineMiddleware } from 'astro:middleware';
import { phrases } from './lib/phrases';

export const onRequest = defineMiddleware(async ({ url }, next) => {
  const response = await next();
  const page = url.pathname.startsWith('/ja/') && response.headers.get('content-type')?.includes('text/html');
  return page ? new Response(phrases(await response.text()), response) : response;
});
