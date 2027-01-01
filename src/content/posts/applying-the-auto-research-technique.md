---
title: 'Applying the Auto Research Technique'
date: 2027-01-01T16:00:00.000Z
band: { sketch: 'ledger', seed: 9241 }
---

The term _auto research_ refers to using an AI agent to optimize a metric by running a series of experiments in a loop. It was popularized by Andrej Karpathy and his [autoresearch](https://github.com/karpathy/autoresearch) GitHub project.

Karpathy used the technique to optimize training an LLM on a single GPU. But the technique can be applied to a wide variety of other metrics, so long as the targeted metric's measurement can be automated.

The steps in short:

1. Define a metric
2. Give the LLM a way to measure the metric
3. Have the LLM run a series of experiments to optimize the metric, keeping the changes that help

## Dealing with Noise

Depending on what metric you're optimizing, you may need to handle variance between measurements. For example, a test suite may take somewhat different amounts of time to complete from run to run.

I've had luck dealing with this problem in a few ways:

If possible, run measurement in an environment that doesn't make the issue worse. For instance, measure your test suite run time on a machine you aren't actively using for other tasks at the time of measurement. This makes it less likely that the noise will swamp real improvements.

Set up your measurement script to run the measurement multiple times. This way your final measurement can control for the variance it observes.

Interleave experimental and baseline measurements, and compare the difference of each pair in your measurement. This way factors like cache state and machine load which may vary over time are better controlled for.

## Applying the Technique

In April 2026 I applied this technique to [the Beeminder blog](https://github.com/beeminder/blog). I added a skill to the repo itself whose only job is finding ways to reduce how long it takes to build the blog with a warm cache.

I chose warm cache build time specifically because I didn't want running the optimization to overwhelm upstream services with requests.

This did, however, create a new potential problem, allowing the agent to game the metric by trading off warm-cache build time for an increased number of external network requests. I addressed this by having the skill also count the number of external network requests. This has the additional benefit of serving as a rough proxy of cold cache build time.

The skill's first run found several improvements:

- Cache fully-processed posts instead of raw markdown.
- Add a disk cache for markdown parsing specifically.
- Compute redirects from post metadata stored in the repo without fetching markdown.
- Replace DOM-based parsing with striptags and regex.

These improvements took the blog's warm cache build time from more than 30 seconds to under three seconds.

## A Skill for Creating Auto Research Skills

I've created a new skill called create-auto-research that will walk you through adding auto research skills to your own repositories to optimize the metrics of your choice:

[create-auto-research](https://github.com/narthur/skills/tree/main/skills/meta/create-auto-research)

Give it a go. And if you find more best practices for creating auto research skills, let me know with a comment, or better yet a PR.
