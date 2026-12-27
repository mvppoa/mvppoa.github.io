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

## Addresses that must not change

These come from the 2018 site, and `npm test` checks them:

- `/docker/comandos/2018/02/06/comandos-uteis-para-o-docker.html`
- `/sobre/`
- `/feed.xml`, the Portuguese feed. The English one is `/feed-en.xml`.
