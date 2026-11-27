---
name: influint-ideation
description: Use when a creator asks what to make next, brings an idea to be checked, or asks what an idea might get. Works the stage with the Influint intelligence tools: the creator's own channel first, each claim applied only as its standing allows, and no figure a tool did not return.
---

# Ideation: what to make next

Use this when a creator asks what to make next, brings an idea to be checked, or asks what an idea might get.

## What this stage answers

- **Video suggestion**: What should this channel make next, and what does its own history say each idea will do?

## Start here

1. `idea_check` with the channel id and each idea, before you say anything about how it will do: the channel's own videos it resembles, how those did against the channel's norm, and a projection when there are enough of them.
2. Before you say whether an idea is a good one: `workflow_context` with the channel id and `video-suggestion`. It returns the claims this stage may apply, sorted by how each may be applied, and the moves not to recommend.

## What you can do from here

- **Video suggestion** (workflow `video-suggestion`): `idea_check` with your channel id and an idea: which of your own videos it resembles, how those did, and what that projects. `workflow_context` with this workflow's id returns what your own model may weight an idea by and what it must treat as untested. Influint runs the full batch of ideas on request.

## What the answers are built from

- the channel's OWN past videos first: which shapes beat its median, which sequels held, what the audience just saw
- the format library and each format's observed lift
- the niche corpus and trending, scored against each channel's own median
- subjects the channel used recently, to exclude them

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

- Never choose a view count: a projection is the tool's arithmetic, or it is absent.
- Never cite one of the channel's videos that no tool returned.
- Never fill a slate with variations of the single best-scoring shape.
