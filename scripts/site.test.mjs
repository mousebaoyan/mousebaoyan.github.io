import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { parse } from "yaml";

const root = fileURLToPath(new URL("../", import.meta.url));
const dist = join(root, "dist");
const isFile = (path) => existsSync(path) && statSync(path).isFile();
function filesIn(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? filesIn(path) : [path];
  });
}
const content = ["experiences", "resources", "talks"].flatMap((collection) => {
  const directory = join(root, "src/content", collection);
  return filesIn(directory).filter((path) => path.endsWith(".md")).map((path) => {
    const metadata = parse(readFileSync(path, "utf8").split(/^---\s*$/m)[1]);
    // Talks only get a page (and search entry) once their recording is available.
    const published = !metadata.draft && (collection !== "talks" || Boolean(metadata.bvid));
    return { collection, slug: relative(directory, path).replace(/\.md$/, ""), metadata, published };
  });
});

assert.ok(existsSync(join(dist, "index.html")), "Run npm run build before npm run test:site.");

test("search index contains published content only, with real section targets", () => {
  const documents = JSON.parse(readFileSync(join(dist, "search-index.json"), "utf8"));
  const urls = new Set(documents.map((document) => document.url));
  assert.equal(urls.size, documents.length, "Do not duplicate pages in search results");
  for (const { collection, slug, published } of content) {
    assert.equal(urls.has(`/${collection}/${slug}/`), published, `${collection}/${slug}: incorrect search visibility`);
  }
  assert.ok(documents.some((document) => document.kind === "常见问题"));
  for (const document of documents) {
    for (const target of [document.url, ...document.sections.map((section) => section.url)]) {
      const url = new URL(target, "https://mousebaoyan.cn");
      assert.equal(url.origin, "https://mousebaoyan.cn");
      const html = readFileSync(join(dist, decodeURIComponent(url.pathname), "index.html"), "utf8");
      if (url.hash) assert.ok(html.includes(`id="${decodeURIComponent(url.hash.slice(1))}"`), `Missing search target: ${target}`);
    }
  }
});

/** What the phone app refuses to go without (mousepocket, core/Home.kt): of the entries in its lists, and of what they open. */
const LISTED = {
  phases: ["id", "name", "start", "range", "goal"],
  milestones: ["date", "label"],
  experiences: ["url", "title", "author", "date"],
  resources: ["url", "title"],
  talks: ["url", "title", "date"],
  faq: ["url", "title"],
  groups: ["name", "number"],
};
const OPENED = { experiences: ["title", "author", "date", "html"], resources: ["title", "link", "html"], talks: ["title", "date", "video"] };

function hasAll(entry, fields, where) {
  for (const field of fields) assert.ok(typeof entry[field] === "string" && entry[field], `${where}: the app needs its ${field}`);
}

test("the phone app's list has published content only, with real pages", () => {
  const app = JSON.parse(readFileSync(join(dist, "app.json"), "utf8"));
  for (const { collection, slug, published } of content) {
    const listed = app[collection].some((entry) => entry.url === `/${collection}/${slug}/`);
    assert.equal(listed, published, `${collection}/${slug}: incorrect visibility in the app`);
  }
  for (const { slug, metadata } of content.filter((entry) => entry.collection === "talks" && entry.published)) {
    const { date } = app.talks.find((talk) => talk.url === `/talks/${slug}/`);
    assert.equal(date.length, metadata.exactDate === false ? 7 : 10, `${slug}: says a day it doesn't know`);
  }
  for (const [list, fields] of Object.entries(LISTED)) for (const entry of app[list]) hasAll(entry, fields, `${list} in app.json`);
  // The app takes none of the list when one of these is no day.
  const days = [...app.phases.map(({ start }) => `2028-${start}`), ...app.milestones.map(({ date }) => date)];
  for (const day of days) assert.equal(new Date(day).toJSON()?.slice(0, 10), day, `app.json: ${day} is no day`);
  // What it opens is in a file of its own beside each page.
  for (const [collection, fields] of Object.entries(OPENED)) {
    for (const { url } of app[collection]) {
      const body = JSON.parse(readFileSync(join(dist, url.replace(/\/$/, ".json")), "utf8"));
      hasAll(body, fields, url);
      for (const deck of body.decks ?? []) {
        hasAll(deck, ["id", "title"], url);
        assert.equal(typeof deck.ratio, "number", `${url}: the app needs its slides' shape`);
        for (const page of deck.pages) hasAll(page, ["thumb", "image"], url);
        for (const chapter of deck.chapters) assert.ok(chapter.title && Number.isInteger(chapter.page), `${url}: a chapter without its page`);
      }
    }
  }
  assert.deepEqual(app.groups.map((group) => group.everyone).sort(), [false, true], "The app sends everyone to one of the two groups");
  const links = app.phases.flatMap((phase) => phase.links);
  for (const { url } of [...app.faq, ...links]) {
    const { origin, pathname } = new URL(url, "https://mousebaoyan.cn");
    if (origin !== "https://mousebaoyan.cn") continue;
    assert.ok(isFile(join(dist, decodeURIComponent(pathname), "index.html")), `Missing page: ${url}`);
  }
});

