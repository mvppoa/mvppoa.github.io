// Checks the built site in dist/. Run `npm run build` first.
import assert from 'node:assert/strict';
import { existsSync, globSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const dist = join(import.meta.dirname, '..', 'dist');
const read = (file) => readFileSync(join(dist, file), 'utf8');
const pages = globSync('**/*.html', { cwd: dist });
// A build with drafts is only for checking the layout.
const drafts = { skip: process.env.SHOW_DRAFTS === '1' };
// Published from its own repository at the same address, so it is not in dist/.
const apps = ['archfind/'];
const isApp = (path) => apps.some((app) => path.replace(/^\//, '').startsWith(app));
const dockerPost = 'docker/comandos/2018/02/06/comandos-uteis-para-o-docker.html';

test('the old addresses still work', () => {
  assert.ok(read(dockerPost).includes('Matar todos os containers que estão rodando'));
  assert.ok(read('sobre/index.html').includes('desenvolvedor Marcelo Fachinelli'));
  assert.ok(read('feed.xml').includes('<rss'));
});

test('feed readers still recognise the 2018 post', () => {
  const guid = `<guid isPermaLink="true">http://mvppoa.github.io/${dockerPost}</guid>`;
  assert.ok(read('feed.xml').includes(guid));
  assert.ok(!read('feed-en.xml').includes(dockerPost));
});

test('each section exists in both languages and links to its translation', () => {
  const pairs = [
    ['', 'pt/'],
    ['blog/', 'pt/blog/'],
    ['projects/', 'pt/projetos/'],
    ['resume/', 'pt/curriculo/'],
  ];
  for (const [en, pt] of pairs) {
    const enPage = read(`${en}index.html`);
    const ptPage = read(`${pt}index.html`);
    assert.match(enPage, /<html lang="en"/);
    assert.match(ptPage, /<html lang="pt-BR"/);
    assert.ok(enPage.includes(`hreflang="pt-BR" href="https://mvppoa.github.io/${pt}"`), pt);
    assert.ok(ptPage.includes(`hreflang="en" href="https://mvppoa.github.io/${en}"`), en);
  }
});

test('the home page has the three scenes, machine first, with their text in the HTML', () => {
  for (const [page, title] of [['index.html', 'keypress to production'], ['pt/index.html', 'da tecla à produção']]) {
    const html = read(page);
    const order = [...html.matchAll(/data-scene="(\w+)"/g)].map(([, name]) => name);
    assert.deepEqual(order, ['machine', 'kitchen', 'dig'], page);
    assert.equal(html.match(/<h1/g).length, 1, page);
    assert.ok(html.includes(title), page);
    assert.doesNotMatch(html, /placeholder until|lorem/i, page);
    const resume = read(page.startsWith('pt') ? 'pt/curriculo/index.html' : 'resume/index.html');
    const ids = [...resume.matchAll(/<li id="([\w-]+)"/g)].map(([, id]) => id);
    assert.equal(ids.length, 8, page);
    for (const id of ids) assert.ok(html.includes(`#${id}"`), `${page} has no ${id}`);
    for (const [, id] of html.matchAll(/href="#([\w-]+)"/g)) assert.ok(html.includes(`id="${id}"`), `${page} #${id}`);
  }
});

test('the simple version has a picture for every chapter, and a button to switch', () => {
  for (const [page, lang] of [['index.html', 'en'], ['pt/index.html', 'pt']]) {
    const html = read(page);
    const stills = [...html.matchAll(/<img[^>]+src="(\/scenes\/[^"]+)"/g)].map(([, src]) => src);
    assert.equal(stills.length, 14, page);
    for (const src of stills) {
      assert.ok(src.startsWith(`/scenes/${lang}/`), src);
      assert.ok(existsSync(new URL(`../dist${src}`, import.meta.url)), src);
    }
    assert.match(html, /<button[^>]+id="version"/, page);
  }
});

test('the resume lists every role and offers its PDF', () => {
  for (const [page, pdf] of [
    ['resume/index.html', 'marcelo-fachinelli-resume.pdf'],
    ['pt/curriculo/index.html', 'marcelo-fachinelli-curriculo.pdf'],
  ]) {
    const html = read(page);
    assert.equal(html.match(/<li id="[\w-]+" data-skills=/g).length, 8, page);
    assert.ok(html.includes(`href="/${pdf}"`), page);
    assert.equal(readFileSync(join(dist, pdf)).subarray(0, 5).toString(), '%PDF-', pdf);
  }
});

test('Archeology Mapper is on the projects page, the home page and the index for agents', () => {
  for (const [home, page, index] of [
    ['index.html', 'projects/index.html', 'llms.txt'],
    ['pt/index.html', 'pt/projetos/index.html', 'pt/llms.txt'],
  ]) {
    assert.ok(read(home).includes('<strong>Archeology Mapper</strong>'), home);
    assert.match(read(page), /<a href="\/archfind\/">Archeology Mapper<\/a>/, page);
    assert.ok(read(index).includes('[Archeology Mapper](https://mvppoa.github.io/archfind/)'), index);
  }
});

test('every internal link and asset resolves', () => {
  for (const page of pages) {
    for (const [, url] of read(page).matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
      if (isApp(url)) continue;
      const target = join(dist, decodeURI(url), url.endsWith('/') ? 'index.html' : '');
      assert.ok(existsSync(target), `${page} links to ${url}`);
    }
  }
});

test('the sitemap lists the canonical address of every indexed page', drafts, () => {
  const listed = [...read('sitemap-0.xml').matchAll(/<loc>([^<]*)<\/loc>/g)].map(([, url]) => url);
  const canonical = pages
    .map((page) => read(page))
    .filter((html) => !html.includes('name="robots" content="noindex"'))
    .map((html) => html.match(/rel="canonical" href="([^"]*)"/)[1]);
  assert.deepEqual(listed.sort(), canonical.sort());
});

test('every page has its own title and description, and a preview picture that exists', drafts, () => {
  const seen = new Set();
  for (const page of pages) {
    const html = read(page);
    const image = html.match(/property="og:image" content="https:\/\/mvppoa\.github\.io([^"]*)"/)[1];
    assert.ok(existsSync(join(dist, image)), `${page} shows ${image}`);
    if (html.includes('name="robots" content="noindex"')) continue;
    for (const [, text] of [html.match(/<title>([^<]*)</), html.match(/name="description" content="([^"]*)"/)]) {
      assert.ok(text && !seen.has(text), `${page} repeats "${text}"`);
      seen.add(text);
    }
  }
});

test('the structured data describes the site, the person and each post', () => {
  const data = (page) => JSON.parse(read(page).match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
  for (const page of ['index.html', 'pt/index.html']) assert.equal(data(page)['@type'], 'WebSite', page);
  for (const page of ['resume/index.html', 'pt/curriculo/index.html']) {
    assert.equal(data(page)['@type'], 'ProfilePage', page);
    assert.equal(data(page).mainEntity.name, 'Marcelo Fachinelli', page);
  }
  const post = data(dockerPost);
  assert.equal(post['@type'], 'BlogPosting');
  assert.equal(post.url, `https://mvppoa.github.io/${dockerPost}`);
  assert.ok(existsSync(join(dist, new URL(post.image).pathname)));
});

test('the icons listed in the manifest exist', () => {
  for (const { src } of JSON.parse(read('site.webmanifest')).icons) assert.ok(existsSync(join(dist, src)), src);
});

test('agents get a Markdown version of the resume and of every post, with the same content', () => {
  let found = 0;
  for (const page of pages) {
    const html = read(page);
    const file = html.match(/type="text\/markdown" href="\/([^"]*)"/)?.[1];
    if (!file) continue;
    found++;
    const text = read(file);
    assert.match(text, /^# .+\n\n> .+\n/, file);
    assert.ok(text.includes(html.match(/rel="canonical" href="([^"]*)"/)[1]), `${file} has no link to its page`);
    if (file.startsWith('resume/') || file.startsWith('pt/curriculo/')) assert.equal(text.match(/^### /gm).length, 8, file);
  }
  assert.equal(found, pages.filter((page) => /curriculo|resume|blog\/[^/]+\/|docker/.test(page)).length);
});

test('the index for agents links only to things that exist', () => {
  for (const file of ['llms.txt', 'pt/llms.txt']) {
    const text = read(file);
    assert.match(text, /^# Marcelo Fachinelli\n\n> /, file);
    const inside = [...text.matchAll(/\]\(https:\/\/mvppoa\.github\.io\/([^)]*)\)/g)].map(([, target]) => target);
    assert.ok(inside.some((target) => target.endsWith('.md')), file);
    for (const target of inside) assert.ok(isApp(target) || existsSync(join(dist, target)), `${file} links to ${target}`);
  }
});

test('no draft is published', drafts, () => {
  const files = globSync('src/content/blog/*/*.md').filter((file) =>
    /^draft: true$/m.test(readFileSync(file, 'utf8').split(/^---$/m)[1]),
  );
  for (const file of files) {
    const [slug, lang] = file.split(/[\\/]/).slice(-2);
    const base = lang === 'pt.md' ? 'pt/blog' : 'blog';
    assert.ok(!existsSync(join(dist, base, slug, 'index.html')), file);
  }
});
