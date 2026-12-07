---
title: The Rules Were Written Down. Nothing Was Counting.
---

## What happened

I wrote two rules into my agent's instructions: at most three review rounds per pull request, and no mutation testing unless I ask.

A few days later I looked at one session's cost. 85 subagents, $93. 60 of them were reviews, $63. One pull request got six review rounds. In the same session the agent wrote "don't run mutation testing" into its own plan, then ran it twice.

The rules were there, loaded into every session. Nothing was counting.

## The first fix was the wrong shape

I am a beginner again with agents, so I try to do the beginner thing: build something small, then check it against reality before I trust it.

My first version was a hook that runs before each tool call. It had three rules, written as regular expressions: deny a subagent whose brief asks for mutation testing, deny a review that names a different review skill, deny the fourth review round on a PR.

Then it stopped firing. Four days, about 2,700 checks, no denials after the first day. I couldn't tell whether the agents had started following the rules or whether the hook had gone blind.

## Replaying a month of sessions

So I replayed every recorded session from the last month through the same rules. The answer was both.

The agents had improved. Two pull requests stopped at exactly three review rounds.

The hook was also blind in two places. None of the recent review subagents named a skill at all, so a rule that only fires when a different skill is named saw nothing. And reviews that weren't tied to a PR number couldn't be counted.

It was also wrong in two places. It blocked one of my own analysis scripts, because a regular expression inside a heredoc contained the name of a mutation testing tool after a pipe character. And "break the page and watch the test fail" means mutation testing in a review but plain red-green TDD when you write a new test. A regex can't tell those apart.

## Looking at what already exists

Before fixing any of that, I looked at what other tools already do. Most of my hook was already covered. Claude Code's permission rules handle static denies. Its `prompt` hooks let a model judge a natural-language rule before a tool call. Several projects block dangerous commands. Others analyze sessions afterwards.

What I couldn't find was the boring part: counting. Review rounds per pull request, across sessions and worktrees. Subagents per session, now that Claude Code has removed its built-in per-session cap. The same behavior in Claude Code and Codex. And a way to replay your history to see what a limit would have stopped before you turn it on.

## What I kept

I deleted the intent-guessing rules from the defaults and kept the counting:

- the fourth review round on a PR is denied, wherever the session runs;
- a session that reaches its subagent limit can't start another;
- a small config file sets the numbers;
- `agent-rules replay` shows what your limits would have denied.

On a month of my personal sessions, the defaults would have stopped three sessions that ran past 50 subagents, one of them at 355, and 11 extra review rounds.

It's open source: [github.com/sddtc/agent-rules](https://github.com/sddtc/agent-rules).

## What I'm asking people

When your agent breaks a rule you wrote down, how do you find out? During the session, in review, or when the bill arrives?