test("published content has detail pages while drafts have no generated route", () => {
  for (const { collection, slug, published } of content) {
    assert.equal(existsSync(join(dist, collection, slug, "index.html")), published, `${collection}/${slug}: incorrect page visibility`);
  }
});

test("talk pages offer every slide, PDF, and available PPTX source", () => {
  const timeline = readFileSync(join(dist, "talks/index.html"), "utf8");
  for (const { slug, metadata } of content.filter((entry) => entry.collection === "talks" && entry.published)) {
    const html = readFileSync(join(dist, "talks", slug, "index.html"), "utf8");
    assert.ok(timeline.includes(`href="/talks/${slug}/"`), `${slug}: missing replay on timeline`);
    assert.ok(html.includes(`player.bilibili.com/player.html?bvid=${metadata.bvid}`), `${slug}: missing video player`);
    assert.ok(html.includes(`href="https://www.bilibili.com/video/${metadata.bvid}/"`), `${slug}: missing Bilibili link`);
    for (const deck of metadata.decks ?? []) {
      const { pages } = JSON.parse(readFileSync(join(root, "src/data/slides", `${slug}--${deck.id}.json`), "utf8"));
      for (let page = 1; page <= pages; page++) assert.ok(html.includes(`id="${deck.id}-${page}"`), `${slug}: missing slide ${page}`);
      assert.ok(html.includes(`href="/talks/${slug}/${deck.id}.pdf"`), `${slug}: missing PDF download`);
      const pptx = `/talks/${slug}/${deck.id}.pptx`;
      assert.equal(html.includes(`href="${pptx}"`), Boolean(deck.pptx), `${slug}: incorrect PPTX download visibility`);
      if (deck.pptx) {
        const source = readFileSync(join(root, "public", pptx));
        assert.equal(source.subarray(0, 2).toString(), "PK", `${slug}: invalid PPTX source`);
        assert.deepEqual(readFileSync(join(dist, pptx)), source, `${slug}: PPTX source changed during build`);
      }
    }
  }
});

test("generated pages have no broken or redirected local links or asset references", () => {
  const missing = [];
  const redirected = [];
  for (const file of filesIn(dist).filter((path) => path.endsWith(".html"))) {
    const route = relative(dist, file).replace(/index\.html$/, "");
    const base = new URL(route, "https://mousebaoyan.cn/");
    const html = readFileSync(file, "utf8");
    // Astro emits quoted href/src attributes; code examples are HTML-escaped.
    for (const [, attribute] of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
      const url = new URL(attribute.replaceAll("&amp;", "&"), base);
      if (url.origin !== base.origin) continue;
      const path = join(dist, decodeURIComponent(url.pathname));
      const link = `${route || "/"} → ${attribute}`;
      // GitHub Pages redirects a directory URL without its trailing slash, costing a round trip.
      if (isFile(join(path, "index.html"))) {
        if (!url.pathname.endsWith("/")) redirected.push(link);
      } else if (!isFile(path) && !isFile(`${path}.html`)) {
        missing.push(link);
      }
    }
  }
  assert.deepEqual(missing, []);
  assert.deepEqual(redirected, []);
});

test("detail pages point discussion to the forum", () => {
  for (const file of filesIn(dist).filter((path) => path.endsWith(".html"))) {
    const route = `/${relative(dist, file).replace(/index\.html$/, "")}`;
    const html = readFileSync(file, "utf8");
    const isDetail = /^\/(experiences|resources|talks)\/(?!page\/)[^/]+\/$/.test(route);
    assert.equal(html.includes('class="forum-prompt'), isDetail, `${route}: incorrect forum prompt visibility`);
  }
});

test("pages with copy buttons have one status line for the result", () => {
  for (const file of filesIn(dist).filter((path) => path.endsWith(".html"))) {
    const markup = readFileSync(file, "utf8").replace(/<script[\s\S]*?<\/script>/g, "");
    const tags = markup.match(/<\w+\s[^>]*>/g) ?? [];
    if (!tags.some((tag) => /^<button\s/.test(tag) && /\sdata-copy-group=/.test(tag))) continue;
    const status = tags.filter((tag) => /\sdata-copy-status[\s=>]/.test(tag));
    assert.equal(status.length, 1, `${relative(dist, file)}: needs exactly one [data-copy-status]`);
    assert.match(status[0], /\srole="status"/, `${relative(dist, file)}: the copy status line needs role="status"`);
  }
});
