import fs from 'node:fs';
import assert from 'node:assert/strict';

// One owner-controlled indexing policy. Publication, canonical URLs and
// navigation are independent of eligibility for search indexing.
const policy = JSON.parse(fs.readFileSync(new URL('../data/research-index-policy.json', import.meta.url), 'utf8'));
assert.equal(policy.schemaVersion, 1);
assert.ok(['index', 'noindex'].includes(policy.researchArticles), 'invalid research index policy');
export const researchIndexable = policy.researchArticles === 'index';
export const researchRobotsMeta = '<meta name="robots" content="' + policy.researchArticles + ',follow">';
export const corePaths = ['/', '/us/', '/mx/', '/us/library/', '/sobre/', '/privacidade/'];
