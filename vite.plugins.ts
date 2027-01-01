import { createHash } from 'node:crypto';
import type { Plugin } from 'vite';
import content from './src/data/data.json' with { type: 'json' };
import { findContentProblems } from './src/data/checkContent.ts';

/** Stops the build (and the dev server from starting) on a mistake in data.json. */
export function checkContent(): Plugin {
  return {
    name: 'check-content',
    configResolved({ publicDir }) {
      const problems = findContentProblems(content, publicDir);
      if (problems.length) throw new Error(`Mistakes in src/data/data.json:\n  ${problems.join('\n  ')}`);
    },
  };
}

const SITE = 'https://jaganath-portfolio.netlify.app';

type PageName = keyof typeof content.pages;

/** Fills the {{title}}, {{description}} and {{url}} placeholders of index.html. */
function renderPage(template: string, name: PageName) {
  const { title, description } = content.pages[name];
  const values: Record<string, string> = { title, description, url: name === 'projects' ? `${SITE}/projects` : `${SITE}/` };
  let html = template.replace(/\{\{(\w+)\}\}/g, (_, key: string) =>
    values[key].replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
  );
  if (name === 'notFound') html = html.replace(/<link rel="canonical"[^>]*>/, '<meta name="robots" content="noindex" />');
  return html;
}

/** Lets the pages load only this site's own files, plus the inline scripts of index.html. */
function contentPolicy(html: string) {
  const hashes = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\b[^>]*>/gi)]
    .filter(([, attributes]) => !attributes.trim()) // one with a src or a data type needs no hash
    .map(([, , code]) => `'sha256-${createHash('sha256').update(code).digest('base64')}'`);
  return [
    "default-src 'self'",
    `script-src 'self' ${hashes.join(' ')}`,
    "img-src 'self' data:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');
}

/**
 * Gives every page its own title and description. The build writes one HTML file
 * per page, so search engines see them without running the app, and Netlify can
 * answer unknown addresses with 404.html and a real 404 status.
 */
export function pages(): Plugin {
  return {
    name: 'pages',
    enforce: 'post',
    transformIndexHtml: {
      order: 'post',
      handler(html, { server, originalUrl }) {
        if (server) return renderPage(html, originalUrl?.startsWith('/projects') ? 'projects' : 'home');
        return html.replace(
          '<head>',
          `<head>\n    <meta http-equiv="Content-Security-Policy" content="${contentPolicy(html)}" />`
        );
      },
    },
    generateBundle(_, bundle) {
      const index = bundle['index.html'];
      if (index?.type !== 'asset') return;
      const template = String(index.source);
      index.source = renderPage(template, 'home');
      this.emitFile({ type: 'asset', fileName: 'projects.html', source: renderPage(template, 'projects') });
      this.emitFile({ type: 'asset', fileName: '404.html', source: renderPage(template, 'notFound') });
    },
  };
}
