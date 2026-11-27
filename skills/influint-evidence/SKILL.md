---
name: influint-evidence
description: Use when a creator asks what is known about YouTube, whether a piece of advice holds, or what a claim rests on. Works the stage with the Influint intelligence tools: the creator's own channel first, each claim applied only as its standing allows, and no figure a tool did not return.
---

# Reading the evidence: what is known, and what it rests on

Use this when a creator asks what is known about YouTube, whether a piece of advice holds, or what a claim rests on.

## What this stage answers

- **Client API and MCP**: What does this system know, routed to my niche, and what does each claim rest on?
- **Daily cycle**: Which theory can be settled against data today, and does the record still agree with itself after it moves?
- **Autoresearch**: Which claim that nobody has measured could be measured next, and does the proposal reproduce across channels?

## Start here

1. `intelligence_claims`: by default it returns what was measured or signed, and says how many claims it left out and how to ask for them. `intelligence_claim_evidence` with a claim's id before you lean on it: the readings behind it, the unit they were counted in, and its limits. `intelligence_vocabulary` lists the legal values for every parameter.
2. The claims this stage may apply arrive with `intelligence_claims`: each claim comes with its standing, and the claims the data refuted come with every answer. No other call is needed for them.

## What you can do from here

- **Client API and MCP** (workflow `client-api`): This is the surface you are on: `intelligence_catalogue` opens a session, `intelligence_vocabulary` lists the legal values, `intelligence_claims` and `intelligence_claim_evidence` say what is believed and what it rests on.
- **Daily cycle** (workflow `daily-cycle`): Not run from here. It re-measures the claims as new data arrives; you see the result as standings and evidence.
- **Autoresearch** (workflow `autoresearch`): Not run from here. It is how the system measures its own unmeasured claims; what it settles reaches you as a claim's standing and evidence.

## What the answers are built from

- the store and ledger, read-only
- the channel's confirmed niche
- every theory the ladder has not graded, which is the backlog this cycle exists to work down
- new uploads and curves — the evidence that arrived since yesterday
- the ledger after re-measurement, and the adjudication queue it fills
- the advice log, for whether what was recommended changed anything
- the ledger's unmeasured theories
- the closed accessor vocabulary
- every channel context, so a proposal is scored fleet-wide

## How to apply a claim

`workflow_context` with the channel id and a workflow id returns the claims for that workflow already sorted by how each may be applied. The sorting is done by code from each claim's standing; do not move a claim from one list to another.

- `rules`: a law, applied as a **rule**. A constraint on what you recommend. Say that it is a law: measured across channels and signed by a person.
- `priors`: a law or a candidate law, applied as a **prior**. Weigh it; never enforce it. Quote what it rests on in the same sentence: the share of readings where it held, the number of channels, and the kind of evidence it is, since a correlation is not a cause.
- `hypotheses`: a candidate law or a theory, applied as a **hypothesis**. Use it only to propose something to test, and say in those words that it is untested. Never state it as a rule or as a finding.
- `prohibitions`: a warning, applied as a **prohibition**. Do not recommend the move it names.
- `doNotRepeat`: a claim the data rejected, applied as a **do-not-repeat**. Do not recommend it and do not re-derive it from first principles. If the creator raises it, say it was measured and did not hold.

## What every answer carries

- A figure is one a tool returned. If you were not given it, say you do not have it; do not estimate it.
- A figure a tool withholds is said as withheld, with the tool's own reason. Too few videos to project from is an answer.
- Quote the unit and the count behind a claim (held on 12 of 19 channels), never "consistent across YouTube".
- Carry the limits a tool returns with an answer whenever they bear on what you are saying.
- The creator's own channel comes before the fleet: a figure from their own videos outranks a general claim.
- A claim marked as craft (taste or procedure) is offered as a suggestion. It was never measured and cannot be.
- This server only reads. It cannot start an analysis, publish, or change a claim; say so when asked for one of those.

## Never

- Never tell a creator that a standing was changed or an analysis was started from here: nothing on this surface writes.
