import { readdirSync } from 'node:fs';
import { contentSchema } from './schema.ts';

/** Lists the mistakes in data.json, e.g. a misspelled field or a missing image. */
export function findContentProblems(content: unknown, publicDir: string): string[] {
  const result = contentSchema.safeParse(content);
  const problems = result.success
    ? []
    : result.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`);

  // compare exact names: macOS ignores upper/lower case, the web server doesn't
  const files = new Set(
    readdirSync(publicDir, { recursive: true }).map((file) => `/${String(file).replaceAll('\\', '/')}`)
  );
  for (const [, path] of JSON.stringify(content).matchAll(/"(\/assets\/[^"]*)"/g)) {
    if (!files.has(path)) problems.push(`${path}: no such file in public/`);
  }
  return problems;
}
