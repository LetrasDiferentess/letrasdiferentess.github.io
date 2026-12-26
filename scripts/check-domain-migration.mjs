/**
 * Run AFTER DNS, custom domain and HTTPS are active: node scripts/check-domain-migration.mjs
 * Checks actual HTTP responses (no automatic redirects), not browser navigation.
 */
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const OLD = 'https://letrasdiferentess.github.io';
const NEW = 'https://letrasdiferentes.co';
const sitemap = await readFile(new URL('../sitemap.xml', import.meta.url), 'utf8');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
assert.equal(urls.length, 102);
assert.equal(new Set(urls).size, urls.length);
assert(urls.every(url => new URL(url).origin === NEW));
const opts = () => ({redirect:'manual',signal:AbortSignal.timeout(20000),headers:{'User-Agent':'LetrasDiferentes-Migration-QA/1.0'}});
function canonicalFrom(html) {
  const links = html.match(/<link\b[^>]*>/gi) ?? [];
  const canonicals = links.filter(x => /\brel\s*=\s*["']canonical["']/i.test(x));
  assert.equal(canonicals.length, 1, 'must declare a single canonical');
  return canonicals[0].match(/\bhref\s*=\s*["']([^"']+)["']/i)?.[1];
}
let redirectFailures=0, targetFailures=0, permanentPaths=0, directHttps=0, httpIntermediates=0, httpUpgrades=0, targetPass=0;
function cacheDetails(res) {
  return ['age','cache-control','x-cache','x-cache-hits','server'].map(k=>[k,res.headers.get(k)]).filter(([,v])=>v!==null).map(([k,v])=>k+'='+v).join('; ');
}
async function verify(url) {
  const oldUrl = OLD + new URL(url).pathname + new URL(url).search;
  try {
    const old = await fetch(oldUrl,opts());
    const location=new URL(old.headers.get('location') ?? '',oldUrl);
    const expected=new URL(url);
    await old.body?.cancel();
    assert.equal(old.status,301,'old origin must return genuine HTTP 301');
    if (location.host===expected.host && location.pathname===expected.pathname && location.search===expected.search) permanentPaths++;
    if(location.protocol==='http:' && location.href===url.replace('https:','http:')) {
      httpIntermediates++;
      const hop=await fetch(location.href,opts());
      const next=new URL(hop.headers.get('location')??'',location.href).href;
      await hop.body?.cancel();
      if([301,308].includes(hop.status)&&next===url) httpUpgrades++;
      console.log('HTTP INTERMEDIATE',oldUrl,'->',location.href,'->',hop.status,next,'[cache:',cacheDetails(old)+']');
    }
    assert.equal(location.href,url,'one-hop path-preserving HTTPS Location');
    directHttps++;
    console.log('PASS REDIRECT',oldUrl,'->',url,'[cache:',cacheDetails(old)+']');
  } catch(error) { redirectFailures++; console.error('FAIL REDIRECT',oldUrl,error.message); }
  try {
    const target=await fetch(url,opts());
    assert.equal(target.status,200,'target must be HTTP 200');
    assert(!/\bnoindex\b/i.test(target.headers.get('x-robots-tag') ?? ''),'target X-Robots-Tag noindex');
    const html=await target.text();
    assert.equal(canonicalFrom(html),url.split('?')[0],'target self-canonical');
    assert(!/<meta\b(?=[^>]*\bname\s*=\s*["'](?:robots|googlebot)["'])(?=[^>]*\bcontent\s*=\s*["'][^"']*\bnoindex\b)[^>]*>/i.test(html),'target meta noindex');
    targetPass++;
    console.log('PASS TARGET',url);
  } catch(error) { targetFailures++; console.error('FAIL TARGET',url,error.message); }
}
const queue=[...urls,NEW+'/us/?migration_qa=1'];
await Promise.all(Array.from({length:6},async()=>{while(queue.length)await verify(queue.shift());}));
const robots=await fetch(NEW+'/robots.txt',opts());
assert.equal(robots.status,200); assert((await robots.text()).includes('Sitemap: '+NEW+'/sitemap.xml'));
const remote=await fetch(NEW+'/sitemap.xml',opts());
assert.equal(remote.status,200);
const remoteLocations=[...(await remote.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(x=>x[1]);
assert.deepEqual(remoteLocations,urls, 'published sitemap must match the migrated URL inventory');
console.log('SUMMARY',JSON.stringify({probes:urls.length+1,permanentPaths,directHttps,httpIntermediates,httpUpgrades,targetPass,redirectFailures,targetFailures,robotsAndSitemap:'PASS'}));
if(redirectFailures||targetFailures) {console.error('Strict migration audit failed');process.exitCode=1;}
else console.log('PASS: all 102 canonical routes and query-string probe, robots and sitemap');
