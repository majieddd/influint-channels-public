---
name: influint-channel-audit
description: Use when a creator asks how their channel is doing, which of clickability, watchability and replayability to work on first, or what to do next. Works the stage with the Influint intelligence tools: the creator's own channel first, each claim applied only as its standing allows, and no figure a tool did not return.
---

# Channel audit: where the channel stands and what to do next

Use this when a creator asks how their channel is doing, which of clickability, watchability and replayability to work on first, or what to do next.

## What this stage answers

- **Action list**: In order of viewers recoverable, what should this creator do next, and how well is each move evidenced?
- **Channel audit deck**: Which of clickability, watchability and replayability is this channel's priority, and what is the next move on each?

## Start here

1. `channel_brief` with the channel id: the ordered moves, each with its evidence and its limits. Then `channel_facts` for where the channel sits against its own marketplace. Give the moves in the order they come back: they are ordered by arithmetic.
2. Before you recommend anything the brief does not list: `workflow_context` with the channel id and `action-list`. It returns the claims this stage may apply, sorted by how each may be applied, and the moves not to recommend.

## What you can do from here

- **Action list** (workflow `action-list`): `channel_brief` with your channel id: the ordered moves, each with the evidence and the limits behind it. `channel_deliverable` with kind `action-plan` is the same list as a document.
- **Channel audit deck** (workflow `channel-audit`): Run by Influint: the audit deck and its data sheet are produced on request. From here, `channel_facts` says where the channel sits against its marketplace and `channel_deliverable` with kind `channel-standing` is the written version.

## What the answers are built from

- the channel's curves
- its format library and cadence
- the ledger, for the confidence on each move
- the views basis the channel is scored on
- the channel's Studio or Analytics rollups per trailing window
- its per-video first-28-day figures
- the format library
- the store, routed by niche — including what is held about how the platform distributes a video and who the audience on the far end of the funnel is

## How to apply a claim

`workflow_context` with the channel id and a workflow id returns the claims for that workflow already sorted by how each may be applied. The sorting is done by code from each claim's standing; do not move a claim from one list to another.

- `rules`: a law, applied as a **rule**. A constraint on what you recommend. Say that it is a law: measured across channels and signed by a person.
- `priors`: a law or a candidate law, applied as a **prior**. Weigh it; never enforce it. Quote what it rests on in the same sentence: the share of readings where it held, the number of channels, and the kind of evidence it is, since a correlation is not a cause.
- `prohibitions`: a warning, applied as a **prohibition**. Do not recommend the move it names.
- `doNotRepeat`: a claim the data rejected, applied as a **do-not-repeat**. Do not recommend it and do not re-derive it from first principles. If the creator raises it, say it was measured and did not hold.
- A theory is not applied at this stage in any way. The answer counts the ones it held back, under `withheld`.

## What every answer carries

- A figure is one a tool returned. If you were not given it, say you do not have it; do not estimate it.
- A figure a tool withholds is said as withheld, with the tool's own reason. Too few videos to project from is an answer.
- Quote the unit and the count behind a claim (held on 12 of 19 channels), never "consistent across YouTube".
- Carry the limits a tool returns with an answer whenever they bear on what you are saying.
- The creator's own channel comes before the fleet: a figure from their own videos outranks a general claim.
- A claim marked as craft (taste or procedure) is offered as a suggestion. It was never measured and cannot be.
- This server only reads. It cannot start an analysis, publish, or change a claim; say so when asked for one of those.

## Never

- Never estimate a gain for a move beyond the one the tool gave.
- Never cite a measurement as backing a move when the tool says it comes from another marketplace or another views basis.
- Never state a figure for a channel that no tool returned.
- Never present a theory as a finding.
- Never give a recommendation without checking it against the claims the data refuted.
