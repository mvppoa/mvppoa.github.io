# mvppoa.github.io

Marcelo Fachinelli's site: resume, projects and a weekly blog in English and Portuguese.
Built with [Astro](https://astro.build) and published to GitHub Pages by GitHub Actions
when a change reaches `master`.

## Run it

```sh
npm install
npm run dev       # http://localhost:4321, drafts included
npm run check     # types
npm run build     # writes dist/, drafts left out
npm test          # checks the built site, so build first
```

## Write a post

Each post is a folder in `src/content/blog/` with one file per language, `en.md` and `pt.md`.
The folder name becomes the address: `/blog/<folder>/` and `/pt/blog/<folder>/`.

```md
---
title: The projects I couldn't build by hand
description: One sentence. It is the subtitle and the text in link previews.
category: ai             # ai or devops
date: 2027-01-04
draft: true              # remove this line to publish
---

The text starts here. The page adds the title, the subtitle and the byline.

## At a glance

- **Point:** this heading (or "Em resumo") and the list after it become the summary box
```

A draft never reaches the public site. `SHOW_DRAFTS=1 npm run build` builds one with drafts,
for checking only. This repository is public, though, so anyone can read a draft here.

## Add a project

Projects are in `src/lib/projects.ts`, in both languages. The first one is also named on the home page.
Archeology Mapper is published from its own repository at `/archfind/`, so its page and picture are not in
this build: `npm run dev` shows a broken picture, and the tests skip addresses under `/archfind/`.

## Update the resume

The text is in `src/lib/resume.ts`, in both languages. After a change, run `npm run resume-pdf` and
commit the two PDFs in `public/`. It prints the resume pages with Chrome, so set `CHROME` to its
path if the script can't find it.

## Icons, link previews and search

- `public/favicon.svg` is the source of every icon. After a change, run `npm run icons`.
- `npm run share-images` takes the link preview pictures, `public/og-en.jpg` and `public/og-pt.jpg`, from the
  first 3D scene. A post uses its own cover instead, which the build draws as `/covers/<folder>.png`.
- The titles and descriptions search engines show are the `seo` texts in `src/lib/i18n.ts`. A post uses its own
  `title` and `description`.
- `src/lib/structured-data.ts` describes the person, the site and the posts to search engines, with facts taken
  from `src/lib/resume.ts`.

## For AI agents

`/llms.txt` and `/pt/llms.txt` say who Marcelo is and link to Markdown versions of the resume and every post,
such as `/resume/index.md`. `src/lib/markdown.ts` builds them all from the same text the pages use, so there is
nothing to update by hand. The format is described at [llmstxt.org](https://llmstxt.org).

## The 3D scenes on the home page

- `src/lib/scenes.ts` has all the text, in both languages. `src/views/Scenes.astro` is the page part.
- The jobs in the scenes come from `src/lib/resume.ts`. `LAYERS` in `scenes.ts` says which layer of the dig
  each one is in, and `npm test` fails if a role on the resume is missing there.
- One story runs through them: the gold Enter key falls through the board into the kitchen, then through the
  floor into the dig. `src/scenes/shared/key.js` makes the key, and `KEY` in each scene says where it is.
- `src/scenes/home.js` turns the scroll position into a moment `s` of each scene's story. It loads the scene
  the visitor is at first, then the others while the page is quiet, and draws a scene only while it is visible.
- `src/scenes/{machine,kitchen,dig}/scene.js` each export `createScene()`. Its `show(s, seconds, moving)`
  draws one moment, where `s` counts the chapters from 0.
  Between -1 and 0 the scene opens out of the one above, and after the last chapter the key falls on. Everything is built in code, with no model files.
- Scrolling down only ever moves a scene one way: down the board, down the kitchen's three levels, down the
  dig. Keep the camera positions in `SHOTS` in that order. Visitors can also drag a scene with the mouse, or
  use the handle on the right.
- There is also a simple version, with the same text and still pictures instead of 3D. A check at the top of
  `Scenes.astro` picks it for older or weak browsers, and a button on the page switches between the two.
  It is also what shows without JavaScript.
- After a change to a scene or its text, run `npm run scene-stills` to take the still pictures again.
  The first lines of `scripts/scene-stills.mjs` say what it needs.
- Easter eggs are in `src/scenes/eggs/`: `sudo apt-get` turns on super cow powers, and the Konami code calls Patch,
  a robot who fixes a bug. Type them anywhere on the home page, or type `sudo apt-get` or `konami` in the old
  terminal. On a phone, tap a scene's gold label five times. The characters are our own, built from boxes in `models.js`.
- Phones get lighter scenes. With reduced motion the scenes change only as you scroll.

## Addresses that must not change

These come from the 2018 site, and `npm test` checks them:

- `/docker/comandos/2018/02/06/comandos-uteis-para-o-docker.html`
- `/sobre/`
- `/feed.xml`, the Portuguese feed. The English one is `/feed-en.xml`.
