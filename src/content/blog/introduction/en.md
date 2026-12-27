---
title: "Twenty years in production, and a new way to experiment"
description: "I've worked on card payments, trading gateways and digital out-of-home media. Now AI lets me try the projects I couldn't build by hand, and one of them has already fooled me."
category: ai
date: 2026-12-27
---

I'm Marcelo Fachinelli. I started shipping production software in 2006, at a company in the Porto Alegre area of Brazil that made software for credit card machines. I worked on a server for ISO 8583, a message format used for card transactions, and on a parking system that ran on card terminals.

Since then I've worked on music royalties, parcel tracking and gateways for high-frequency trading at London Stock Exchange Group. Part of that last job was deciding which processor core a piece of work should run on, so it stayed close to its memory. Today I scale services at VIOOH, a programmatic digital out-of-home (DOOH) marketplace, so they can take a high volume of transactions and stay fast.

On systems like those, nobody rewrites a service in a new language just to see how it feels. And there were projects of my own that I couldn't explore, because it meant writing all of the code by hand.

## What changed

AI gave me the freedom to explore any language and any design, and to test what works and what doesn't. I can start with the idea, instead of with everything I'd have to learn before I could try it.

It has changed my day job too. At VIOOH I built an internal tool that uses AI agents to map code across our repositories, so engineers can find answers quickly.

## The experiment that looked fine

In November 2026, I set out to see how much of a YouTube channel I could automate with Claude. A PC at home woke up every two hours, picked up the next job and took it from script to narration to upload. In a little over three weeks, its log recorded 35 long videos and 52 Shorts.

The most expensive step was having the AI read images. In December, that step got a lighter version, with smaller sheets of images. Videos kept coming out, and everything looked fine.

It wasn't. On several runs, a leftover setting pointed the new code at the wrong folder. The code crashed, the pipeline went back to the old, expensive images, and it carried on without telling anyone. The logs had the evidence, but it only came to light later, when they were gone through properly.

No model made anything up here. It was an ordinary configuration bug, hidden by a fallback that did its job too quietly. When the lighter version did run, it cut that step's AI usage by about a third.

## What I took from it

I can build things much faster now, and that includes things that are quietly broken. So the habits from production still apply: measure what the system does, not what you asked it to do, and make every fallback noisy.

I treat AI agents the same way. They get clear limits, their output is checked before anyone relies on it, and a person makes the final decision.

I'll publish a post here every week, in English and Portuguese, about what I'm building and what breaks along the way. The full story of that channel, with the numbers, is coming in a later one.

Has a fallback ever hidden a failure from you? I'd like to hear about it. You can find me on [LinkedIn](https://www.linkedin.com/in/marcelofachinelli/).
