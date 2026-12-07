---
title: My Agent Ignored the Rules I Wrote Down. In the End I Only Built a Counter.
---

my-closet is a small mini-program I build on my own. A Claude Code session that started on December 1 spawned 85 subagents over several days and cost $93. Sixty of them were code reviews, $63. PR #240 went through six review rounds.

My delivery standard said "merge once it passes verification." I meant tests pass and the requirement is done. The agent read it as "merge once every review finding is fixed." So every fix triggered another review, and every review found something new and small.

Afterwards I added the rules to my delivery playbook: at most two fix-forwards per PR, so at most three review rounds counting the first full review, and no mutation testing unless I ask for it. Another session, the one rewriting that playbook, wrote "don't run mutation testing" into the document and then ran it twice. Whether a rule lives in AGENTS.md, a playbook, or memory, it gets loaded every time and nothing enforces it.

### The first version: three regexes

Claude Code and Codex both support PreToolUse hooks. Before each tool call, the call is handed as JSON to an external program, which can answer deny with a reason. The reason goes back to the agent as the tool result. On December 4 I hooked up a Node script with three rules: deny a subagent whose brief asks for mutation testing; deny a review that names a review skill other than pstack:interrogate; deny the fourth review round on a PR, where review seats spawned within two minutes of each other count as one round.

Replayed against the session that started on December 1, it would have denied 32 mutation-testing calls, 25 reviews using other skills, and 4 extra review rounds. Installed globally, it denied 5 calls on the first day, 4 of them my own install tests. Then it went quiet: more than 2,700 decisions over four days, and after the first day it denied only one more call, today, and that one was wrong.

### Better agents, or a blind hook?

I replayed every session on my machine since November through the same rules: 172 sessions, 56,000 tool calls, 1,348 subagent spawns.

It was both. PRs 307 and 311 each stopped after the third review round, so the agents really were following the process. But none of the 19 reviews after December 5 named a skill in its brief, and the second rule only fires when a different skill is named. A rule that says "you must use X" can't be enforced by blocking "you used Y"; that misses "you said nothing." Reviews outside a PR, such as "review of loader diff," had no PR number, so there was nothing to count.

Today's wrong denial hit an analysis script I had the agent write. The script was written to a file through a heredoc containing the regex `mutation|变异|stryker|改坏`, and the rule saw a mutation testing tool's name right after a pipe and treated it as being run. That one is easy to fix: strip heredoc bodies and quoted strings and look only at the part of the command that executes.

The other one can't be fixed. The brief for reviewing PR #237 asked to "temporarily break the corresponding code and see whether the tests go red," which is the mutation testing I wanted to forbid. The brief for implementing #239 asked the new end-to-end journeys to "temporarily change the expected text or break the corresponding page, watch it go red, then restore it," which is red-green testing, the thing I want. A regex only sees "break" and "go red" and can't tell which is which.

### What already exists

Then I looked at existing tools. For judging intent there is a better option: Claude Code hooks support a `prompt` type, which has a model judge a natural-language rule at PreToolUse before deciding whether to deny. The cost is a model call per decision, and the result is not deterministic. Fixed prohibitions belong in permission rules or Codex's `prefix_rule`. Several projects already block dangerous commands, and others analyze sessions afterwards. Of my three regexes, the mutation-testing and review-skill rules would be better served by a prompt hook or a permission rule.

What I didn't find was counting. Review rounds on a PR have to add up across sessions and worktrees; in my-closet, reviews mostly run in their own worktrees, so counting per directory or per session resets to zero. Subagents per session too: Claude Code used to cap a session at 200, and since v2.1.224 that environment variable does nothing. Rules like these need no understanding of intent and no model call per tool call, and one hook with one set of numbers works in both Claude Code and Codex.

### What it does now

So I cut it down to counting. Review rounds add up per repository and PR. Once a session reaches its subagent limit (50 by default), new spawns are denied. The numbers live in a JSON config, one for the user and one per repository, and `null` turns a limit off. The old regexes became optional patterns in the config. My own config keeps them, but they are no longer the default. There is also a replay command that runs your history through the current config, so you can see what it would have denied before you choose the numbers.

Adding tests during the rewrite turned up an undercount. The check for "this is a fix task, not a review" matched the word fix anywhere, so on December 6 "Incremental review PR 312 fix" was treated as a fix task and one round went uncounted. Now only a brief that starts with a fix-type verb counts as a fix.

When a call is denied, the agent receives this:

```
[agent-rules] PR #7 has had 3 review rounds; the limit is 3. Stop reviewing, file the remaining findings as follow-ups, and let the user decide.
```

On the 14 sessions in my personal repositories, the defaults would have stopped 3 sessions that went past 50 subagents, one of which reached 355, plus 11 extra review rounds. That is a small sample; it only says roughly where the numbers belong.

The code is at [github.com/sddtc/agent-rules](https://github.com/sddtc/agent-rules).

### What I haven't worked out

I don't have an answer yet for rules of the form "you must do X." Counting only catches doing too much. Codex is harder still: the subagent brief is encrypted and there is no skill event, so the same rule sees different things in the two tools.

In Claude Code's issue tracker I found one person who had built their own hooks and audited 25 blocks, 22 of them real violations, and another whose ordinary prompt made the agent spawn thirty to forty subagents per session, so that two sessions used more than sixty percent of a week's quota. I asked them under their posts: do you find out during the session, in review, or when the bill arrives? I'm waiting to hear back.
