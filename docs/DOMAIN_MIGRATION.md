# Domain migration — owner-approved 2026-12-26

From https://letrasdiferentess.github.io/ to https://letrasdiferentes.co/.
Only the HTTPS origin changes. Exactly 102 canonical pages, including all 96 locked articles and their 12 category assignments, retain their paths and content.

## Cutover gates
1. Confirm the domain is controlled by the owner, verify ownership in GitHub Pages account settings, and confirm that changing DNS does not disrupt another site or mail.
2. Configure the apex DNS as documented by GitHub Pages, then set the custom domain `letrasdiferentes.co` in this repository's Settings → Pages. The root CNAME file is for branch-based Pages publishing. Do not use a JavaScript or meta-refresh substitute.
3. Enable HTTPS when the certificate is ready. Coordinate merging the migration PR with this cutover; do not leave the old live site advertising a new, unavailable origin.
4. Once deployed, run `node scripts/check-domain-migration.mjs` from an internet-connected machine. Require direct 301 responses from every old canonical path to its corresponding new URL, and HTTP 200, self-canonical destinations with their intended indexing directives (see the research article policy). Investigate any failure before submitting the migration to Search Console.
5. Verify both properties in Search Console, submit the new sitemap, and use Change of Address if the feature is available for these properties. Retain the old host redirect for at least one year, preferably indefinitely. Monitor coverage, crawl and impressions for both origins.

Official references:
- https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site
- https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes
