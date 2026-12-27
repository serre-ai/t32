import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DRAFT, DRAFT_DATE, DRAFT_PDF, SITE_URL, VECTOR_COUNT } from './site.ts';

const root = new URL('../../../', import.meta.url);

test('the site presents the current draft and vector count', () => {
	const spec = readFileSync(new URL('SPEC.md', root), 'utf8');
	assert.match(spec, new RegExp(`\\| Document \\| T32 specification, draft ${DRAFT.replace('.', '\\.')} \\|`));
	assert.match(spec, new RegExp(`\\| Date \\| ${DRAFT_DATE} \\|`));
	const vectors = JSON.parse(readFileSync(new URL('vectors/t32-vectors.json', root), 'utf8'));
	const count = Object.entries(vectors)
		.filter(([k, v]) => Array.isArray(v) && k !== 'conventions')
		.reduce((n, [, v]) => n + (v as unknown[]).length, 0);
	assert.equal(count, VECTOR_COUNT);
});

test('the PDF the site links to is the one ietf/ builds', () => {
	const source = DRAFT_PDF.replace(/\.pdf$/, '.tex');
	assert.ok(readFileSync(new URL(`ietf/${source}`, root), 'utf8').includes('\\documentclass'));
});

test('the specification, the crate and the citation name the address the site is published at', () => {
	const read = (path: string) => readFileSync(new URL(path, root), 'utf8');
	assert.ok(read('SPEC.md').includes(`| Latest version | ${SITE_URL}/spec/ |`));
	assert.ok(read('rust/Cargo.toml').includes(`homepage = "${SITE_URL}/"`));
	assert.ok(read('CITATION.cff').includes(`url: "${SITE_URL}/"`));
});
