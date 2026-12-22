import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { boldBuilderNormalization, normalizeHtml, normalizedHtml } from '@/test/html';
import { cases } from '@/content/cases/load';
import { CaseHolder } from './Case';

// Every project page against the content holder WordPress rendered.
const FIXTURES = path.resolve(import.meta.dirname, '../../test/fixtures/cases');

describe('project pages', () => {
  it.each(cases.entries.filter((e) => e.fixture))('$lang #$wpId matches WordPress', (e) => {
    const project = cases.load(e.wpId)!;
    const { prev, next } = cases.adjacent(project);
    const actual = normalizedHtml(<CaseHolder project={project} prev={prev} next={next} />, boldBuilderNormalization);
    const expected = normalizeHtml(fs.readFileSync(path.join(FIXTURES, e.lang, `${e.wpId}.html`), 'utf8').replace(/<!--[\s\S]*?-->/g, ''), boldBuilderNormalization);
    if (process.env.CASE_DUMP && actual !== expected) {
      fs.writeFileSync(path.join(process.env.CASE_DUMP, `${e.wpId}-a.html`), actual.replace(/></g, '>\n<'));
      fs.writeFileSync(path.join(process.env.CASE_DUMP, `${e.wpId}-e.html`), expected.replace(/></g, '>\n<'));
    }
    expect(actual).toBe(expected);
  });
});
