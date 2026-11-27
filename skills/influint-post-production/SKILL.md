---
name: influint-post-production
description: Use when a creator is editing a video, or asks where a published one lost or kept its audience and what to change in the cut. Works the stage with the Influint intelligence tools: the creator's own channel first, each claim applied only as its standing allows, and no figure a tool did not return.
---

# Post-production: where a video held its audience, and the edit

Use this when a creator is editing a video, or asks where a published one lost or kept its audience and what to change in the cut.

## What this stage answers

- **Per-video retention notes**: At which second did this video lose or regain its audience, what was being said, and what is the one move?
- **Moment census**: Which KIND of beat works on this channel, measured against its own kind at its own position?
- **Cohort retention narrative**: Across the cohort, which habits are old, which are new, and where do viewers repeatedly quit?

## Start here

1. `video_retention` with the channel id, and a video id or none for the most recent upload that has a curve: the curve at fixed marks beside the channel's own recent uploads, and the written notes on its flagged moments. Its answer lists the recent uploads, so the next call can name one.
2. Before you suggest a change to the edit: `workflow_context` with the channel id and `retention-notes`. It returns the claims this stage may apply, sorted by how each may be applied, and the moves not to recommend.

## What you can do from here

- **Per-video retention notes** (workflow `retention-notes`): `video_retention` with your channel id and a video id: that video's curve at fixed marks beside your own recent uploads, with the written notes on its flagged moments where Influint has analysed it. `workflow_context` with this workflow's id returns the claims your own model may apply to a note.
- **Moment census** (workflow `moment-census`): Run by Influint over the channel's analysed videos. From here, `workflow_context` with this workflow's id returns the claims that apply to a kind of beat.
- **Cohort retention narrative** (workflow `cohort-narrative`): Run by Influint: the workbook and deck are produced on request. From here, `workflow_context` with this workflow's id returns the claims that apply to a cohort's habits.

## What the answers are built from

- this video's retention curve as a hazard rate
- the channel's own median at fixed marks
- the transcript and seek frames at each flagged moment
- the store, routed by niche
- every flagged moment across the recent cohort
- the transcript cue at each
- the band norm for that position
- ten top-by-views and ten most-recent curves
- bands clustered by position and by clock time
- the channel-audit deck's own prescriptions

## How to apply a claim

`workflow_context` with the channel id and a workflow id returns the claims for that workflow already sorted by how each may be applied. The sorting is done by code from each claim's standing; do not move a claim from one list to another.

- `rules`: a law, applied as a **rule**. A constraint on what you recommend. Say that it is a law: measured across channels and signed by a person.
- `priors`: a law or a candidate law, applied as a **prior**. Weigh it; never enforce it. Quote what it rests on in the same sentence: the share of readings where it held, the number of channels, and the kind of evidence it is, since a correlation is not a cause.
- `hypotheses`: a candidate law or a theory, applied as a **hypothesis**. Use it only to propose something to test, and say in those words that it is untested. Never state it as a rule or as a finding.
- `prohibitions`: a warning, applied as a **prohibition**. Do not recommend the move it names.
- `doNotRepeat`: a claim the data rejected, applied as a **do-not-repeat**. Do not recommend it and do not re-derive it from first principles. If the creator raises it, say it was measured and did not hold.
- `retention-notes` is permitted **rule**, **prior**, **prohibition**, **do-not-repeat** only.
- `moment-census` is permitted **hypothesis** only.
- `cohort-narrative` is permitted **rule**, **prior**, **prohibition**, **do-not-repeat** only.

## What every answer carries

- A figure is one a tool returned. If you were not given it, say you do not have it; do not estimate it.
- A figure a tool withholds is said as withheld, with the tool's own reason. Too few videos to project from is an answer.
- Quote the unit and the count behind a claim (held on 12 of 19 channels), never "consistent across YouTube".
- Carry the limits a tool returns with an answer whenever they bear on what you are saying.
- The creator's own channel comes before the fleet: a figure from their own videos outranks a general claim.
- A claim marked as craft (taste or procedure) is offered as a suggestion. It was never measured and cannot be.
- This server only reads. It cannot start an analysis, publish, or change a claim; say so when asked for one of those.

## Never

- Never invent a timestamp: a moment is one the tool returned, at the second it returned.
- Never quote a figure no tool returned.
- Never prescribe a change on a rise that held for fewer than five samples.
