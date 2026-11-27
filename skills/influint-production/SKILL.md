---
name: influint-production
description: Use when a creator is planning a shoot: how long a video should run, how often to publish, what it will cost, or where a sponsor read sits. Works the stage with the Influint intelligence tools: the creator's own channel first, each claim applied only as its standing allows, and no figure a tool did not return.
---

# Production: length, cadence, cost and the sponsor read

Use this when a creator is planning a shoot: how long a video should run, how often to publish, what it will cost, or where a sponsor read sits.

## What this stage answers

- **Production and post plan**: What will this video cost to make, how long should it run, and where does the sponsor read sit?

## Start here

1. `channel_deliverable` with the channel id and kind `production-plan`. It is computed from the channel's own numbers with no model involved, so quote it and do not re-derive it.
2. Before you advise on anything the plan does not state: `workflow_context` with the channel id and `production-plan`. It returns the claims this stage may apply, sorted by how each may be applied, and the moves not to recommend.

## What you can do from here

- **Production and post plan** (workflow `production-plan`): `channel_deliverable` with kind `production-plan`: computed from the channel's own numbers, with no model involved.

## What the answers are built from

- this channel's own runtime, cadence and average view duration against its marketplace and the fleet
- the moment census: which kind of beat works on this channel, measured against its own kind
- the production and editing claims, which today are warnings and theories rather than laws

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

- Never recommend moving an ad to after a reveal or payoff — viewers feel released and leave. This is OPERATOR DIRECTION carried in the segment prompts, not a measured law, and it is stated as such.
- Never quote average view duration without its average percentage viewed: they trade off as runtime grows, so either can be moved by re-cutting length without holding anyone a second longer.
- Never give a runtime target from a fleet median when the channel has its own distribution.
- Never state a cadence for a channel whose uploads are bursty, where the median is an artefact of a bimodal spread.
