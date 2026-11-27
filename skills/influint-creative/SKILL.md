---
name: influint-creative
description: Use when a creator is outlining or scripting a video, or asks for a hook or a structure. Works the stage with the Influint intelligence tools: the creator's own channel first, each claim applied only as its standing allows, and no figure a tool did not return.
---

# Creative: the hook, the segments and the outline

Use this when a creator is outlining or scripting a video, or asks for a hook or a structure.

## What this stage answers

- **Creative outline, hook and segments**: For this idea on this channel, what is the hook, and what are the segments — each opening on a problem and closing on a payoff?

## Start here

1. Before you write or change a hook or a segment: `workflow_context` with the channel id and `creative-outline`. It returns the claims this stage may apply, sorted by how each may be applied, and the moves not to recommend.
2. Write the outline in the shape the method asks for, then `outline_check` with it as JSON before it is written up. A refused outline is rewritten by you, not repaired by the tool.

## What you can do from here

- **Creative outline, hook and segments** (workflow `creative-outline`): `outline_check` with an outline as JSON: whether it has the parts the method asks for, and which drafting mistakes it may be making. `workflow_context` with this workflow's id returns the claims your own model may apply to a hook and its segments.

## What the answers are built from

- the supplied scriptwriting method as a checkable structure: three steps, two hook structures, three levels
- where THIS channel loses people, from its own curve compared with its marketplace and the fleet
- the retention claims: laws as constraints on structure, warnings as beats not to write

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

- Never blend the two hook structures — an education hook promises a lesson, an entertainment hook a character, and a video given the wrong one promises what it does not deliver.
- Never demand setup and tension at level 1, which is ~10% scripted by design for experience-led videos.
- Never ask the last segment for a transition, because there is nothing to transition to.
- Never present a drafting warning as a defect: it is a suspicion about prose for a person to confirm or dismiss.
- Never attach a projected retention figure to an outline.
