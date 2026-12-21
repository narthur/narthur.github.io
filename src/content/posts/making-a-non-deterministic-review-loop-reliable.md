---
title: 'Making a Non-Deterministic Review Loop Reliable'
date: 2026-12-17T16:00:00.000Z
band: { sketch: 'epiwander', seed: 33644 }
---

[My code review skill](https://www.nathanarthur.com/writing/using-ai-for-recursive-code-review) is fantastic. I use it all the time. But it hasn't always been without its problems.

~~One of the big strengths of LLMs is that they are non-deterministic.~~ Ask it the same question multiple times and you'll get somewhat different responses. When a problem doesn't have one obviously correct answer, this is a good thing. It means we can run a prompt multiple times to explore a solution space.

<aside class="correction">

**Correction:** As apulsifer points out in the comments, LLMs are actually deterministic. They are at base purely mathematical models. Give the raw model the same input twice in a row, and you'll get the exact same output. AI providers intentionally inject randomness to give them the non-determinism we experience as users. For the purposes of this post, it doesn't matter either way. The nature of LLMs means they are unpredictable between instances of the same task (in this case, reviewing different PRs) so workflows need to be set up in a way that manages this unpredictability.

</aside>

A consequence of this is that it can be hard to verify that an LLM-powered workflow is working reliably well. Or, if you're using it frequently enough, it may be all too clear that it isn't.

Below are three problems I ran into while using my code review skill, and what changes I made to address them.

## Grading Its Own Work

The review-loop skill spawns subagents that review changed code for specific classes of problems.

There was a point, though, where this didn't always work. Depending on the model and the work being done, sometimes the main agent would decide a subagent was overkill and would instead review the changes on the main thread. This would result in less rigorous reviews, since the main agent would be influenced by all the reasoning done during implementation, which was still in context during the review.

To solve this problem, I added scripts internal to the skill that the agents uses. One script gives the main agent the review plan, including all the subagents that should be spawned. Another is called after the review is finished, and checks that the agent says it's followed the plan, including spawning all the subagents, before signing off on the review.

Here's an example of a few checks a plan may contain and the reasons it includes for why to run or skip each check:

| Check                | Plan | Why                                                      |
| -------------------- | ---- | -------------------------------------------------------- |
| Tier                 | full | 1030 lines of review surface; diff touches program logic |
| Security review      | run  | runs every cycle                                         |
| Structural agent     | run  | 1030 lines of review surface                             |
| Spec agent           | run  | written spec artifact captured                           |
| Prior-feedback agent | skip | gh auth unconfirmed; retry unsandboxed                   |
| PR report            | skip | no PR for this branch                                    |

## Skipping Checks

Related to the previous issue, sometimes the main agent would decide a particular subagent's check wasn't necessary at all, and would skip spawning the subagent for that reason. I appreciate the impulse to save time and tokens, but what I didn't appreciate was the risk that I'd deploy code thinking it had been thoroughly reviewed when it hadn't.

To solve this problem, I added per-check gating built into the skill itself. So instead of the model making the call on which checks should and shouldn't run, deterministic code decides based on things like how many files were modified and of what types. This reduces the model's inclination to make these calls on its own, since the review plans it receives are more obviously reasonable, and it can see the rules that were used to determine which runs should and shouldn't be run.

## Hacking the Rules

To ensure I can rely on the review-loop skill being run on every PR, I created a git hook that prevents a branch from being pushed if its tip isn't recorded as reviewed.

I found, though, that sometimes the LLM would disagree that the commit should be reviewed at all. For example, a commit that only made a small change to the readme file. In cases like this, sometimes the model would cheat in order to push without reviewing the commit. One way it would do that was by manually running the script for stamping the commit as reviewed even when it hadn't been.

I solved this by adding a new command for the skill to use which allowed it to explicitly mark a review as skipped along with its reasoning on why the skip was warranted. This way the model would be less motivated to find ways to hack around the skill's controls, it could still skip reviews when they really weren't necessary, and I'd have a record of when and why it chose to skip reviews so I could see if it was making the right call consistently.

---

In the process of fixing these issues, I've learned a few lessons about how to build skills in such a way that they can be improved over time:

1. Skills can hold markdown and code. Use markdown for the parts of a skill that require judgement and nondeterminism. Use code for the parts that can be solved deterministicly in order to improve the reliability and predictability of the skill.
2. Observability is important. If you don't have a record of what the skill has been doing, you don't have the data you need to know where it can be improved. Build logging into your skills.
3. LLMs tend to hack around controls when they think they know better than the rules. Build your skills so that the model has the context it needs to understand why the choice it's being asked to make is correct, and give it a safe way to opt out that also leaves a trail so you can go back and see when and why its doing so.

In general, build your skills with [double-loop learning](https://en.wikipedia.org/wiki/Double-loop_learning) in mind from the beginning. Give yourself the ability to track and measure your skills' performance so next time you decide a skill needs a fix you'll have what you need to get it done.
