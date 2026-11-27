---
name: influint-packaging
description: Use when a creator is drafting or choosing a title or a thumbnail, or asks which packaging works on their channel. Works the stage with the Influint intelligence tools: the creator's own channel first, each claim applied only as its standing allows, and no figure a tool did not return.
---

# Packaging: titles and thumbnails

Use this when a creator is drafting or choosing a title or a thumbnail, or asks which packaging works on their channel.

## What this stage answers

- **Packaging brief**: Which title shapes, frameworks and lengths work on THIS channel, and what does the evidence base say about packaging beside them?
- **Packaging concept**: For this idea on this channel, what would a package look like that obeys every packaging rule we hold, and which rules did it obey?

## Start here

1. `title_check` with the channel id and each draft title: the shapes it fits and how the channel's own titles in each shape scored. `channel_deliverable` with kind `packaging-brief` for what works on this channel as a whole.
2. Before you judge a title or a thumbnail, or say how to change one: `workflow_context` with the channel id and `packaging-brief`. It returns the claims this stage may apply, sorted by how each may be applied, and the moves not to recommend.

## What you can do from here

- **Packaging brief** (workflow `packaging-brief`): `channel_deliverable` with kind `packaging-brief` for the whole brief, and `title_check` with your channel id and a draft title: the shapes it fits and how your own titles in each shape scored.
- **Packaging concept** (workflow `packaging-concept`): Run by Influint: the concept image is rendered on its own machine. From here, `workflow_context` with this workflow's id returns the packaging claims and says which were withheld.

## What the answers are built from

- click-through as Studio reports it, never views over impressions
- the channel's own format library, scored on its own age-normalised outlier scores, with the era flag carried through
- the practitioner title frameworks this channel has actually used, looked up on its own catalogue
- title length as a position in the marketplace's distribution
- the thumbnail's pixel statistics against click-through on this channel, beside the fleet reading and its date
- the packaging claims: laws as rules, measured candidate-laws as priors, theories as things to test, warnings and refuted claims as moves not to make
- the channel's OWN top thumbnails by first-28-day CTR, for its visual grammar
- the format the idea belongs to and its observed lift
- the packaging claims: laws as constraints, MEASURED candidate-laws as weighted priors with their evidence attached, warnings as negatives, refuted claims as things not to reach for

## How to apply a claim

`workflow_context` with the channel id and a workflow id returns the claims for that workflow already sorted by how each may be applied. The sorting is done by code from each claim's standing; do not move a claim from one list to another.

- `rules`: a law, applied as a **rule**. A constraint on what you recommend. Say that it is a law: measured across channels and signed by a person.
- `priors`: a law or a candidate law, applied as a **prior**. Weigh it; never enforce it. Quote what it rests on in the same sentence: the share of readings where it held, the number of channels, and the kind of evidence it is, since a correlation is not a cause.
- `hypotheses`: a candidate law or a theory, applied as a **hypothesis**. Use it only to propose something to test, and say in those words that it is untested. Never state it as a rule or as a finding.
- `prohibitions`: a warning, applied as a **prohibition**. Do not recommend the move it names.
- `doNotRepeat`: a claim the data rejected, applied as a **do-not-repeat**. Do not recommend it and do not re-derive it from first principles. If the creator raises it, say it was measured and did not hold.
- `packaging-concept` is permitted **rule**, **prior**, **prohibition**, **do-not-repeat** only.

## What every answer carries

- A figure is one a tool returned. If you were not given it, say you do not have it; do not estimate it.
- A figure a tool withholds is said as withheld, with the tool's own reason. Too few videos to project from is an answer.
- Quote the unit and the count behind a claim (held on 12 of 19 channels), never "consistent across YouTube".
- Carry the limits a tool returns with an answer whenever they bear on what you are saying.
- The creator's own channel comes before the fleet: a figure from their own videos outranks a general claim.
- A claim marked as craft (taste or procedure) is offered as a suggestion. It was never measured and cannot be.
- This server only reads. It cannot start an analysis, publish, or change a claim; say so when asked for one of those.

## Never

- Never say anything about what a thumbnail depicts — faces, text, focal points: only its pixel statistics are read, and the brief says so rather than implying the rest was checked.
- Never present one channel's pixel correlation as a rule when the fleet reading does not reproduce it.
- Never give a framework a number it did not earn on this channel's own uploads.
- Never call a shape on fewer than three uploads a finding.
- Never compute click-through as views over impressions.
- Never present a concept image as a real thumbnail or as tested.
- Never attach a projected click-through rate to an image.
- Never apply a theory as a constraint on a design.
