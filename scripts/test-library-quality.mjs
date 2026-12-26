import { researchIndexable, researchRobotsMeta, corePaths } from './research-index-policy.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url);
const {inspectText}=require('../us/library/inspector.js');
const root=process.cwd();
const origin='https://letrasdiferentes.co';
const registry=JSON.parse(fs.readFileSync('data/unicode-library-96.lock.json','utf8'));
const articles=registry.categories.flatMap(c=>c.articles);
const articlePaths=articles.map(a=>new URL(a.url).pathname);
const paths=[...corePaths,...articlePaths];
const indexablePaths=researchIndexable ? paths : corePaths;
const pages=new Map(paths.map(p=>[p,fs.readFileSync(path.join(root,p,'index.html'),'utf8')]));
const sitemap=fs.readFileSync('sitemap.xml','utf8');
const attr=(tag,name)=>tag.match(new RegExp('\\s'+name+'="([^"]*)"','i'))?.[1];
const ids=html=>new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));
const readable=html=>html.replace(/<script\b[\s\S]*?<\/script>/gi,' ').replace(/<style\b[\s\S]*?<\/style>/gi,' ').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
test('Every intended URL has a unique title, description, H1, self canonical and policy-aligned crawl signals',()=>{
 const seenTitles=new Set(),seenDesc=new Set();
 const locs=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
 assert.equal(locs.length,indexablePaths.length);assert.deepEqual(new Set(locs),new Set(indexablePaths.map(p=>origin+p)));
 assert.equal(paths.length,102);
 assert.equal(articlePaths.length,96);
 assert.equal(fs.readFileSync('robots.txt','utf8'), 'User-agent: *\nAllow: /\n\nSitemap: '+origin+'/sitemap.xml\n', 'All pages must remain crawlable');
 for(const [p,h] of pages){
  const title=h.match(/<title>([^<]+)<\/title>/)?.[1],desc=h.match(/<meta name="description" content="([^"]+)"/)?.[1];
  assert.ok(title&&desc,p+' title and description');
  assert.ok(!seenTitles.has(title),p+' unique title');seenTitles.add(title);
  assert.ok(!seenDesc.has(desc),p+' unique description');seenDesc.add(desc);
  assert.equal((h.match(/<h1\b/g)||[]).length,1,p+' H1');
  assert.ok(h.includes('<link rel="canonical" href="'+origin+p+'">'),p+' canonical');
  const robots=h.match(/<meta\b[^>]*\bname=["'](?:robots|googlebot)["'][^>]*>/gi) ?? [];
  assert.equal(robots.length,1,p+' single robots directive');
  if (articlePaths.includes(p)) assert.equal(robots[0],researchRobotsMeta,p+' article robots policy');
  else assert.ok(!/\b(?:noindex|nofollow)\b/i.test(robots[0]) && /\bindex\b/i.test(robots[0]),p+' indexable core page');
  for(const script of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g))assert.doesNotThrow(()=>JSON.parse(script[1]),p+' well-formed JSON-LD');
 }
});
test('Research pages keep real examples, tables, source citations and valid fragment targets without editorial padding',()=>{
 const bad=/virtual silo|optimizing separate article keywords|Establish a controlled specimen|Build a reproducible specimen|Prepare the controlled fixture|Define exact input code points|Confusing evidence about|If the output differs, isolate whether|A common false conclusion is that all text representations|Reproduce the observed behavior using/i;
 for(const a of articles){
  const p=new URL(a.url).pathname,h=pages.get(p),body=h.match(/<article>([\s\S]*?)<\/article>/)?.[1];
  assert.ok(body&&readable(body),p+' article body');
  assert.ok(/<pre\b/.test(body)&&/<table\b/.test(body),p+' concrete worked example and comparison');
  assert.ok(!bad.test(readable(body)),p+' editorial/process boilerplate');
  assert.ok(h.includes('href="/favicon.svg"'),p+' favicon');
  const hrefs=[...h.matchAll(/<a\b[^>]*>/g)].map(m=>attr(m[0],'href')).filter(Boolean);
  for(const href of hrefs){
   const u=new URL(href,a.url);
   if(u.origin!==origin)continue;
   const target=pages.get(u.pathname);assert.ok(target,p+' missing internal target: '+href);
   if(u.hash)assert.ok(ids(target).has(decodeURIComponent(u.hash.slice(1))),p+' broken fragment: '+href);
  }
 }
});
test('Sitemap language alternates match all actual tool editions',()=>{
 const variants=[['pt-BR','/'],['en-US','/us/'],['es-MX','/mx/'],['x-default','/']];
 for(const [,p] of variants.slice(0,3)){
  const row=[...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].find(m=>m[1].includes('<loc>'+origin+p+'</loc>'))?.[0];
  assert.ok(row,p+' sitemap row');
  for(const [locale,target] of variants)assert.ok(row.includes('hreflang="'+locale+'" href="'+origin+target+'"'),p+' '+locale);
 }
});
test('Inspector counts and normalization are reproducible; malformed UTF-16 is not hidden',()=>{
 const accent=inspectText('e\u0301');
 assert.deepEqual(accent.points,['U+0065','U+0301']);
 assert.deepEqual(accent.nfc,['U+00E9']);
 assert.equal(accent.bytes.length,3);assert.equal(accent.units,2);assert.equal(accent.graphemes,1);
 const math=inspectText('\u{1D400}');assert.deepEqual(math.nfkc,['U+0041']);assert.equal(math.units,2);assert.equal(math.bytes.length,4);
 const emoji=inspectText('\u{1F469}\u200D\u{1F4BB}');assert.equal(emoji.points.length,3);assert.equal(emoji.graphemes,1);assert.equal(emoji.bytes.length,11);
 const invalid=inspectText('\uD800');assert.equal(invalid.hasLoneSurrogate,true);assert.deepEqual(invalid.bytes,[0xef,0xbf,0xbd]);assert.deepEqual(invalid.points,['U+D800']);
 const empty=inspectText('');assert.equal(empty.points.length,0);assert.equal(empty.bytes.length,0);
});