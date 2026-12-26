# Unicode library editorial and maintenance standard

Scope: the 96 locked research articles and the library hub. The canonical registry and existing link policy remain authoritative. This standard does not authorize new URLs, reorganizing the categories, or changing locale policy.

## Publish for a reader performing a concrete task

- Each article answers a distinct technical question. State the relevant Unicode property, algorithm, API behavior or implementation limit; do not write to a quota of words, headings or keywords.
- Preserve factual distinctions between byte encoding, UTF-16 code units, Unicode scalar values, grapheme boundaries, glyph appearance, locale tailoring, accessibility and security policy.
- Include a concrete input with an observable result or a reproducible diagnostic workflow. A code sample is not proof of universal conformance. Cite the applicable standard and data version; use version-matched test data when relevant.
- Use standards and implementation documentation as precise references. Do not repeat the same generic caveat after every source. Do not invent credentials, tests, authors, dates or citations.
- Explain platform-dependent behavior explicitly. Keep actual failure cases and useful limitations. Remove repetitions, duplicate matrices, and irrelevant summaries rather than mechanically substituting synonyms.
- Reader navigation uses descriptive topic names, not raw slugs or internal editorial vocabulary. Preserve the locked URL set, paths, links and category order.
- Link to the existing Fancy Text tool when it genuinely helps the reader, according to the link policy. No tracking parameters or keyword stuffing.

## Revision and review

- Update visible modified dates, structured data and sitemap lastmod only when substantive article content changes. Keep publication dates intact.
- Check every changed article's code and claims against its actual topic, and verify the source URL and applicable version. Record what was verified and what remains environment-specific.
- Report reviewable defects through the existing project repository. Do not imply independent human review or testing that did not occur.

## Automated gate

Run `node scripts/check-unicode-library-links.mjs` and `node --test scripts/test-*.mjs`. The new library quality suite checks all 102 intended HTML pages, canonical/sitemap coverage, metadata, article fragment targets, technical examples, prohibited editorial boilerplate, locale alternates and inspector fixtures. Browser smoke tests check the reader-facing layout and tool behavior. Passing these checks is not proof of Google indexation or full standards conformance.

## Search indexing policy

Publication and indexing are distinct. Follow `data/research-index-policy.json` and the owner-approved experiment in AGENTS.md. The library hub and tools remain indexable. A published research article may be intentionally noindexed without changing its canonical, content, internal links or publication date. Do not put noindexed articles in the public sitemap.
