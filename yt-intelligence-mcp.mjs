#!/usr/bin/env node
/**
 * Influint channel intelligence, as an MCP server.
 *
 * Download this one file, set two environment variables, point any MCP client
 * at it. It proxies to the read-only HTTP API, so what it can do is exactly
 * what a key is allowed to read: look at the evidence base and one channel's
 * prioritised actions. It cannot start an analysis, publish anything, or move
 * a claim's standing.
 *
 * ZERO DEPENDENCIES, and that is the whole point. The MCP stdio transport is
 * newline-delimited JSON-RPC 2.0, which is about a hundred lines to speak
 * directly. Depending on the SDK would mean an npm install, a version to pin
 * and a lockfile to go wrong on someone else's machine, in exchange for
 * nothing this file needs. Node 18 or newer is the only requirement (it uses
 * the built-in fetch).
 *
 * THE TOOL TABLE BELOW IS GENERATED and must not be hand-edited. It is one
 * rendering of `src/lib/intelligence/tools.ts`, the same table the HTTP route
 * and the client documents render, so the four hand-written lists that used to
 * describe these tools cannot drift apart again. This file cannot import that
 * module — TypeScript, a path alias and a bundler are the three things its
 * design refuses — and it must not fetch the table at startup either, because
 * then an offline or unconfigured connector would publish NO tools, which is a
 * worse failure than a stale list and an invisible one. So the table is
 * generated in, and a test regenerates it and fails on any difference:
 *
 *   npx vitest run tests/intelligence/tools.test.ts          # checks it
 *   UPDATE_CONNECTOR=1 npx vitest run tests/intelligence/tools.test.ts   # rewrites it
 *
 *   YT_INTELLIGENCE_URL=https://<host>/api/intelligence \
 *   YT_INTELLIGENCE_KEY=<key> \
 *   node yt-intelligence-mcp.mjs
 *
 * Claude Desktop / Claude Code config:
 *
 *   {
 *     "mcpServers": {
 *       "yt-intelligence": {
 *         "command": "node",
 *         "args": ["/absolute/path/to/yt-intelligence-mcp.mjs"],
 *         "env": {
 *           "YT_INTELLIGENCE_URL": "https://<host>/api/intelligence",
 *           "YT_INTELLIGENCE_KEY": "<key>"
 *         }
 *       }
 *     }
 *   }
 *
 * SETTINGS A USER MAY CHANGE go in the same `env` block, each under
 * YT_INTELLIGENCE_<NAME>: how many claims a tool returns when a call does not
 * say (CLAIM_LIMIT, PROHIBITION_LIMIT, WORKFLOW_LIMIT), the most one answer
 * may weigh (MAX_RESULT_TOKENS), a length asked of the assistant
 * (ANSWER_WORDS), and whether the full output schemas are published
 * (OUTPUT_SCHEMAS). All are optional. The first four are applied where the
 * answer is built and the answer says what was left out; the length is a
 * request an assistant may run past. The connect page lists each with what
 * applies when it is left out and what moving it costs. Their rows are in the
 * generated block below, from the one settings table
 * (`src/lib/intelligence/settings.ts`), and a value that cannot be used is
 * refused on every call, by name.
 */

const BASE = (process.env.YT_INTELLIGENCE_URL || "").replace(/\/+$/, "");
const KEY = process.env.YT_INTELLIGENCE_KEY || "";
const NAME = "yt-intelligence";
const VERSION = "1.4.0";
const DEFAULT_PROTOCOL = "2024-11-05";

/**
 * Every tool description says what the answer RESTS ON, not just what it
 * returns — including its caps and their defaults, which are composed from the
 * same numbers the server validates against. A model told "the claims for this
 * niche" will state them as fact; one told "most of these have never been
 * measured, and each carries how well it has held up" will pass that on. The
 * whole system is built to avoid handing over a number without its basis, and
 * this is the last place it can be dropped.
 *
 * `outputSchema` is here so an agent writing a SCRIPT against these tools knows
 * the field names without parsing a string and guessing. It is deliberately not
 * closed: a client that validated `structuredContent` strictly would otherwise
 * fail the whole call the first time the server adds a field.
 */
// ── BEGIN GENERATED TOOL TABLE ─────────────────────────────────────────────
const TOOLS = [
  {
    "name": "intelligence_state",
    "canonicalName": "state",
    "category": "orient",
    "path": "state",
    "title": "State of the evidence",
    "description": "How much of the YouTube knowledge base is actually measured, how many claims share a single test, and what is waiting on a human decision. It also carries, in plain words, what the probe battery can and cannot measure. Call this first: it is the cheapest way to know what the rest of the answers are worth.",
    "returns": "One object of counts, plus the sentence saying what is measurable at all.",
    "annotations": {
      "title": "State of the evidence",
      "readOnlyHint": true,
      "openWorldHint": false
    },
    "inputSchema": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    },
    "outputSchema": {
      "type": "object",
      "properties": {
        "standings": {
          "type": "object",
          "description": "Live claims per standing: law, candidate-law, theory, warning, rejected.",
          "additionalProperties": {
            "type": "number"
          }
        },
        "claims": {
          "type": "number",
          "description": "Live claims on the store, merged duplicates excluded."
        },
        "bound": {
          "type": "number",
          "description": "Claims bound to a probe, so a run can measure them."
        },
        "measured": {
          "type": "number",
          "description": "Claims carrying at least one reading."
        },
        "independentlyMeasured": {
          "type": "number",
          "description": "Measured claims that do not share their test with another claim."
        },
        "sharingATest": {
          "type": "number",
          "description": "Claims riding a probe another claim also rides. A tally of measured claims counts these more than once."
        },
        "settledContradictions": {
          "type": "number",
          "description": "Pairs bound to one probe in opposite directions where the ledger settled which holds."
        },
        "openForAHuman": {
          "type": "number",
          "description": "Queued items only a person may settle."
        },
        "reach": {
          "type": "string",
          "description": "What the probe battery can and cannot measure, and how much of the store carries any measurement at all. Rendered from the lists beside the battery, not written for this answer."
        },
        "generatedAt": {
          "type": "string"
        }
      },
      "required": [
        "standings",
        "claims",
        "bound",
        "measured",
        "reach",
        "generatedAt"
      ],
      "description": "One object of counts, plus the sentence saying what is measurable at all."
    }
  },
  {
    "name": "intelligence_catalogue",
    "canonicalName": "catalogue",
    "category": "channels",
    "path": "catalogue",
    "title": "Everything on offer",
    "description": "The whole opening of a session in one call: how much of the store is measured and what the probe battery reaches, the channels you can read, and the register of workflows saying how a claim may be applied. It returns each of those three answers exactly as its own tool returns it — nothing here is summarised or trimmed, so what you get is the three calls, not a digest of them. Start here; then use `vocabulary` for the legal values of every parameter.",
    "returns": "The state answer, the channel list and the workflow register, verbatim.",
    "annotations": {
      "title": "Everything on offer",
      "readOnlyHint": true,
      "openWorldHint": false
    },
    "inputSchema": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    },
    "outputSchema": {
      "type": "object",
      "properties": {
        "state": {
          "type": "object",
          "description": "Exactly what the state tool returns; that tool's output schema names every field.",
          "properties": {
            "reach": {
              "type": "string",
              "description": "What the probe battery can and cannot measure, and how much of the store carries any measurement at all. Rendered from the lists beside the battery, not written for this answer."
            },
            "claims": {
              "type": "number",
              "description": "Live claims on the store, merged duplicates excluded."
            },
            "measured": {
              "type": "number",
              "description": "Claims carrying at least one reading."
            }
          }
        },
        "channels": {
          "type": "array",
          "description": "Exactly what the channels tool returns, largest catalogue first.",
          "items": {
            "type": "object",
            "properties": {
              "channelId": {
                "type": "string"
              },
              "name": {
                "type": "string",
                "description": "Its name, or the id when nothing has measured it yet."
              },
              "niche": {
                "type": [
                  "string",
                  "null"
                ],
                "description": "The marketplace, only when a HUMAN confirmed it. A proposal tags nothing and reads as null."
              },
              "scaleBand": {
                "type": [
                  "string",
                  "null"
                ]
              },
              "videos": {
                "type": "number",
                "description": "Uploads in the catalogue."
              },
              "measurableVideos": {
                "type": "number",
                "description": "Uploads a probe can read, usually fewer."
              }
            },
            "required": [
              "channelId",
              "name",
              "videos"
            ]
          }
        },
        "access": {
          "type": "string",
          "description": "Present for a creator's sign-in or key, absent for the operator. Says that the channels listed are the ones that account was given and that the service holds others it does not list. Repeat it when asked which channels can be read; do not explain a short list any other way."
        },
        "workflows": {
          "type": "array",
          "description": "Exactly what the workflows tool returns.",
          "items": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string",
                "description": "Pass this to the workflow tool."
              },
              "name": {
                "type": "string"
              },
              "department": {
                "type": "string",
                "description": "Which deliverable it belongs to."
              },
              "question": {
                "type": "string",
                "description": "The one question it answers."
              },
              "looksAt": {
                "type": "array",
                "items": {
                  "type": "string"
                },
                "description": "What it reads."
              },
              "applies": {
                "type": "array",
                "items": {
                  "type": "string"
                },
                "description": "The application modes it is permitted: rule, prior, hypothesis, prohibition, do-not-repeat. Anything else is filtered out."
              },
              "produces": {
                "type": "string"
              },
              "writesBack": {
                "type": "string",
                "description": "What it records so the next workflow starts further along."
              },
              "neverDoes": {
                "type": "array",
                "items": {
                  "type": "string"
                },
                "description": "Prohibitions on the workflow itself, not on the advice."
              },
              "entry": {
                "type": "string",
                "description": "What you can do with this workflow from here: the tool to call, or that Influint runs it and what reaches you."
              },
              "status": {
                "type": "string",
                "description": "`planned` when it is not implemented yet — a stated gap, never a claim."
              }
            },
            "required": [
              "id",
              "name",
              "question",
              "applies",
              "produces"
            ]
          }
        }
      },
      "required": [
        "state",
        "channels",
        "workflows"
      ],
      "description": "The state answer, the channel list and the workflow register, verbatim."
    }
  },
  {
    "name": "intelligence_vocabulary",
    "canonicalName": "vocabulary",
    "category": "orient",
    "path": "vocabulary",
    "title": "Legal values and caps",
    "description": "The legal values for every parameter in this API, read from the store rather than asserted: the standings and the only modes each may be applied in, the claim categories present, the marketplaces claims are scoped to BESIDE the marketplaces channels are confirmed in (they are different sets, and the difference decides whether passing a niche reaches anything), the probe ids with how many claims each carries, the unit nouns, the ladder's own thresholds, and every cap with its default and the field it reports itself in. Read this before guessing a value: a value outside a closed vocabulary is refused with its reason, and an open one is answered with a routing line saying what it actually reached.",
    "returns": "The legal values of every parameter, the ladder's thresholds, the caps, and the refusal rules.",
    "annotations": {
      "title": "Legal values and caps",
      "readOnlyHint": true,
      "openWorldHint": false
    },
    "inputSchema": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    },
    "outputSchema": {
      "type": "object",
      "properties": {
        "standings": {
          "type": "array",
          "description": "The rungs of the evidence ladder, with how many live claims sit on each.",
          "items": {
            "type": "object",
            "properties": {
              "standing": {
                "type": "string",
                "description": "A rung on the evidence ladder, and the legal values of the `standing` parameter. It moves DOWN as well as up."
              },
              "claims": {
                "type": "number"
              },
              "appliedAs": {
                "type": "array",
                "items": {
                  "type": "string"
                },
                "description": "The ONLY application modes this standing may reach a workflow in. A theory can never arrive as a rule."
              },
              "terminal": {
                "type": "boolean",
                "description": "Nothing moves off this rung by measurement alone."
              },
              "means": {
                "type": "string",
                "description": "What the rung means, with every number in it taken from the constant that applies it."
              }
            },
            "required": [
              "standing",
              "claims",
              "appliedAs",
              "means"
            ]
          }
        },
        "rejectionTypes": {
          "type": "array",
          "description": "How the refuted claims died. One standing, three reasons, because the remedy differs.",
          "items": {
            "type": "object",
            "properties": {
              "type": {
                "type": "string"
              },
              "claims": {
                "type": "number"
              }
            }
          }
        },
        "categories": {
          "type": "array",
          "description": "Claim categories present in the store, commonest first. The legal values of the `category` parameter as it stands today.",
          "items": {
            "type": "object",
            "properties": {
              "category": {
                "type": "string"
              },
              "claims": {
                "type": "number"
              }
            }
          }
        },
        "niches": {
          "type": "object",
          "description": "The two niche vocabularies, kept apart on purpose.",
          "properties": {
            "inClaims": {
              "type": "array",
              "description": "Marketplaces live claims are SCOPED to. Passing one of these routes to something.",
              "items": {
                "type": "object",
                "properties": {
                  "niche": {
                    "type": "string",
                    "description": "A marketplace at least one claim is scoped to. A legal value of the `niche` parameter that reaches niched claims."
                  },
                  "claims": {
                    "type": "number"
                  }
                }
              }
            },
            "confirmedForChannels": {
              "type": "array",
              "description": "Marketplaces a PERSON confirmed for a channel, with how many niched claims each reaches. A zero there is coverage, not a verdict.",
              "items": {
                "type": "object",
                "properties": {
                  "niche": {
                    "type": "string",
                    "description": "A marketplace confirmed for at least one channel. Legal as a `niche` value, and it may still reach no niched claim."
                  },
                  "channels": {
                    "type": "number"
                  },
                  "nichedClaims": {
                    "type": "number"
                  }
                }
              }
            },
            "dialects": {
              "type": "object",
              "description": "Spellings canonicalised on the way in, so a caller can do it first. `woodworking` becomes `maker-build`.",
              "additionalProperties": {
                "type": "string"
              }
            },
            "note": {
              "type": "string",
              "description": "How far the two lists diverge, counted. This is the difference between a niche that routes to nothing because it is misspelled and one that routes to nothing because that marketplace has never been measured."
            }
          }
        },
        "probes": {
          "type": "array",
          "description": "The battery. `boundClaims` is how many live claims are bound to each; a probe bound to none has measured nothing.",
          "items": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string"
              },
              "question": {
                "type": "string",
                "description": "Worded on the probe's own axis, which is not always the direction a claim asserts."
              },
              "statistic": {
                "type": "string"
              },
              "minN": {
                "type": "number",
                "description": "Below this many videos it returns nothing at all, because silence is the honest answer."
              },
              "boundClaims": {
                "type": "number"
              }
            }
          }
        },
        "units": {
          "type": "array",
          "description": "What a count of units is CALLED. Three readings from one crawl are three niche corpora, not three channels.",
          "items": {
            "type": "object",
            "properties": {
              "unit": {
                "type": "string"
              },
              "one": {
                "type": "string"
              },
              "many": {
                "type": "string"
              }
            }
          }
        },
        "caps": {
          "type": "array",
          "description": "Every capping parameter in this API, its default, and the field the answer reports its omission in. There is no silent cap here.",
          "items": {
            "type": "object",
            "properties": {
              "tool": {
                "type": "string"
              },
              "parameter": {
                "type": "string"
              },
              "caps": {
                "type": "string"
              },
              "default": {
                "type": "number"
              },
              "reportedIn": {
                "type": "string",
                "description": "The field in that tool's answer naming what the cap dropped."
              }
            }
          }
        },
        "thresholds": {
          "type": "object",
          "description": "The numbers the ladder actually applies, from the constants that apply them.",
          "properties": {
            "channelsForCandidateLaw": {
              "type": "number",
              "description": "Independent channel readings needed before the data may promote — or reject."
            },
            "minConsistency": {
              "type": "number",
              "description": "Below this, with enough channels, the data refutes a claim."
            },
            "consistencyForLaw": {
              "type": "number",
              "description": "A signed law falling below this drops back to candidate-law."
            }
          }
        },
        "refusals": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "Which parameters are refused on an unknown value and which are not, and why. An open vocabulary is open because refusing against a partial list would reject valid values."
        }
      },
      "required": [
        "standings",
        "categories",
        "niches",
        "probes",
        "caps",
        "thresholds",
        "refusals"
      ],
      "description": "The legal values of every parameter, the ladder's thresholds, the caps, and the refusal rules."
    }
  },
  {
    "name": "intelligence_claims",
    "canonicalName": "claims",
    "category": "claims",
    "path": "claims",
    "title": "Claims that apply",
    "description": "What we believe about YouTube performance, routed to a channel's niche, together with the PROHIBITIONS — things our own data refuted and nobody should assert. Each claim carries its standing and, when it has been measured, how consistently it held and across how many independent units. Claims scoped to a different niche are excluded; with no niche the answer says so and every niched line is evidence from elsewhere rather than a finding about your channel. `limit` caps how many claims come back (default 60); `prohibitionLimit` caps how many refuted claims come back (default 25). Whatever a cap left out is named in `omitted`.",
    "returns": "The matching claims, the prohibitions that travel with every answer, and a line naming anything a cap dropped.",
    "annotations": {
      "title": "Claims that apply",
      "readOnlyHint": true,
      "openWorldHint": false
    },
    "inputSchema": {
      "type": "object",
      "properties": {
        "niche": {
          "type": "string",
          "description": "The channel's marketplace, e.g. maker-build, vlog-lifestyle, true-crime. Dialects are canonicalised (woodworking becomes maker-build). Open: the legal set is the niches the store actually carries, which this table cannot enumerate without reading it — the vocabulary tool does. An unknown niche is NOT refused, because most confirmed marketplaces carry no niched claim and refusing would reject valid ones; it matches nothing niched and the `routing` line on the answer says so in those words."
        },
        "category": {
          "type": "string",
          "description": "One claim category, e.g. retention, packaging, ideation, production. Open: the legal set is the categories present in the store, which the vocabulary tool lists with a count each. An unknown one is not refused — the `routing` line says no claim carries it, which is worth reading, because an unmatched category empties the prohibitions too."
        },
        "standing": {
          "type": "string",
          "description": "Return only claims at one rung of the evidence ladder. One of: law, candidate-law, warning, theory.",
          "enum": [
            "law",
            "candidate-law",
            "warning",
            "theory"
          ]
        },
        "measuredOnly": {
          "type": "boolean",
          "description": "Only claims with a reading behind them. Accepts true/1/yes or false/0/no; anything else is refused. Default false.",
          "default": false
        },
        "include": {
          "type": "string",
          "description": "`evidenced`: claims with a counted measurement, laws a person signed, and split beliefs with a measured part. `all`: every claim. A creator's key defaults to `evidenced` and the operator's to `all`; naming a `standing` returns it whole. `omitted` counts what was left out. One of: evidenced, all.",
          "enum": [
            "evidenced",
            "all"
          ]
        },
        "limit": {
          "type": "number",
          "description": "How many claims come back. Default 60.",
          "default": 60,
          "minimum": 1
        },
        "prohibitionLimit": {
          "type": "number",
          "description": "How many refuted claims come back. Separate from `limit`, which never reaches them. When this cap drops any, `omitted` on the answer says how many of how many. Default 25.",
          "default": 25,
          "minimum": 1
        }
      },
      "additionalProperties": false
    },
    "outputSchema": {
      "type": "object",
      "properties": {
        "routing": {
          "type": "string",
          "description": "Which claims this answer covers and which it excluded, given the niche you passed or did not pass."
        },
        "claims": {
          "type": "array",
          "description": "The matching claims, best-evidenced first.",
          "items": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string",
                "description": "Pass it to the claim-evidence tool."
              },
              "claim": {
                "type": "string"
              },
              "standing": {
                "type": "string",
                "description": "Its rung on the evidence ladder: theory, candidate-law, law, warning, rejected. It moves DOWN as well as up."
              },
              "category": {
                "type": "string"
              },
              "scope": {
                "type": "string",
                "description": "general or niched."
              },
              "niche": {
                "type": "string",
                "description": "The marketplace it is scoped to, when it is niched."
              },
              "signed": {
                "type": "boolean",
                "description": "A person put their name to it. A signature is not a measurement."
              },
              "measured": {
                "type": "boolean",
                "description": "At least one reading exists and the grade is not untested."
              },
              "contested": {
                "type": "object",
                "description": "Present when the claim is in a live dispute. Do not state it as settled.",
                "properties": {
                  "nature": {
                    "type": "string"
                  },
                  "discriminatingQuestion": {
                    "type": "string",
                    "description": "The question that would settle it."
                  }
                }
              },
              "evidence": {
                "type": "object",
                "description": "Present only when the claim has been measured. Absent means nobody has quantified it, which is not the same as it being false.",
                "properties": {
                  "heldPct": {
                    "type": "number",
                    "description": "Share of readings where the claim's own predicted direction held."
                  },
                  "observations": {
                    "type": "number"
                  },
                  "units": {
                    "type": "number",
                    "description": "How many INDEPENDENT things those readings rest on."
                  },
                  "unitNoun": {
                    "type": "string",
                    "description": "What kind of thing a unit is — channels, niches. Never assumed: three readings from one crawl are not three channels."
                  },
                  "grade": {
                    "type": "string",
                    "description": "How much the evidence supports ACTING: untested, weak, moderate, strong."
                  },
                  "causalRung": {
                    "type": "string",
                    "description": "What kind of claim the evidence can support: none, correlation, consistent, dose-response, temporal, intervention. Earned by the DESIGN of the test, never read off the effect size."
                  },
                  "statistic": {
                    "type": [
                      "string",
                      "null"
                    ],
                    "description": "The statistic the figure is in. Effects are never averaged across statistics."
                  },
                  "medianEffect": {
                    "type": "number",
                    "description": "In the statistic named above."
                  }
                }
              },
              "secondBasis": {
                "type": "object",
                "description": "The other views basis (launch window vs lifetime accrual), when it has anything to say. Never pooled with the first.",
                "properties": {
                  "reading": {
                    "type": "string"
                  },
                  "note": {
                    "type": "string"
                  }
                }
              },
              "assertion": {
                "type": "object",
                "description": "What kind of assertion this is. Only `falsifiable` can be measured. `taste`, `procedural` and `definitional` are craft: offer them as a suggestion, never as evidence. `confirmed` false means the type is a classifier's first reading and no person has confirmed it.",
                "properties": {
                  "type": {
                    "type": "string",
                    "description": "falsifiable, taste, procedural or definitional."
                  },
                  "confirmed": {
                    "type": "boolean"
                  }
                }
              },
              "correction": {
                "type": "string",
                "description": "A reviewer's correction to the claim as written. Read it first: where the two disagree, the correction is the team's position."
              },
              "parts": {
                "type": "array",
                "description": "Present when this belief was split into parts for testing. It is served once, as this row, and these are its parts, each with its own standing. A signature on the whole is not a signature on a part.",
                "items": {
                  "type": "object",
                  "properties": {
                    "id": {
                      "type": "string",
                      "description": "Pass it to the claim-evidence tool."
                    },
                    "claim": {
                      "type": "string"
                    },
                    "standing": {
                      "type": "string",
                      "description": "This part's own rung on the ladder, which is not the whole's."
                    },
                    "measured": {
                      "type": "boolean",
                      "description": "This part has a counted reading of its own."
                    },
                    "assertion": {
                      "type": "object",
                      "properties": {
                        "type": {
                          "type": "string"
                        },
                        "confirmed": {
                          "type": "boolean"
                        }
                      }
                    },
                    "evidence": {
                      "type": "object",
                      "description": "Present only when this part has been measured.",
                      "properties": {
                        "heldPct": {
                          "type": "number",
                          "description": "Share of readings where this part's predicted direction held."
                        },
                        "units": {
                          "type": "number",
                          "description": "How many independent units it was measured on."
                        },
                        "unitNoun": {
                          "type": "string",
                          "description": "What a unit is: channels, or niches for a corpus reading."
                        },
                        "causalRung": {
                          "type": "string",
                          "description": "What kind of claim the evidence supports: correlation, consistent, and up."
                        }
                      }
                    }
                  }
                }
              },
              "partOf": {
                "type": "object",
                "description": "Present when this claim is one part of a belief that was split. Names the whole and its standing.",
                "properties": {
                  "id": {
                    "type": "string"
                  },
                  "claim": {
                    "type": "string"
                  },
                  "standing": {
                    "type": "string",
                    "description": "The whole's rung on the ladder, not this part's."
                  },
                  "signed": {
                    "type": "boolean",
                    "description": "A person signed the whole. That is not a signature on this part."
                  }
                }
              }
            },
            "required": [
              "id",
              "claim",
              "standing",
              "category",
              "scope",
              "signed",
              "measured",
              "assertion"
            ]
          }
        },
        "prohibitions": {
          "type": "array",
          "description": "Claims our own data refuted. They travel with every answer because they are the most valuable thing here and the easiest to leave behind.",
          "items": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string",
                "description": "Pass it to the claim-evidence tool."
              },
              "claim": {
                "type": "string"
              },
              "standing": {
                "type": "string",
                "description": "Its rung on the evidence ladder: theory, candidate-law, law, warning, rejected. It moves DOWN as well as up."
              },
              "category": {
                "type": "string"
              },
              "scope": {
                "type": "string",
                "description": "general or niched."
              },
              "niche": {
                "type": "string",
                "description": "The marketplace it is scoped to, when it is niched."
              },
              "signed": {
                "type": "boolean",
                "description": "A person put their name to it. A signature is not a measurement."
              },
              "measured": {
                "type": "boolean",
                "description": "At least one reading exists and the grade is not untested."
              },
              "contested": {
                "type": "object",
                "description": "Present when the claim is in a live dispute. Do not state it as settled.",
                "properties": {
                  "nature": {
                    "type": "string"
                  },
                  "discriminatingQuestion": {
                    "type": "string",
                    "description": "The question that would settle it."
                  }
                }
              },
              "evidence": {
                "type": "object",
                "description": "Present only when the claim has been measured. Absent means nobody has quantified it, which is not the same as it being false.",
                "properties": {
                  "heldPct": {
                    "type": "number",
                    "description": "Share of readings where the claim's own predicted direction held."
                  },
                  "observations": {
                    "type": "number"
                  },
                  "units": {
                    "type": "number",
                    "description": "How many INDEPENDENT things those readings rest on."
                  },
                  "unitNoun": {
                    "type": "string",
                    "description": "What kind of thing a unit is — channels, niches. Never assumed: three readings from one crawl are not three channels."
                  },
                  "grade": {
                    "type": "string",
                    "description": "How much the evidence supports ACTING: untested, weak, moderate, strong."
                  },
                  "causalRung": {
                    "type": "string",
                    "description": "What kind of claim the evidence can support: none, correlation, consistent, dose-response, temporal, intervention. Earned by the DESIGN of the test, never read off the effect size."
                  },
                  "statistic": {
                    "type": [
                      "string",
                      "null"
                    ],
                    "description": "The statistic the figure is in. Effects are never averaged across statistics."
                  },
                  "medianEffect": {
                    "type": "number",
                    "description": "In the statistic named above."
                  }
                }
              },
              "secondBasis": {
                "type": "object",
                "description": "The other views basis (launch window vs lifetime accrual), when it has anything to say. Never pooled with the first.",
                "properties": {
                  "reading": {
                    "type": "string"
                  },
                  "note": {
                    "type": "string"
                  }
                }
              },
              "assertion": {
                "type": "object",
                "description": "What kind of assertion this is. Only `falsifiable` can be measured. `taste`, `procedural` and `definitional` are craft: offer them as a suggestion, never as evidence. `confirmed` false means the type is a classifier's first reading and no person has confirmed it.",
                "properties": {
                  "type": {
                    "type": "string",
                    "description": "falsifiable, taste, procedural or definitional."
                  },
                  "confirmed": {
                    "type": "boolean"
                  }
                }
              },
              "correction": {
                "type": "string",
                "description": "A reviewer's correction to the claim as written. Read it first: where the two disagree, the correction is the team's position."
              },
              "parts": {
                "type": "array",
                "description": "Present when this belief was split into parts for testing. It is served once, as this row, and these are its parts, each with its own standing. A signature on the whole is not a signature on a part.",
                "items": {
                  "type": "object",
                  "properties": {
                    "id": {
                      "type": "string",
                      "description": "Pass it to the claim-evidence tool."
                    },
                    "claim": {
                      "type": "string"
                    },
                    "standing": {
                      "type": "string",
                      "description": "This part's own rung on the ladder, which is not the whole's."
                    },
                    "measured": {
                      "type": "boolean",
                      "description": "This part has a counted reading of its own."
                    },
                    "assertion": {
                      "type": "object",
                      "properties": {
                        "type": {
                          "type": "string"
                        },
                        "confirmed": {
                          "type": "boolean"
                        }
                      }
                    },
                    "evidence": {
                      "type": "object",
                      "description": "Present only when this part has been measured.",
                      "properties": {
                        "heldPct": {
                          "type": "number",
                          "description": "Share of readings where this part's predicted direction held."
                        },
                        "units": {
                          "type": "number",
                          "description": "How many independent units it was measured on."
                        },
                        "unitNoun": {
                          "type": "string",
                          "description": "What a unit is: channels, or niches for a corpus reading."
                        },
                        "causalRung": {
                          "type": "string",
                          "description": "What kind of claim the evidence supports: correlation, consistent, and up."
                        }
                      }
                    }
                  }
                }
              },
              "partOf": {
                "type": "object",
                "description": "Present when this claim is one part of a belief that was split. Names the whole and its standing.",
                "properties": {
                  "id": {
                    "type": "string"
                  },
                  "claim": {
                    "type": "string"
                  },
                  "standing": {
                    "type": "string",
                    "description": "The whole's rung on the ladder, not this part's."
                  },
                  "signed": {
                    "type": "boolean",
                    "description": "A person signed the whole. That is not a signature on this part."
                  }
                }
              }
            },
            "required": [
              "id",
              "claim",
              "standing",
              "category",
              "scope",
              "signed",
              "measured",
              "assertion"
            ]
          }
        },
        "omitted": {
          "type": "string",
          "description": "Present only when something was dropped. Names the count, the whole set it came from, and the parameter that reaches it."
        }
      },
      "required": [
        "routing",
        "claims",
        "prohibitions"
      ],
      "description": "The matching claims, the prohibitions that travel with every answer, and a line naming anything a cap dropped."
    }
  },
  {
    "name": "intelligence_claim_evidence",
    "canonicalName": "claim",
    "category": "claims",
    "path": "claim",
    "title": "Evidence behind one claim",
    "description": "Everything measured about ONE claim: the probe that tested it, every per-unit reading, the breakdown by niche, and an explicit list of what the evidence does NOT establish. The readings listed are the ones the FIGURES rest on, not every row on the record. Use this before repeating a claim as fact.",
    "returns": "The claim, its probe, every counted reading, the niche split, and its limits.",
    "annotations": {
      "title": "Evidence behind one claim",
      "readOnlyHint": true,
      "openWorldHint": false
    },
    "inputSchema": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string",
          "description": "The claim id, from the claims tool. Required."
        }
      },
      "required": [
        "id"
      ],
      "additionalProperties": false
    },
    "outputSchema": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string",
          "description": "Pass it to the claim-evidence tool."
        },
        "claim": {
          "type": "string"
        },
        "standing": {
          "type": "string",
          "description": "Its rung on the evidence ladder: theory, candidate-law, law, warning, rejected. It moves DOWN as well as up."
        },
        "category": {
          "type": "string"
        },
        "scope": {
          "type": "string",
          "description": "general or niched."
        },
        "niche": {
          "type": "string",
          "description": "The marketplace it is scoped to, when it is niched."
        },
        "signed": {
          "type": "boolean",
          "description": "A person put their name to it. A signature is not a measurement."
        },
        "measured": {
          "type": "boolean",
          "description": "At least one reading exists and the grade is not untested."
        },
        "contested": {
          "type": "object",
          "description": "Present when the claim is in a live dispute. Do not state it as settled.",
          "properties": {
            "nature": {
              "type": "string"
            },
            "discriminatingQuestion": {
              "type": "string",
              "description": "The question that would settle it."
            }
          }
        },
        "evidence": {
          "type": "object",
          "description": "Present only when the claim has been measured. Absent means nobody has quantified it, which is not the same as it being false.",
          "properties": {
            "heldPct": {
              "type": "number",
              "description": "Share of readings where the claim's own predicted direction held."
            },
            "observations": {
              "type": "number"
            },
            "units": {
              "type": "number",
              "description": "How many INDEPENDENT things those readings rest on."
            },
            "unitNoun": {
              "type": "string",
              "description": "What kind of thing a unit is — channels, niches. Never assumed: three readings from one crawl are not three channels."
            },
            "grade": {
              "type": "string",
              "description": "How much the evidence supports ACTING: untested, weak, moderate, strong."
            },
            "causalRung": {
              "type": "string",
              "description": "What kind of claim the evidence can support: none, correlation, consistent, dose-response, temporal, intervention. Earned by the DESIGN of the test, never read off the effect size."
            },
            "statistic": {
              "type": [
                "string",
                "null"
              ],
              "description": "The statistic the figure is in. Effects are never averaged across statistics."
            },
            "medianEffect": {
              "type": "number",
              "description": "In the statistic named above."
            }
          }
        },
        "secondBasis": {
          "type": "object",
          "description": "The other views basis (launch window vs lifetime accrual), when it has anything to say. Never pooled with the first.",
          "properties": {
            "reading": {
              "type": "string"
            },
            "note": {
              "type": "string"
            }
          }
        },
        "assertion": {
          "type": "object",
          "description": "What kind of assertion this is. Only `falsifiable` can be measured. `taste`, `procedural` and `definitional` are craft: offer them as a suggestion, never as evidence. `confirmed` false means the type is a classifier's first reading and no person has confirmed it.",
          "properties": {
            "type": {
              "type": "string",
              "description": "falsifiable, taste, procedural or definitional."
            },
            "confirmed": {
              "type": "boolean"
            }
          }
        },
        "correction": {
          "type": "string",
          "description": "A reviewer's correction to the claim as written. Read it first: where the two disagree, the correction is the team's position."
        },
        "parts": {
          "type": "array",
          "description": "Present when this belief was split into parts for testing. It is served once, as this row, and these are its parts, each with its own standing. A signature on the whole is not a signature on a part.",
          "items": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string",
                "description": "Pass it to the claim-evidence tool."
              },
              "claim": {
                "type": "string"
              },
              "standing": {
                "type": "string",
                "description": "This part's own rung on the ladder, which is not the whole's."
              },
              "measured": {
                "type": "boolean",
                "description": "This part has a counted reading of its own."
              },
              "assertion": {
                "type": "object",
                "properties": {
                  "type": {
                    "type": "string"
                  },
                  "confirmed": {
                    "type": "boolean"
                  }
                }
              },
              "evidence": {
                "type": "object",
                "description": "Present only when this part has been measured.",
                "properties": {
                  "heldPct": {
                    "type": "number",
                    "description": "Share of readings where this part's predicted direction held."
                  },
                  "units": {
                    "type": "number",
                    "description": "How many independent units it was measured on."
                  },
                  "unitNoun": {
                    "type": "string",
                    "description": "What a unit is: channels, or niches for a corpus reading."
                  },
                  "causalRung": {
                    "type": "string",
                    "description": "What kind of claim the evidence supports: correlation, consistent, and up."
                  }
                }
              }
            }
          }
        },
        "partOf": {
          "type": "object",
          "description": "Present when this claim is one part of a belief that was split. Names the whole and its standing.",
          "properties": {
            "id": {
              "type": "string"
            },
            "claim": {
              "type": "string"
            },
            "standing": {
              "type": "string",
              "description": "The whole's rung on the ladder, not this part's."
            },
            "signed": {
              "type": "boolean",
              "description": "A person signed the whole. That is not a signature on this part."
            }
          }
        },
        "probe": {
          "type": "object",
          "description": "The probe the claim is bound to. Absent when nothing measures it.",
          "properties": {
            "id": {
              "type": "string"
            },
            "question": {
              "type": "string",
              "description": "The question it asks, worded on its own axis."
            },
            "statistic": {
              "type": "string"
            },
            "minN": {
              "type": "number",
              "description": "Below this many videos it returns nothing, because silence is the honest answer."
            }
          }
        },
        "perUnit": {
          "type": "array",
          "description": "One row per independent unit, counting only the readings the figures rest on.",
          "items": {
            "type": "object",
            "properties": {
              "unit": {
                "type": "string",
                "description": "The channel or niche it came from."
              },
              "heldPct": {
                "type": "number",
                "description": "100 when the claim's direction held here, 0 when it did not."
              },
              "observations": {
                "type": "number"
              },
              "effect": {
                "type": "number"
              }
            }
          }
        },
        "byNiche": {
          "type": "array",
          "description": "The same evidence partitioned by marketplace. A stratum below the floor gets a count and NO figure, which is neither untested nor quotable.",
          "items": {
            "type": "object",
            "properties": {
              "niche": {
                "type": "string",
                "description": "The marketplace this row partitions on."
              },
              "channels": {
                "type": "number"
              },
              "heldPct": {
                "type": [
                  "number",
                  "null"
                ],
                "description": "Null when the stratum is below the floor."
              },
              "belowFloor": {
                "type": "boolean",
                "description": "Too little here to put a figure on."
              }
            }
          }
        },
        "limits": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "What this claim does NOT establish, generated from its own record. Read it before repeating the claim as fact."
        }
      },
      "required": [
        "id",
        "claim",
        "standing",
        "category",
        "scope",
        "signed",
        "measured",
        "assertion",
        "perUnit",
        "byNiche",
        "limits"
      ],
      "description": "The claim, its probe, every counted reading, the niche split, and its limits."
    }
  },
  {
    "name": "list_channels",
    "canonicalName": "channels",
    "category": "channels",
    "path": "channels",
    "title": "Channels you can read",
    "description": "The channels you can read here, with each one's niche, scale band and how deeply it has been analysed. A creator's sign-in or key is answered with the channels it was given and nothing about any other, so a short list is the reach of that account and not the size of the service; the operator is answered with every channel in the knowledge base. `measurableVideos` is how many of its uploads a probe can actually read, which is usually fewer than its catalogue.",
    "returns": "One row per channel, largest catalogue first.",
    "annotations": {
      "title": "Channels you can read",
      "readOnlyHint": true,
      "openWorldHint": false
    },
    "inputSchema": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    },
    "outputSchema": {
      "type": "object",
      "properties": {
        "channels": {
          "type": "array",
          "description": "One row per channel, largest catalogue first.",
          "items": {
            "type": "object",
            "properties": {
              "channelId": {
                "type": "string"
              },
              "name": {
                "type": "string",
                "description": "Its name, or the id when nothing has measured it yet."
              },
              "niche": {
                "type": [
                  "string",
                  "null"
                ],
                "description": "The marketplace, only when a HUMAN confirmed it. A proposal tags nothing and reads as null."
              },
              "scaleBand": {
                "type": [
                  "string",
                  "null"
                ]
              },
              "videos": {
                "type": "number",
                "description": "Uploads in the catalogue."
              },
              "measurableVideos": {
                "type": "number",
                "description": "Uploads a probe can read, usually fewer."
              }
            },
            "required": [
              "channelId",
              "name",
              "videos"
            ]
          }
        },
        "access": {
          "type": "string",
          "description": "Present for a creator's sign-in or key, absent for the operator. Says that the channels listed are the ones that account was given and that the service holds others it does not list. Repeat it when asked which channels can be read; do not explain a short list any other way."
        }
      },
      "required": [
        "channels"
      ],
      "description": "One row per channel, largest catalogue first."
    }
  },
  {
    "name": "channel_action_list",
    "canonicalName": "actions",
    "category": "channels",
    "path": "actions",
    "title": "Prioritised actions for a channel",
    "description": "The prioritised moves for one channel, ordered by how many viewers each could recover, with the confidence behind each one and what would make it wrong. Computed from that channel's own figures, not from generic advice. `basis` is the number of uploads the advice actually rests on, and `checked` lists the dimensions that were measured and came back healthy — a list showing one action with no `checked` rows would read as an incomplete audit.",
    "returns": "The channel, what the advice rests on, the ordered actions, and the dimensions that came back clean.",
    "annotations": {
      "title": "Prioritised actions for a channel",
      "readOnlyHint": true,
      "openWorldHint": false
    },
    "inputSchema": {
      "type": "object",
      "properties": {
        "channelId": {
          "type": "string",
          "description": "A YouTube channel id. Required."
        }
      },
      "required": [
        "channelId"
      ],
      "additionalProperties": false
    },
    "outputSchema": {
      "type": "object",
      "properties": {
        "channelId": {
          "type": "string"
        },
        "channel": {
          "type": "string",
          "description": "Its name."
        },
        "niche": {
          "type": [
            "string",
            "null"
          ],
          "description": "Its confirmed marketplace, which routed the claims. Null when no person has confirmed one."
        },
        "basis": {
          "type": "number",
          "description": "How many uploads the advice rests on: the list's own figure, which is the recent cohort when retention exists and the catalogue otherwise. `notes` says which."
        },
        "catalogueVideos": {
          "type": "number",
          "description": "Uploads in the whole catalogue. Usually larger than `basis`, and the advice is not about all of them."
        },
        "videosWithWrittenAnalysis": {
          "type": "number",
          "description": "Uploads anywhere in the catalogue carrying a written per-moment analysis."
        },
        "actions": {
          "type": "array",
          "description": "The moves, ordered by viewers recoverable. An empty list is a real answer: it means nothing measured on this channel is worth acting on.",
          "items": {
            "type": "object",
            "properties": {
              "kind": {
                "type": "string",
                "description": "Which dimension it moves: intro, outro, mid-video, format-stop, format-double-down, length, cadence, packaging."
              },
              "do": {
                "type": "string",
                "description": "The move, as an instruction."
              },
              "because": {
                "type": "string",
                "description": "The arithmetic behind it, in one line."
              },
              "viewersAtStake": {
                "type": "number",
                "description": "Estimated viewers recoverable. What the list is ordered by."
              },
              "confidence": {
                "type": "string",
                "description": "measured-law, measured, channel-only, theory or refuted. `channel-only` means this channel's own arithmetic computed it and no cross-channel measurement backs the general principle; `refuted` means the ledger measured it and it failed, which is not the same as untested."
              },
              "claimId": {
                "type": "string",
                "description": "The claim behind it, when one is cited. Pass it to the claim-evidence tool."
              },
              "caveat": {
                "type": "string",
                "description": "What would make this wrong, when the evidence base has something to say about it."
              }
            },
            "required": [
              "kind",
              "do",
              "because",
              "viewersAtStake",
              "confidence"
            ]
          }
        },
        "checked": {
          "type": "array",
          "description": "Dimensions that WERE measured and came back healthy. A page showing one action is indistinguishable from a page where only one thing was checked.",
          "items": {
            "type": "object",
            "properties": {
              "kind": {
                "type": "string"
              },
              "finding": {
                "type": "string",
                "description": "What was measured, with the figure."
              }
            }
          }
        },
        "notes": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "What the list rests on and what it could not examine. A list with no retention data says in these words that nothing in it is about what happens inside a video."
        }
      },
      "required": [
        "channelId",
        "channel",
        "basis",
        "catalogueVideos",
        "videosWithWrittenAnalysis",
        "actions",
        "checked",
        "notes"
      ],
      "description": "The channel, what the advice rests on, the ordered actions, and the dimensions that came back clean."
    }
  },
  {
    "name": "channel_brief",
    "canonicalName": "channelBrief",
    "category": "channels",
    "path": "channelBrief",
    "title": "Channel brief with evidence",
    "description": "Everything the actions tool returns, with the evidence behind each action attached to it: the claim's standing, how consistently it held and across how many independent units, the probe that tested it, and an explicit list of what it does NOT establish. Prefer this over the actions tool whenever you intend to read the advice rather than merely count it — the alternative is one call per distinct claim, and the action list is the surface in this system with the least hedging on it, so an action read without its limits is exactly where a figure arrives without what it rests on. What is attached is the claim's brief and not its per-unit readings or its niche split; `evidenceNotes` says so and names the tool that returns those.",
    "returns": "The action list, each action carrying the claim it cites, plus a note on what the attached evidence covers.",
    "annotations": {
      "title": "Channel brief with evidence",
      "readOnlyHint": true,
      "openWorldHint": false
    },
    "inputSchema": {
      "type": "object",
      "properties": {
        "channelId": {
          "type": "string",
          "description": "A YouTube channel id. Required."
        }
      },
      "required": [
        "channelId"
      ],
      "additionalProperties": false
    },
    "outputSchema": {
      "type": "object",
      "properties": {
        "channelId": {
          "type": "string"
        },
        "channel": {
          "type": "string",
          "description": "Its name."
        },
        "niche": {
          "type": [
            "string",
            "null"
          ],
          "description": "Its confirmed marketplace, which routed the claims. Null when no person has confirmed one."
        },
        "basis": {
          "type": "number",
          "description": "How many uploads the advice rests on: the list's own figure, which is the recent cohort when retention exists and the catalogue otherwise. `notes` says which."
        },
        "catalogueVideos": {
          "type": "number",
          "description": "Uploads in the whole catalogue. Usually larger than `basis`, and the advice is not about all of them."
        },
        "videosWithWrittenAnalysis": {
          "type": "number",
          "description": "Uploads anywhere in the catalogue carrying a written per-moment analysis."
        },
        "actions": {
          "type": "array",
          "description": "The moves, ordered by viewers recoverable, each carrying the claim behind it when one is cited.",
          "items": {
            "type": "object",
            "properties": {
              "kind": {
                "type": "string",
                "description": "Which dimension it moves: intro, outro, mid-video, format-stop, format-double-down, length, cadence, packaging."
              },
              "do": {
                "type": "string",
                "description": "The move, as an instruction."
              },
              "because": {
                "type": "string",
                "description": "The arithmetic behind it, in one line."
              },
              "viewersAtStake": {
                "type": "number",
                "description": "Estimated viewers recoverable. What the list is ordered by."
              },
              "confidence": {
                "type": "string",
                "description": "measured-law, measured, channel-only, theory or refuted. `channel-only` means this channel's own arithmetic computed it and no cross-channel measurement backs the general principle; `refuted` means the ledger measured it and it failed, which is not the same as untested."
              },
              "claimId": {
                "type": "string",
                "description": "The claim behind it, when one is cited. Pass it to the claim-evidence tool."
              },
              "caveat": {
                "type": "string",
                "description": "What would make this wrong, when the evidence base has something to say about it."
              },
              "evidence": {
                "type": "object",
                "properties": {
                  "id": {
                    "type": "string",
                    "description": "Pass it to the claim-evidence tool."
                  },
                  "claim": {
                    "type": "string"
                  },
                  "standing": {
                    "type": "string",
                    "description": "Its rung on the evidence ladder: theory, candidate-law, law, warning, rejected. It moves DOWN as well as up."
                  },
                  "category": {
                    "type": "string"
                  },
                  "scope": {
                    "type": "string",
                    "description": "general or niched."
                  },
                  "niche": {
                    "type": "string",
                    "description": "The marketplace it is scoped to, when it is niched."
                  },
                  "signed": {
                    "type": "boolean",
                    "description": "A person put their name to it. A signature is not a measurement."
                  },
                  "measured": {
                    "type": "boolean",
                    "description": "At least one reading exists and the grade is not untested."
                  },
                  "contested": {
                    "type": "object",
                    "description": "Present when the claim is in a live dispute. Do not state it as settled.",
                    "properties": {
                      "nature": {
                        "type": "string"
                      },
                      "discriminatingQuestion": {
                        "type": "string",
                        "description": "The question that would settle it."
                      }
                    }
                  },
                  "evidence": {
                    "type": "object",
                    "description": "Present only when the claim has been measured. Absent means nobody has quantified it, which is not the same as it being false.",
                    "properties": {
                      "heldPct": {
                        "type": "number",
                        "description": "Share of readings where the claim's own predicted direction held."
                      },
                      "observations": {
                        "type": "number"
                      },
                      "units": {
                        "type": "number",
                        "description": "How many INDEPENDENT things those readings rest on."
                      },
                      "unitNoun": {
                        "type": "string",
                        "description": "What kind of thing a unit is — channels, niches. Never assumed: three readings from one crawl are not three channels."
                      },
                      "grade": {
                        "type": "string",
                        "description": "How much the evidence supports ACTING: untested, weak, moderate, strong."
                      },
                      "causalRung": {
                        "type": "string",
                        "description": "What kind of claim the evidence can support: none, correlation, consistent, dose-response, temporal, intervention. Earned by the DESIGN of the test, never read off the effect size."
                      },
                      "statistic": {
                        "type": [
                          "string",
                          "null"
                        ],
                        "description": "The statistic the figure is in. Effects are never averaged across statistics."
                      },
                      "medianEffect": {
                        "type": "number",
                        "description": "In the statistic named above."
                      }
                    }
                  },
                  "secondBasis": {
                    "type": "object",
                    "description": "The other views basis (launch window vs lifetime accrual), when it has anything to say. Never pooled with the first.",
                    "properties": {
                      "reading": {
                        "type": "string"
                      },
                      "note": {
                        "type": "string"
                      }
                    }
                  },
                  "assertion": {
                    "type": "object",
                    "description": "What kind of assertion this is. Only `falsifiable` can be measured. `taste`, `procedural` and `definitional` are craft: offer them as a suggestion, never as evidence. `confirmed` false means the type is a classifier's first reading and no person has confirmed it.",
                    "properties": {
                      "type": {
                        "type": "string",
                        "description": "falsifiable, taste, procedural or definitional."
                      },
                      "confirmed": {
                        "type": "boolean"
                      }
                    }
                  },
                  "correction": {
                    "type": "string",
                    "description": "A reviewer's correction to the claim as written. Read it first: where the two disagree, the correction is the team's position."
                  },
                  "parts": {
                    "type": "array",
                    "description": "Present when this belief was split into parts for testing. It is served once, as this row, and these are its parts, each with its own standing. A signature on the whole is not a signature on a part.",
                    "items": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "description": "Pass it to the claim-evidence tool."
                        },
                        "claim": {
                          "type": "string"
                        },
                        "standing": {
                          "type": "string",
                          "description": "This part's own rung on the ladder, which is not the whole's."
                        },
                        "measured": {
                          "type": "boolean",
                          "description": "This part has a counted reading of its own."
                        },
                        "assertion": {
                          "type": "object",
                          "properties": {
                            "type": {
                              "type": "string"
                            },
                            "confirmed": {
                              "type": "boolean"
                            }
                          }
                        },
                        "evidence": {
                          "type": "object",
                          "description": "Present only when this part has been measured.",
                          "properties": {
                            "heldPct": {
                              "type": "number",
                              "description": "Share of readings where this part's predicted direction held."
                            },
                            "units": {
                              "type": "number",
                              "description": "How many independent units it was measured on."
                            },
                            "unitNoun": {
                              "type": "string",
                              "description": "What a unit is: channels, or niches for a corpus reading."
                            },
                            "causalRung": {
                              "type": "string",
                              "description": "What kind of claim the evidence supports: correlation, consistent, and up."
                            }
                          }
                        }
                      }
                    }
                  },
                  "partOf": {
                    "type": "object",
                    "description": "Present when this claim is one part of a belief that was split. Names the whole and its standing.",
                    "properties": {
                      "id": {
                        "type": "string"
                      },
                      "claim": {
                        "type": "string"
                      },
                      "standing": {
                        "type": "string",
                        "description": "The whole's rung on the ladder, not this part's."
                      },
                      "signed": {
                        "type": "boolean",
                        "description": "A person signed the whole. That is not a signature on this part."
                      }
                    }
                  },
                  "probe": {
                    "type": "object",
                    "description": "The probe the claim is bound to. Absent when nothing measures it.",
                    "properties": {
                      "id": {
                        "type": "string"
                      },
                      "question": {
                        "type": "string",
                        "description": "Worded on the probe's own axis, which is not always the direction the claim asserts."
                      },
                      "statistic": {
                        "type": "string"
                      },
                      "minN": {
                        "type": "number",
                        "description": "Below this many videos it returns nothing at all, because silence is the honest answer."
                      }
                    }
                  },
                  "limits": {
                    "type": "array",
                    "items": {
                      "type": "string"
                    },
                    "description": "What this claim does NOT establish. Read it before acting on the action above."
                  }
                },
                "required": [
                  "id",
                  "claim",
                  "standing",
                  "category",
                  "scope",
                  "signed",
                  "measured",
                  "assertion",
                  "limits"
                ]
              }
            },
            "required": [
              "kind",
              "do",
              "because",
              "viewersAtStake",
              "confidence"
            ]
          }
        },
        "checked": {
          "type": "array",
          "description": "Dimensions that WERE measured and came back healthy. A page showing one action is indistinguishable from a page where only one thing was checked.",
          "items": {
            "type": "object",
            "properties": {
              "kind": {
                "type": "string"
              },
              "finding": {
                "type": "string",
                "description": "What was measured, with the figure."
              }
            }
          }
        },
        "notes": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "What the list rests on and what it could not examine. A list with no retention data says in these words that nothing in it is about what happens inside a video."
        },
        "evidenceNotes": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "How many actions cite a claim, how many rest on this channel's own arithmetic alone, what the attached records carry and what they leave to the claim tool. A cited id the store does not hold is named here rather than dropped."
        }
      },
      "required": [
        "channelId",
        "channel",
        "basis",
        "catalogueVideos",
        "videosWithWrittenAnalysis",
        "actions",
        "checked",
        "notes",
        "evidenceNotes"
      ],
      "description": "The action list, each action carrying the claim it cites, plus a note on what the attached evidence covers."
    }
  },
  {
    "name": "channel_facts",
    "canonicalName": "channelFacts",
    "category": "channels",
    "path": "channelFacts",
    "title": "Where a channel stands",
    "description": "The only tool that answers a COMPARISON rather than a belief. Every other tool here says what this system holds and how well it is evidenced; this says where one channel actually stands, which is the half a creative or production brief cannot do without and which no claim can supply — 'longer videos carry a higher average view duration' is a law on 19 of 19 channels and tells a writer nothing until it is set beside this channel's own median against its marketplace's. Read it BESIDE the claims tools, never instead of them: these are medians and positions in a distribution, not verdicts, and nothing here decides whether a claim holds. Figures come from a warehouse rebuilt from the canonical store daily, so every answer carries when it was built and whether the store has moved since. A marketplace below ten confirmed channels is withheld rather than estimated, and `withheld` names each one and why.",
    "returns": "One row per measure, each carrying the channel's own figure, its marketplace's, the fleet's, and how many things each rests on.",
    "annotations": {
      "title": "Where a channel stands",
      "readOnlyHint": true,
      "openWorldHint": false
    },
    "inputSchema": {
      "type": "object",
      "properties": {
        "channelId": {
          "type": "string",
          "description": "A YouTube channel id. Required."
        }
      },
      "required": [
        "channelId"
      ],
      "additionalProperties": false
    },
    "outputSchema": {
      "type": "object",
      "properties": {
        "channelId": {
          "type": "string"
        },
        "name": {
          "type": "string"
        },
        "niche": {
          "type": "string",
          "description": "The CONFIRMED marketplace. Null when a person has not confirmed one: a proposal tags nothing."
        },
        "nicheChannels": {
          "type": "number",
          "description": "Confirmed channels in that marketplace. Below ten, its median is withheld."
        },
        "videos": {
          "type": "number"
        },
        "curves": {
          "type": "number",
          "description": "Videos carrying a retention curve. The curve comparisons rest only on these."
        },
        "viewsBasis": {
          "type": "string",
          "description": "Which views quantity this channel's own comparisons rest on: first28d or lifetime. The two are never pooled."
        },
        "freshness": {
          "type": "object",
          "description": "When the warehouse was built, and whether the canonical store has moved since.",
          "properties": {
            "builtAt": {
              "type": "string"
            },
            "stale": {
              "type": "boolean"
            },
            "behindMinutes": {
              "type": "number",
              "description": "Minutes behind the store, or null when current."
            }
          }
        },
        "comparisons": {
          "type": "array",
          "description": "One per measure. A null channel figure means too few videos carry it, never zero.",
          "items": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string"
              },
              "label": {
                "type": "string"
              },
              "unit": {
                "type": "string",
                "description": "seconds, share, ratio, words, characters or count. A share and a ratio are 0..1."
              },
              "channel": {
                "type": "number",
                "description": "This channel's median, or null when fewer than eight videos carry the measure."
              },
              "n": {
                "type": "number",
                "description": "Videos behind the channel figure."
              },
              "niche": {
                "type": "number",
                "description": "The marketplace median, one vote per channel, or null when withheld."
              },
              "nicheWithheld": {
                "type": "string",
                "description": "Why the marketplace figure is absent. Present only when it is."
              },
              "fleet": {
                "type": "number",
                "description": "The fleet median, one vote per channel."
              },
              "fleetChannels": {
                "type": "number"
              },
              "percentile": {
                "type": "number",
                "description": "Where the channel sits among channels carrying this measure, 0..1. Against the FLEET, never the marketplace."
              }
            },
            "required": [
              "id",
              "label",
              "unit",
              "channel",
              "n",
              "fleet",
              "fleetChannels"
            ]
          }
        },
        "withheld": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "Comparisons that could not be made, and why. Never silent."
        },
        "limits": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "What these figures do not establish. Read before quoting one as a reason."
        }
      },
      "required": [
        "channelId",
        "comparisons",
        "withheld",
        "limits",
        "freshness"
      ],
      "description": "One row per measure, each carrying the channel's own figure, its marketplace's, the fleet's, and how many things each rests on."
    }
  },
  {
    "name": "list_workflows",
    "canonicalName": "workflows",
    "category": "workflows",
    "path": "workflows",
    "title": "Ways of working",
    "description": "The ways this system is operated: channel audit, retention notes, video suggestion, packaging concept, autoresearch and more. Each names what it looks at, what it produces, what it never does, and the ONLY modes it may apply a claim in. Read this before asking for claims, so you use them the way the matching workflow would.",
    "returns": "The register, one row per workflow.",
    "annotations": {
      "title": "Ways of working",
      "readOnlyHint": true,
      "openWorldHint": false
    },
    "inputSchema": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    },
    "outputSchema": {
      "type": "object",
      "properties": {
        "workflows": {
          "type": "array",
          "description": "The register, one row per workflow, including any that are declared and not yet implemented.",
          "items": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string",
                "description": "Pass this to the workflow tool."
              },
              "name": {
                "type": "string"
              },
              "department": {
                "type": "string",
                "description": "Which deliverable it belongs to."
              },
              "question": {
                "type": "string",
                "description": "The one question it answers."
              },
              "looksAt": {
                "type": "array",
                "items": {
                  "type": "string"
                },
                "description": "What it reads."
              },
              "applies": {
                "type": "array",
                "items": {
                  "type": "string"
                },
                "description": "The application modes it is permitted: rule, prior, hypothesis, prohibition, do-not-repeat. Anything else is filtered out."
              },
              "produces": {
                "type": "string"
              },
              "writesBack": {
                "type": "string",
                "description": "What it records so the next workflow starts further along."
              },
              "neverDoes": {
                "type": "array",
                "items": {
                  "type": "string"
                },
                "description": "Prohibitions on the workflow itself, not on the advice."
              },
              "entry": {
                "type": "string",
                "description": "What you can do with this workflow from here: the tool to call, or that Influint runs it and what reaches you."
              },
              "status": {
                "type": "string",
                "description": "`planned` when it is not implemented yet — a stated gap, never a claim."
              }
            },
            "required": [
              "id",
              "name",
              "question",
              "applies",
              "produces"
            ]
          }
        }
      },
      "required": [
        "workflows"
      ],
      "description": "The register, one row per workflow."
    }
  },
  {
    "name": "workflow_intelligence",
    "canonicalName": "workflow",
    "category": "workflows",
    "path": "workflow",
    "title": "What a workflow may apply",
    "description": "The claims one workflow may apply, bucketed by the mode it is allowed to apply them in: rules (laws, enforce them), priors (measured candidates, weight them, evidence attached), hypotheses (theories, test them, never assert them), prohibitions (warnings, do not recommend), do-not-repeat (refuted, do not re-derive). A theory can never arrive as a rule. Note the two terminal states are different lists and must not be merged: `prohibitions` here is where WARNINGS land, while refuted claims are `doNotRepeat`. `limit` caps how many claims come back per bucket (default 40). Whatever a cap left out is named in `omitted`.",
    "returns": "Five buckets by application mode, what was left out, and what standing withheld.",
    "annotations": {
      "title": "What a workflow may apply",
      "readOnlyHint": true,
      "openWorldHint": false
    },
    "inputSchema": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string",
          "description": "A workflow id from the workflows tool, e.g. video-suggestion. Required."
        },
        "niche": {
          "type": "string",
          "description": "The channel's marketplace, so the claims are routed the way the workflow would route them. Open: the legal set is the niches the store carries, which the vocabulary tool lists. An unknown one is not refused; it simply matches no niched claim. To route by a CHANNEL's own confirmed marketplace rather than one you chose, use the workflow-context tool instead of this parameter."
        },
        "limit": {
          "type": "number",
          "description": "How many claims come back in each bucket. Default 40.",
          "default": 40,
          "minimum": 1
        }
      },
      "required": [
        "id"
      ],
      "additionalProperties": false
    },
    "outputSchema": {
      "type": "object",
      "properties": {
        "workflow": {
          "type": "string"
        },
        "niche": {
          "type": "string",
          "description": "The marketplace the claims were routed for, when one was supplied."
        },
        "rules": {
          "type": "array",
          "description": "Laws. Enforce them.",
          "items": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string"
              },
              "claim": {
                "type": "string"
              },
              "standing": {
                "type": "string",
                "description": "Its rung on the evidence ladder, which decided the bucket it is in."
              },
              "mode": {
                "type": "string",
                "description": "How this workflow may apply it: rule, prior, hypothesis, prohibition, do-not-repeat."
              },
              "evidence": {
                "type": "object",
                "description": "Present only when measured. A prior without this is not a prior, and is omitted rather than sent.",
                "properties": {
                  "heldPct": {
                    "type": "number"
                  },
                  "units": {
                    "type": "number",
                    "description": "How many INDEPENDENT things it rests on."
                  },
                  "unitNoun": {
                    "type": "string",
                    "description": "What kind of thing a unit is. Three readings from one crawl are not three channels."
                  },
                  "causalRung": {
                    "type": "string",
                    "description": "What kind of claim the evidence can support."
                  }
                }
              }
            },
            "required": [
              "id",
              "claim",
              "standing",
              "mode"
            ]
          }
        },
        "priors": {
          "type": "array",
          "description": "Measured candidates. Weight them; the evidence is attached, and a prior with no evidence is omitted rather than sent.",
          "items": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string"
              },
              "claim": {
                "type": "string"
              },
              "standing": {
                "type": "string",
                "description": "Its rung on the evidence ladder, which decided the bucket it is in."
              },
              "mode": {
                "type": "string",
                "description": "How this workflow may apply it: rule, prior, hypothesis, prohibition, do-not-repeat."
              },
              "evidence": {
                "type": "object",
                "description": "Present only when measured. A prior without this is not a prior, and is omitted rather than sent.",
                "properties": {
                  "heldPct": {
                    "type": "number"
                  },
                  "units": {
                    "type": "number",
                    "description": "How many INDEPENDENT things it rests on."
                  },
                  "unitNoun": {
                    "type": "string",
                    "description": "What kind of thing a unit is. Three readings from one crawl are not three channels."
                  },
                  "causalRung": {
                    "type": "string",
                    "description": "What kind of claim the evidence can support."
                  }
                }
              }
            },
            "required": [
              "id",
              "claim",
              "standing",
              "mode"
            ]
          }
        },
        "hypotheses": {
          "type": "array",
          "description": "Theories. Something to TEST, labelled untested in prose. Never assert one.",
          "items": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string"
              },
              "claim": {
                "type": "string"
              },
              "standing": {
                "type": "string",
                "description": "Its rung on the evidence ladder, which decided the bucket it is in."
              },
              "mode": {
                "type": "string",
                "description": "How this workflow may apply it: rule, prior, hypothesis, prohibition, do-not-repeat."
              },
              "evidence": {
                "type": "object",
                "description": "Present only when measured. A prior without this is not a prior, and is omitted rather than sent.",
                "properties": {
                  "heldPct": {
                    "type": "number"
                  },
                  "units": {
                    "type": "number",
                    "description": "How many INDEPENDENT things it rests on."
                  },
                  "unitNoun": {
                    "type": "string",
                    "description": "What kind of thing a unit is. Three readings from one crawl are not three channels."
                  },
                  "causalRung": {
                    "type": "string",
                    "description": "What kind of claim the evidence can support."
                  }
                }
              }
            },
            "required": [
              "id",
              "claim",
              "standing",
              "mode"
            ]
          }
        },
        "prohibitions": {
          "type": "array",
          "description": "Warnings: moves this workflow must not recommend.",
          "items": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string"
              },
              "claim": {
                "type": "string"
              },
              "standing": {
                "type": "string",
                "description": "Its rung on the evidence ladder, which decided the bucket it is in."
              },
              "mode": {
                "type": "string",
                "description": "How this workflow may apply it: rule, prior, hypothesis, prohibition, do-not-repeat."
              },
              "evidence": {
                "type": "object",
                "description": "Present only when measured. A prior without this is not a prior, and is omitted rather than sent.",
                "properties": {
                  "heldPct": {
                    "type": "number"
                  },
                  "units": {
                    "type": "number",
                    "description": "How many INDEPENDENT things it rests on."
                  },
                  "unitNoun": {
                    "type": "string",
                    "description": "What kind of thing a unit is. Three readings from one crawl are not three channels."
                  },
                  "causalRung": {
                    "type": "string",
                    "description": "What kind of claim the evidence can support."
                  }
                }
              }
            },
            "required": [
              "id",
              "claim",
              "standing",
              "mode"
            ]
          }
        },
        "doNotRepeat": {
          "type": "array",
          "description": "Claims the data refuted, listed so they are not re-derived.",
          "items": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string"
              },
              "claim": {
                "type": "string"
              },
              "standing": {
                "type": "string",
                "description": "Its rung on the evidence ladder, which decided the bucket it is in."
              },
              "mode": {
                "type": "string",
                "description": "How this workflow may apply it: rule, prior, hypothesis, prohibition, do-not-repeat."
              },
              "evidence": {
                "type": "object",
                "description": "Present only when measured. A prior without this is not a prior, and is omitted rather than sent.",
                "properties": {
                  "heldPct": {
                    "type": "number"
                  },
                  "units": {
                    "type": "number",
                    "description": "How many INDEPENDENT things it rests on."
                  },
                  "unitNoun": {
                    "type": "string",
                    "description": "What kind of thing a unit is. Three readings from one crawl are not three channels."
                  },
                  "causalRung": {
                    "type": "string",
                    "description": "What kind of claim the evidence can support."
                  }
                }
              }
            },
            "required": [
              "id",
              "claim",
              "standing",
              "mode"
            ]
          }
        },
        "omitted": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "Everything removed and why, narrowings first and caps last: the workflow's categories, its topic, the same two over the refuted claims, then any cap. The category narrowing is the large one and the workflow decides it: every workflow declares categories, so every one of them narrows, and each line here states its own count. Read this list rather than assuming a bucket is the whole store."
        },
        "withheld": {
          "type": "object",
          "description": "On-topic claims this workflow was NOT permitted to apply, counted by standing. A concept resting on zero laws should say that theories exist and none was allowed to constrain it.",
          "additionalProperties": {
            "type": "number"
          }
        }
      },
      "required": [
        "workflow",
        "rules",
        "priors",
        "hypotheses",
        "prohibitions",
        "doNotRepeat",
        "omitted",
        "withheld"
      ],
      "description": "Five buckets by application mode, what was left out, and what standing withheld."
    }
  },
  {
    "name": "workflow_context",
    "canonicalName": "workflowContext",
    "category": "channels",
    "path": "workflowContext",
    "title": "Workflow context for a channel",
    "description": "The claims one workflow may apply to one channel, routed by that channel's CONFIRMED marketplace rather than by a niche you choose. It carries the channel's row, the workflow's registry entry, the claims bucketed by the mode they are permitted in, and the mode contract itself as data. Prefer this over calling the workflow tool with a niche of your own: picking the niche is a routing decision, and getting it wrong returns a well-formed answer about a marketplace the channel is not in. There is no niche parameter for that reason. A channel with no confirmed marketplace is routed to the general store and the answer says so. `limit` caps how many claims come back per bucket (default 40). Whatever a cap left out is named in `workflow.omitted`.",
    "returns": "The channel row, how it was routed, the registry entry, the bucketed claims, and the mode contract.",
    "annotations": {
      "title": "Workflow context for a channel",
      "readOnlyHint": true,
      "openWorldHint": false
    },
    "inputSchema": {
      "type": "object",
      "properties": {
        "channelId": {
          "type": "string",
          "description": "A YouTube channel id. Required."
        },
        "workflowId": {
          "type": "string",
          "description": "A workflow id from the workflows tool, e.g. video-suggestion. Required."
        },
        "limit": {
          "type": "number",
          "description": "How many claims come back in each bucket. Default 40.",
          "default": 40,
          "minimum": 1
        }
      },
      "required": [
        "channelId",
        "workflowId"
      ],
      "additionalProperties": false
    },
    "outputSchema": {
      "type": "object",
      "properties": {
        "channel": {
          "type": "object",
          "properties": {
            "channelId": {
              "type": "string"
            },
            "name": {
              "type": "string",
              "description": "Its name, or the id when nothing has measured it yet."
            },
            "niche": {
              "type": [
                "string",
                "null"
              ],
              "description": "The marketplace, only when a HUMAN confirmed it. A proposal tags nothing and reads as null."
            },
            "scaleBand": {
              "type": [
                "string",
                "null"
              ]
            },
            "videos": {
              "type": "number",
              "description": "Uploads in the catalogue."
            },
            "measurableVideos": {
              "type": "number",
              "description": "Uploads a probe can read, usually fewer."
            }
          },
          "required": [
            "channelId",
            "name",
            "videos"
          ],
          "description": "Exactly what one row of the channels tool returns."
        },
        "routing": {
          "type": "string",
          "description": "Which marketplace routed this answer, whether any claim is actually scoped to it, and whether a person confirmed it."
        },
        "registry": {
          "type": "object",
          "properties": {
            "id": {
              "type": "string",
              "description": "Pass this to the workflow tool."
            },
            "name": {
              "type": "string"
            },
            "department": {
              "type": "string",
              "description": "Which deliverable it belongs to."
            },
            "question": {
              "type": "string",
              "description": "The one question it answers."
            },
            "looksAt": {
              "type": "array",
              "items": {
                "type": "string"
              },
              "description": "What it reads."
            },
            "applies": {
              "type": "array",
              "items": {
                "type": "string"
              },
              "description": "The application modes it is permitted: rule, prior, hypothesis, prohibition, do-not-repeat. Anything else is filtered out."
            },
            "produces": {
              "type": "string"
            },
            "writesBack": {
              "type": "string",
              "description": "What it records so the next workflow starts further along."
            },
            "neverDoes": {
              "type": "array",
              "items": {
                "type": "string"
              },
              "description": "Prohibitions on the workflow itself, not on the advice."
            },
            "entry": {
              "type": "string",
              "description": "What you can do with this workflow from here: the tool to call, or that Influint runs it and what reaches you."
            },
            "status": {
              "type": "string",
              "description": "`planned` when it is not implemented yet — a stated gap, never a claim."
            }
          },
          "required": [
            "id",
            "name",
            "question",
            "applies",
            "produces"
          ],
          "description": "Exactly what one row of the workflows tool returns."
        },
        "workflow": {
          "type": "object",
          "description": "Exactly what the workflow tool returns; that tool's output schema names every bucket.",
          "properties": {
            "omitted": {
              "type": "array",
              "items": {
                "type": "string"
              },
              "description": "Everything removed and why, narrowings first and caps last: the workflow's categories, its topic, the same two over the refuted claims, then any cap. The category narrowing is the large one and the workflow decides it: every workflow declares categories, so every one of them narrows, and each line here states its own count. Read this list rather than assuming a bucket is the whole store."
            },
            "withheld": {
              "type": "object",
              "description": "On-topic claims this workflow was NOT permitted to apply, counted by standing.",
              "additionalProperties": {
                "type": "number"
              }
            }
          }
        },
        "modes": {
          "type": "object",
          "description": "The ONLY application modes each standing may reach a workflow in. Travels with the answer so no consumer has to copy it: the copy that exists downstream is pinned to a revision hash in a fail-closed validator, and the day this table moves that validator starts rejecting correct answers as drift.",
          "additionalProperties": {
            "type": "array",
            "items": {
              "type": "string"
            }
          }
        }
      },
      "required": [
        "channel",
        "routing",
        "registry",
        "workflow",
        "modes"
      ],
      "description": "The channel row, how it was routed, the registry entry, the bucketed claims, and the mode contract."
    }
  },
  {
    "name": "stage_guide",
    "canonicalName": "stageGuide",
    "category": "workflows",
    "path": "stageGuide",
    "title": "Method for a stage of work",
    "description": "The method for one stage of a creator's work: which tool to call first, how a claim's standing lets you apply it at that stage, what every answer must carry and what never to state. Read a stage's guide before you work that stage. With no `stage`, the stages and when each applies.",
    "returns": "The stages and when each applies; for a named stage, its method as text.",
    "annotations": {
      "title": "Method for a stage of work",
      "readOnlyHint": true,
      "openWorldHint": false
    },
    "inputSchema": {
      "type": "object",
      "properties": {
        "stage": {
          "type": "string",
          "description": "The stage to return the method for. Omit it for the list of stages. One of: channel-audit, ideation, packaging, creative, production, post-production, evidence.",
          "enum": [
            "channel-audit",
            "ideation",
            "packaging",
            "creative",
            "production",
            "post-production",
            "evidence"
          ]
        }
      },
      "additionalProperties": false
    },
    "outputSchema": {
      "type": "object",
      "properties": {
        "stages": {
          "type": "array",
          "description": "Every stage, whichever was asked for.",
          "items": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string"
              },
              "title": {
                "type": "string"
              },
              "use": {
                "type": "string",
                "description": "When to reach for this stage."
              },
              "skill": {
                "type": "string",
                "description": "The name of the skill, and of the prompt, that carry the same method."
              }
            }
          }
        },
        "next": {
          "type": "string",
          "description": "Present when no stage was named: how to ask for one."
        },
        "stage": {
          "type": "string"
        },
        "title": {
          "type": "string"
        },
        "skill": {
          "type": "string"
        },
        "guide": {
          "type": "string",
          "description": "The method as Markdown. It is generated from the workflow register and the mode contract; follow it as written."
        }
      },
      "required": [
        "stages"
      ],
      "description": "The stages and when each applies; for a named stage, its method as text."
    }
  },
  {
    "name": "channel_deliverable",
    "canonicalName": "deliverable",
    "category": "channels",
    "path": "deliverable",
    "title": "Finished document for a channel",
    "description": "A finished, hand-over-ready document for one channel, built by code with no model, so the same data twice gives the same document. Every kind opens with what it rests on, files each item against the dimension it moves (clickability, watchability, replayability, or cost), cites each claim with its standing and the mode it may be applied in, and ends with what it does NOT establish. Use it when the output is for a person: hand over `markdown` as it is rather than re-summarising it, because a summary is where a figure loses the basis it rests on. Kinds: action-plan (the channel audit's ordered moves), production-plan (runtime, the watch pair and the curve against the channel's own norm), packaging-brief (click-through, the channel's shapes and the title frameworks it has used, scored on its own uploads, and the packaging claims), channel-standing (where it sits against its marketplace and the fleet), workflow-brief (what one registered workflow may apply to this channel; needs workflowId).",
    "returns": "The document as Markdown, and the structure it was rendered from.",
    "annotations": {
      "title": "Finished document for a channel",
      "readOnlyHint": true,
      "openWorldHint": false
    },
    "inputSchema": {
      "type": "object",
      "properties": {
        "channelId": {
          "type": "string",
          "description": "A YouTube channel id. Required."
        },
        "kind": {
          "type": "string",
          "description": "Which document to build. One of: action-plan, production-plan, packaging-brief, channel-standing, workflow-brief. Required.",
          "enum": [
            "action-plan",
            "production-plan",
            "packaging-brief",
            "channel-standing",
            "workflow-brief"
          ]
        },
        "workflowId": {
          "type": "string",
          "description": "For kind=workflow-brief only: a workflow id from the workflows tool, e.g. video-suggestion."
        }
      },
      "required": [
        "channelId",
        "kind"
      ],
      "additionalProperties": false
    },
    "outputSchema": {
      "type": "object",
      "properties": {
        "kind": {
          "type": "string"
        },
        "title": {
          "type": "string"
        },
        "markdown": {
          "type": "string",
          "description": "The whole document, ready to hand over. It already carries every basis, citation and limit; do not strip them."
        },
        "deliverable": {
          "type": "object",
          "description": "The structure the Markdown was rendered from.",
          "properties": {
            "channel": {
              "type": "object",
              "properties": {
                "id": {
                  "type": "string"
                },
                "name": {
                  "type": [
                    "string",
                    "null"
                  ]
                },
                "niche": {
                  "type": [
                    "string",
                    "null"
                  ],
                  "description": "The channel's CONFIRMED marketplace, or null when no person has confirmed one; claims were routed by it."
                }
              }
            },
            "generatedAt": {
              "type": "string"
            },
            "restsOn": {
              "type": "array",
              "items": {
                "type": "string"
              },
              "description": "What the document rests on: windows, counts, freshness. Read before any instruction."
            },
            "sections": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "heading": {
                    "type": "string"
                  },
                  "intro": {
                    "type": "string"
                  },
                  "empty": {
                    "type": "string",
                    "description": "Said instead of an empty list, so an absence is not mistaken for an oversight."
                  },
                  "items": {
                    "type": "array",
                    "items": {
                      "type": "object",
                      "properties": {
                        "text": {
                          "type": "string"
                        },
                        "dimension": {
                          "type": "string",
                          "description": "clickability, watchability, replayability, or cost."
                        },
                        "basis": {
                          "type": "string",
                          "description": "The arithmetic behind the item, in full."
                        },
                        "confidence": {
                          "type": "string",
                          "description": "What backs it: a measured law, this channel's own arithmetic, a lead, a hypothesis, a warning, a refuted claim, or operator direction."
                        },
                        "caveat": {
                          "type": "string"
                        },
                        "citation": {
                          "type": "object",
                          "properties": {
                            "claimId": {
                              "type": "string"
                            },
                            "standing": {
                              "type": "string",
                              "description": "The claim's standing on the evidence ladder when the document was built."
                            },
                            "mode": {
                              "type": "string",
                              "description": "How this workflow was permitted to apply it: rule, prior, hypothesis, prohibition or do-not-repeat."
                            },
                            "measured": {
                              "type": "string",
                              "description": "Its measurement in words, or the sentence saying it is not measured."
                            },
                            "crossedFrom": {
                              "type": "string",
                              "description": "Set when the claim was earned in a neighbouring marketplace: a suggestion here, never a rule."
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            },
            "limits": {
              "type": "array",
              "items": {
                "type": "string"
              },
              "description": "What the document does not establish. Never empty; keep it with the document."
            },
            "sources": {
              "type": "array",
              "items": {
                "type": "string"
              },
              "description": "Where the figures came from, in plain words."
            }
          }
        }
      },
      "required": [
        "kind",
        "title",
        "markdown",
        "deliverable"
      ],
      "description": "The document as Markdown, and the structure it was rendered from."
    }
  },
  {
    "name": "idea_check",
    "canonicalName": "ideaCheck",
    "category": "channels",
    "path": "ideaCheck",
    "title": "An idea against this channel's past",
    "description": "Bring an idea you are considering. Returns the channel's own past videos whose titles resemble it, how each did against the channel's norm, and a projection when at least three carry a score. Code does the arithmetic. No close match is an unknown, not a good sign.",
    "returns": "The comparables with their scores, a summary, a projection or the reason there is none, and what the arithmetic cannot see.",
    "annotations": {
      "title": "An idea against this channel's past",
      "readOnlyHint": true,
      "openWorldHint": false
    },
    "inputSchema": {
      "type": "object",
      "properties": {
        "channelId": {
          "type": "string",
          "description": "A YouTube channel id. Required."
        },
        "idea": {
          "type": "string",
          "description": "The idea as a working title or one line. Required."
        }
      },
      "required": [
        "channelId",
        "idea"
      ],
      "additionalProperties": false
    },
    "outputSchema": {
      "type": "object",
      "properties": {
        "channelId": {
          "type": "string"
        },
        "channel": {
          "type": "string"
        },
        "idea": {
          "type": "string"
        },
        "viewsBasis": {
          "type": "string",
          "description": "first28d or lifetime: the one quantity this channel's videos are compared on."
        },
        "comparables": {
          "type": "array",
          "description": "This channel's own videos, closest first.",
          "items": {
            "type": "object",
            "properties": {
              "videoId": {
                "type": "string"
              },
              "title": {
                "type": "string"
              },
              "publishedAt": {
                "type": "string"
              },
              "similarity": {
                "type": "number",
                "description": "0 to 1. Word overlap weighted by how rare each word is on this channel, plus a bonus for a shared title shape."
              },
              "sameShape": {
                "type": "boolean"
              },
              "outlierScore": {
                "type": [
                  "number",
                  "null"
                ],
                "description": "Its views against the channel's norm at the time. 1 is typical. Null when unknown."
              }
            }
          }
        },
        "summary": {
          "type": "object",
          "properties": {
            "comparables": {
              "type": "number"
            },
            "scored": {
              "type": "number"
            },
            "medianScore": {
              "type": [
                "number",
                "null"
              ]
            },
            "beatTheNorm": {
              "type": "number"
            }
          }
        },
        "projection": {
          "type": [
            "object",
            "null"
          ],
          "description": "Views on `viewsBasis`. Arithmetic over past uploads, not a forecast. Null when too few comparables carry a score.",
          "properties": {
            "low": {
              "type": "number"
            },
            "mid": {
              "type": "number"
            },
            "high": {
              "type": "number"
            }
          }
        },
        "projectionWithheld": {
          "type": "string",
          "description": "Why there is no projection, when there is none."
        },
        "limits": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "What this does not establish. Read it before repeating a figure."
        }
      },
      "required": [
        "channelId",
        "idea",
        "comparables",
        "summary",
        "projection",
        "limits"
      ],
      "description": "The comparables with their scores, a summary, a projection or the reason there is none, and what the arithmetic cannot see."
    }
  },
  {
    "name": "title_check",
    "canonicalName": "titleCheck",
    "category": "channels",
    "path": "titleCheck",
    "title": "A title against this channel's shapes",
    "description": "Bring a title you have drafted. Returns the shapes it fits, from a library of practitioner frameworks and from this channel's own formats, with how the channel's own titles in each shape scored, and its length beside the channel's recent titles. A framework is a template, not evidence.",
    "returns": "The shapes the title fits with this channel's own figure for each, its length beside the channel's, and what a shape cannot tell you.",
    "annotations": {
      "title": "A title against this channel's shapes",
      "readOnlyHint": true,
      "openWorldHint": false
    },
    "inputSchema": {
      "type": "object",
      "properties": {
        "channelId": {
          "type": "string",
          "description": "A YouTube channel id. Required."
        },
        "title": {
          "type": "string",
          "description": "The draft title, as it would be published. Required."
        }
      },
      "required": [
        "channelId",
        "title"
      ],
      "additionalProperties": false
    },
    "outputSchema": {
      "type": "object",
      "properties": {
        "channelId": {
          "type": "string"
        },
        "channel": {
          "type": "string"
        },
        "title": {
          "type": "string"
        },
        "length": {
          "type": "object",
          "properties": {
            "words": {
              "type": "number"
            },
            "characters": {
              "type": "number"
            },
            "channelMedianWords": {
              "type": [
                "number",
                "null"
              ]
            },
            "shorterThanShareOfRecent": {
              "type": [
                "number",
                "null"
              ],
              "description": "The share of the channel's recent titles that are longer than this one, 0 to 1."
            },
            "recentTitles": {
              "type": "number"
            }
          }
        },
        "shapes": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "source": {
                "type": "string",
                "description": "framework: a practitioner's template. channel-format: a shape from this channel's own library."
              },
              "id": {
                "type": "string"
              },
              "template": {
                "type": "string"
              },
              "ownUses": {
                "type": "number",
                "description": "How many of this channel's own titles fit the shape."
              },
              "medianScore": {
                "type": [
                  "number",
                  "null"
                ],
                "description": "Their median score against the channel's norm. Null below three titles, or when the format's score is withheld."
              },
              "note": {
                "type": "string"
              }
            }
          }
        },
        "sameShapeAsOwn": {
          "type": "object",
          "properties": {
            "uses": {
              "type": "number"
            },
            "medianScore": {
              "type": [
                "number",
                "null"
              ]
            }
          }
        },
        "limits": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "What this does not establish. Read it before repeating a figure."
        }
      },
      "required": [
        "channelId",
        "title",
        "length",
        "shapes",
        "sameShapeAsOwn",
        "limits"
      ],
      "description": "The shapes the title fits with this channel's own figure for each, its length beside the channel's, and what a shape cannot tell you."
    }
  },
  {
    "name": "outline_check",
    "canonicalName": "outlineCheck",
    "category": "workflows",
    "path": "outlineCheck",
    "title": "An outline's structure",
    "description": "Bring an outline you have written, as JSON. Returns whether it holds (a hook of one kind, three to five segments, every segment ending on a payoff), what is missing, and suspicions about the drafting. Structure only, and it reads no channel.",
    "returns": "Whether it holds, what is missing, the drafting suspicions, and what a structure check cannot see.",
    "annotations": {
      "title": "An outline's structure",
      "readOnlyHint": true,
      "openWorldHint": false
    },
    "inputSchema": {
      "type": "object",
      "properties": {
        "outline": {
          "type": "string",
          "description": "JSON: {\"level\": 1|2|3, \"audience\": {\"segment\", \"emotion\", \"whyInterested\"}, \"hook\": {\"kind\": \"education\", \"target\", \"transformation\", \"stakes\"} or {\"kind\": \"entertainment\", \"character\", \"concept\", \"stakes\"}, \"segments\": [{\"title\", \"setup\", \"tension\", \"payoff\", \"transition\"}]}. Required."
        }
      },
      "required": [
        "outline"
      ],
      "additionalProperties": false
    },
    "outputSchema": {
      "type": "object",
      "properties": {
        "holds": {
          "type": "boolean",
          "description": "Every part the method asks for is present. Complete is not the same as good."
        },
        "problems": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "Missing parts. Each one is a reason the outline does not hold."
        },
        "warnings": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "Suspicions about the drafting, raised by a pattern in the words. None of them blocks."
        },
        "read": {
          "type": "object",
          "properties": {
            "level": {
              "type": "number"
            },
            "hook": {
              "type": "string"
            },
            "segments": {
              "type": "number"
            }
          }
        },
        "limits": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "What this does not establish."
        }
      },
      "required": [
        "holds",
        "problems",
        "warnings",
        "limits"
      ],
      "description": "Whether it holds, what is missing, the drafting suspicions, and what a structure check cannot see."
    }
  },
  {
    "name": "video_retention",
    "canonicalName": "videoRetention",
    "category": "channels",
    "path": "videoRetention",
    "title": "One video against the channel's norm",
    "description": "One video's retention at fixed marks through the video and on the clock, each beside the median of the channel's own recent uploads and the video's rank among them, with the written notes on its flagged moments. A curve says where viewers left and never why.",
    "returns": "The marks with the channel's median and the video's rank at each, the flagged moments with their notes, and what a curve cannot say.",
    "annotations": {
      "title": "One video against the channel's norm",
      "readOnlyHint": true,
      "openWorldHint": false
    },
    "inputSchema": {
      "type": "object",
      "properties": {
        "channelId": {
          "type": "string",
          "description": "A YouTube channel id. Required."
        },
        "videoId": {
          "type": "string",
          "description": "One of that channel's video ids. Omit it for the most recent upload that carries a curve; the answer lists the recent uploads to pick from."
        }
      },
      "required": [
        "channelId"
      ],
      "additionalProperties": false
    },
    "outputSchema": {
      "type": "object",
      "properties": {
        "channelId": {
          "type": "string"
        },
        "videoId": {
          "type": "string"
        },
        "title": {
          "type": "string"
        },
        "publishedAt": {
          "type": "string"
        },
        "durationSec": {
          "type": "number"
        },
        "hasCurve": {
          "type": "boolean"
        },
        "why": {
          "type": "string",
          "description": "Why there is nothing to compare, when there is not."
        },
        "cohort": {
          "type": "object",
          "description": "What the video is compared with: this channel's recent uploads that carry a usable curve.",
          "properties": {
            "videos": {
              "type": "number"
            },
            "windowed": {
              "type": "boolean"
            }
          }
        },
        "positions": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "at": {
                "type": "string",
                "description": "The mark: a share of the way through, or a time on the clock."
              },
              "video": {
                "type": "number",
                "description": "The share of this video's audience still watching there, 0 to 1."
              },
              "channelMedian": {
                "type": [
                  "number",
                  "null"
                ]
              },
              "rank": {
                "type": [
                  "number",
                  "null"
                ]
              },
              "of": {
                "type": "number",
                "description": "How many of the channel's recent uploads were long enough to be compared at this mark."
              }
            }
          }
        },
        "clock": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "at": {
                "type": "string",
                "description": "The mark: a share of the way through, or a time on the clock."
              },
              "video": {
                "type": "number",
                "description": "The share of this video's audience still watching there, 0 to 1."
              },
              "channelMedian": {
                "type": [
                  "number",
                  "null"
                ]
              },
              "rank": {
                "type": [
                  "number",
                  "null"
                ]
              },
              "of": {
                "type": "number",
                "description": "How many of the channel's recent uploads were long enough to be compared at this mark."
              }
            }
          }
        },
        "moments": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "kind": {
                "type": "string",
                "description": "drop or peak."
              },
              "at": {
                "type": "string"
              },
              "sec": {
                "type": "number"
              },
              "what": {
                "type": "string",
                "description": "What the curve does there."
              },
              "why": {
                "type": "string",
                "description": "A reading of the transcript at that second where one existed; a hypothesis to check where it did not."
              },
              "how": {
                "type": "string",
                "description": "The move to consider."
              },
              "caution": {
                "type": "string"
              }
            }
          }
        },
        "momentsOmitted": {
          "type": "string",
          "description": "Present when more flagged moments are stored than are listed."
        },
        "recentUploads": {
          "type": "array",
          "description": "The channel's most recent uploads, so the next call can name one.",
          "items": {
            "type": "object",
            "properties": {
              "videoId": {
                "type": "string"
              },
              "title": {
                "type": "string"
              },
              "publishedAt": {
                "type": "string"
              },
              "hasCurve": {
                "type": "boolean"
              },
              "hasNotes": {
                "type": "boolean"
              }
            }
          }
        },
        "limits": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "What this does not establish."
        }
      },
      "required": [
        "channelId",
        "videoId",
        "hasCurve",
        "cohort",
        "positions",
        "clock",
        "moments",
        "limits"
      ],
      "description": "The marks with the channel's median and the video's rank at each, the flagged moments with their notes, and what a curve cannot say."
    }
  }
];
const INSTRUCTIONS = "This server is read-only. It reads an evidence base about what moves YouTube performance, and one creator's own channels. It cannot start an analysis, publish or upload anything, or change a claim or its standing. When asked for one of those, say it cannot be done here; do not call a tool that only reads. Before you advise on a stage of a creator's work (channel-audit, ideation, packaging, creative, production, post-production, evidence), call `stage_guide` with that stage and follow the method it returns.";
const PROMPTS = [
  {
    "name": "influint-channel-audit",
    "title": "Channel audit: where the channel stands and what to do next",
    "description": "The method for this stage of work. Pick it when a creator asks how their channel is doing, which of clickability, watchability and replayability to work on first, or what to do next.",
    "text": "Work what I ask next by this method, using the Influint intelligence tools.\n\n# Channel audit: where the channel stands and what to do next\n\nUse this when a creator asks how their channel is doing, which of clickability, watchability and replayability to work on first, or what to do next.\n\n## What this stage answers\n\n- **Action list**: In order of viewers recoverable, what should this creator do next, and how well is each move evidenced?\n- **Channel audit deck**: Which of clickability, watchability and replayability is this channel's priority, and what is the next move on each?\n\n## Start here\n\n1. `channel_brief` with the channel id: the ordered moves, each with its evidence and its limits. Then `channel_facts` for where the channel sits against its own marketplace. Give the moves in the order they come back: they are ordered by arithmetic.\n2. Before you recommend anything the brief does not list: `workflow_context` with the channel id and `action-list`. It returns the claims this stage may apply, sorted by how each may be applied, and the moves not to recommend.\n\n## What you can do from here\n\n- **Action list** (workflow `action-list`): `channel_brief` with your channel id: the ordered moves, each with the evidence and the limits behind it. `channel_deliverable` with kind `action-plan` is the same list as a document.\n- **Channel audit deck** (workflow `channel-audit`): Run by Influint: the audit deck and its data sheet are produced on request. From here, `channel_facts` says where the channel sits against its marketplace and `channel_deliverable` with kind `channel-standing` is the written version.\n\n## What the answers are built from\n\n- the channel's curves\n- its format library and cadence\n- the ledger, for the confidence on each move\n- the views basis the channel is scored on\n- the channel's Studio or Analytics rollups per trailing window\n- its per-video first-28-day figures\n- the format library\n- the store, routed by niche — including what is held about how the platform distributes a video and who the audience on the far end of the funnel is\n\n## How to apply a claim\n\n`workflow_context` with the channel id and a workflow id returns the claims for that workflow already sorted by how each may be applied. The sorting is done by code from each claim's standing; do not move a claim from one list to another.\n\n- `rules`: a law, applied as a **rule**. A constraint on what you recommend. Say that it is a law: measured across channels and signed by a person.\n- `priors`: a law or a candidate law, applied as a **prior**. Weigh it; never enforce it. Quote what it rests on in the same sentence: the share of readings where it held, the number of channels, and the kind of evidence it is, since a correlation is not a cause.\n- `prohibitions`: a warning, applied as a **prohibition**. Do not recommend the move it names.\n- `doNotRepeat`: a claim the data rejected, applied as a **do-not-repeat**. Do not recommend it and do not re-derive it from first principles. If the creator raises it, say it was measured and did not hold.\n- A theory is not applied at this stage in any way. The answer counts the ones it held back, under `withheld`.\n\n## What every answer carries\n\n- A figure is one a tool returned. If you were not given it, say you do not have it; do not estimate it.\n- A figure a tool withholds is said as withheld, with the tool's own reason. Too few videos to project from is an answer.\n- Quote the unit and the count behind a claim (held on 12 of 19 channels), never \"consistent across YouTube\".\n- Carry the limits a tool returns with an answer whenever they bear on what you are saying.\n- The creator's own channel comes before the fleet: a figure from their own videos outranks a general claim.\n- A claim marked as craft (taste or procedure) is offered as a suggestion. It was never measured and cannot be.\n- This server only reads. It cannot start an analysis, publish, or change a claim; say so when asked for one of those.\n\n## Never\n\n- Never estimate a gain for a move beyond the one the tool gave.\n- Never cite a measurement as backing a move when the tool says it comes from another marketplace or another views basis.\n- Never state a figure for a channel that no tool returned.\n- Never present a theory as a finding.\n- Never give a recommendation without checking it against the claims the data refuted.\n"
  },
  {
    "name": "influint-ideation",
    "title": "Ideation: what to make next",
    "description": "The method for this stage of work. Pick it when a creator asks what to make next, brings an idea to be checked, or asks what an idea might get.",
    "text": "Work what I ask next by this method, using the Influint intelligence tools.\n\n# Ideation: what to make next\n\nUse this when a creator asks what to make next, brings an idea to be checked, or asks what an idea might get.\n\n## What this stage answers\n\n- **Video suggestion**: What should this channel make next, and what does its own history say each idea will do?\n\n## Start here\n\n1. `idea_check` with the channel id and each idea, before you say anything about how it will do: the channel's own videos it resembles, how those did against the channel's norm, and a projection when there are enough of them.\n2. Before you say whether an idea is a good one: `workflow_context` with the channel id and `video-suggestion`. It returns the claims this stage may apply, sorted by how each may be applied, and the moves not to recommend.\n\n## What you can do from here\n\n- **Video suggestion** (workflow `video-suggestion`): `idea_check` with your channel id and an idea: which of your own videos it resembles, how those did, and what that projects. `workflow_context` with this workflow's id returns what your own model may weight an idea by and what it must treat as untested. Influint runs the full batch of ideas on request.\n\n## What the answers are built from\n\n- the channel's OWN past videos first: which shapes beat its median, which sequels held, what the audience just saw\n- the format library and each format's observed lift\n- the niche corpus and trending, scored against each channel's own median\n- subjects the channel used recently, to exclude them\n\n## How to apply a claim\n\n`workflow_context` with the channel id and a workflow id returns the claims for that workflow already sorted by how each may be applied. The sorting is done by code from each claim's standing; do not move a claim from one list to another.\n\n- `rules`: a law, applied as a **rule**. A constraint on what you recommend. Say that it is a law: measured across channels and signed by a person.\n- `priors`: a law or a candidate law, applied as a **prior**. Weigh it; never enforce it. Quote what it rests on in the same sentence: the share of readings where it held, the number of channels, and the kind of evidence it is, since a correlation is not a cause.\n- `prohibitions`: a warning, applied as a **prohibition**. Do not recommend the move it names.\n- `doNotRepeat`: a claim the data rejected, applied as a **do-not-repeat**. Do not recommend it and do not re-derive it from first principles. If the creator raises it, say it was measured and did not hold.\n- A theory is not applied at this stage in any way. The answer counts the ones it held back, under `withheld`.\n\n## What every answer carries\n\n- A figure is one a tool returned. If you were not given it, say you do not have it; do not estimate it.\n- A figure a tool withholds is said as withheld, with the tool's own reason. Too few videos to project from is an answer.\n- Quote the unit and the count behind a claim (held on 12 of 19 channels), never \"consistent across YouTube\".\n- Carry the limits a tool returns with an answer whenever they bear on what you are saying.\n- The creator's own channel comes before the fleet: a figure from their own videos outranks a general claim.\n- A claim marked as craft (taste or procedure) is offered as a suggestion. It was never measured and cannot be.\n- This server only reads. It cannot start an analysis, publish, or change a claim; say so when asked for one of those.\n\n## Never\n\n- Never choose a view count: a projection is the tool's arithmetic, or it is absent.\n- Never cite one of the channel's videos that no tool returned.\n- Never fill a slate with variations of the single best-scoring shape.\n"
  },
  {
    "name": "influint-packaging",
    "title": "Packaging: titles and thumbnails",
    "description": "The method for this stage of work. Pick it when a creator is drafting or choosing a title or a thumbnail, or asks which packaging works on their channel.",
    "text": "Work what I ask next by this method, using the Influint intelligence tools.\n\n# Packaging: titles and thumbnails\n\nUse this when a creator is drafting or choosing a title or a thumbnail, or asks which packaging works on their channel.\n\n## What this stage answers\n\n- **Packaging brief**: Which title shapes, frameworks and lengths work on THIS channel, and what does the evidence base say about packaging beside them?\n- **Packaging concept**: For this idea on this channel, what would a package look like that obeys every packaging rule we hold, and which rules did it obey?\n\n## Start here\n\n1. `title_check` with the channel id and each draft title: the shapes it fits and how the channel's own titles in each shape scored. `channel_deliverable` with kind `packaging-brief` for what works on this channel as a whole.\n2. Before you judge a title or a thumbnail, or say how to change one: `workflow_context` with the channel id and `packaging-brief`. It returns the claims this stage may apply, sorted by how each may be applied, and the moves not to recommend.\n\n## What you can do from here\n\n- **Packaging brief** (workflow `packaging-brief`): `channel_deliverable` with kind `packaging-brief` for the whole brief, and `title_check` with your channel id and a draft title: the shapes it fits and how your own titles in each shape scored.\n- **Packaging concept** (workflow `packaging-concept`): Run by Influint: the concept image is rendered on its own machine. From here, `workflow_context` with this workflow's id returns the packaging claims and says which were withheld.\n\n## What the answers are built from\n\n- click-through as Studio reports it, never views over impressions\n- the channel's own format library, scored on its own age-normalised outlier scores, with the era flag carried through\n- the practitioner title frameworks this channel has actually used, looked up on its own catalogue\n- title length as a position in the marketplace's distribution\n- the thumbnail's pixel statistics against click-through on this channel, beside the fleet reading and its date\n- the packaging claims: laws as rules, measured candidate-laws as priors, theories as things to test, warnings and refuted claims as moves not to make\n- the channel's OWN top thumbnails by first-28-day CTR, for its visual grammar\n- the format the idea belongs to and its observed lift\n- the packaging claims: laws as constraints, MEASURED candidate-laws as weighted priors with their evidence attached, warnings as negatives, refuted claims as things not to reach for\n\n## How to apply a claim\n\n`workflow_context` with the channel id and a workflow id returns the claims for that workflow already sorted by how each may be applied. The sorting is done by code from each claim's standing; do not move a claim from one list to another.\n\n- `rules`: a law, applied as a **rule**. A constraint on what you recommend. Say that it is a law: measured across channels and signed by a person.\n- `priors`: a law or a candidate law, applied as a **prior**. Weigh it; never enforce it. Quote what it rests on in the same sentence: the share of readings where it held, the number of channels, and the kind of evidence it is, since a correlation is not a cause.\n- `hypotheses`: a candidate law or a theory, applied as a **hypothesis**. Use it only to propose something to test, and say in those words that it is untested. Never state it as a rule or as a finding.\n- `prohibitions`: a warning, applied as a **prohibition**. Do not recommend the move it names.\n- `doNotRepeat`: a claim the data rejected, applied as a **do-not-repeat**. Do not recommend it and do not re-derive it from first principles. If the creator raises it, say it was measured and did not hold.\n- `packaging-concept` is permitted **rule**, **prior**, **prohibition**, **do-not-repeat** only.\n\n## What every answer carries\n\n- A figure is one a tool returned. If you were not given it, say you do not have it; do not estimate it.\n- A figure a tool withholds is said as withheld, with the tool's own reason. Too few videos to project from is an answer.\n- Quote the unit and the count behind a claim (held on 12 of 19 channels), never \"consistent across YouTube\".\n- Carry the limits a tool returns with an answer whenever they bear on what you are saying.\n- The creator's own channel comes before the fleet: a figure from their own videos outranks a general claim.\n- A claim marked as craft (taste or procedure) is offered as a suggestion. It was never measured and cannot be.\n- This server only reads. It cannot start an analysis, publish, or change a claim; say so when asked for one of those.\n\n## Never\n\n- Never say anything about what a thumbnail depicts — faces, text, focal points: only its pixel statistics are read, and the brief says so rather than implying the rest was checked.\n- Never present one channel's pixel correlation as a rule when the fleet reading does not reproduce it.\n- Never give a framework a number it did not earn on this channel's own uploads.\n- Never call a shape on fewer than three uploads a finding.\n- Never compute click-through as views over impressions.\n- Never present a concept image as a real thumbnail or as tested.\n- Never attach a projected click-through rate to an image.\n- Never apply a theory as a constraint on a design.\n"
  },
  {
    "name": "influint-creative",
    "title": "Creative: the hook, the segments and the outline",
    "description": "The method for this stage of work. Pick it when a creator is outlining or scripting a video, or asks for a hook or a structure.",
    "text": "Work what I ask next by this method, using the Influint intelligence tools.\n\n# Creative: the hook, the segments and the outline\n\nUse this when a creator is outlining or scripting a video, or asks for a hook or a structure.\n\n## What this stage answers\n\n- **Creative outline, hook and segments**: For this idea on this channel, what is the hook, and what are the segments — each opening on a problem and closing on a payoff?\n\n## Start here\n\n1. Before you write or change a hook or a segment: `workflow_context` with the channel id and `creative-outline`. It returns the claims this stage may apply, sorted by how each may be applied, and the moves not to recommend.\n2. Write the outline in the shape the method asks for, then `outline_check` with it as JSON before it is written up. A refused outline is rewritten by you, not repaired by the tool.\n\n## What you can do from here\n\n- **Creative outline, hook and segments** (workflow `creative-outline`): `outline_check` with an outline as JSON: whether it has the parts the method asks for, and which drafting mistakes it may be making. `workflow_context` with this workflow's id returns the claims your own model may apply to a hook and its segments.\n\n## What the answers are built from\n\n- the supplied scriptwriting method as a checkable structure: three steps, two hook structures, three levels\n- where THIS channel loses people, from its own curve compared with its marketplace and the fleet\n- the retention claims: laws as constraints on structure, warnings as beats not to write\n\n## How to apply a claim\n\n`workflow_context` with the channel id and a workflow id returns the claims for that workflow already sorted by how each may be applied. The sorting is done by code from each claim's standing; do not move a claim from one list to another.\n\n- `rules`: a law, applied as a **rule**. A constraint on what you recommend. Say that it is a law: measured across channels and signed by a person.\n- `priors`: a law or a candidate law, applied as a **prior**. Weigh it; never enforce it. Quote what it rests on in the same sentence: the share of readings where it held, the number of channels, and the kind of evidence it is, since a correlation is not a cause.\n- `prohibitions`: a warning, applied as a **prohibition**. Do not recommend the move it names.\n- `doNotRepeat`: a claim the data rejected, applied as a **do-not-repeat**. Do not recommend it and do not re-derive it from first principles. If the creator raises it, say it was measured and did not hold.\n- A theory is not applied at this stage in any way. The answer counts the ones it held back, under `withheld`.\n\n## What every answer carries\n\n- A figure is one a tool returned. If you were not given it, say you do not have it; do not estimate it.\n- A figure a tool withholds is said as withheld, with the tool's own reason. Too few videos to project from is an answer.\n- Quote the unit and the count behind a claim (held on 12 of 19 channels), never \"consistent across YouTube\".\n- Carry the limits a tool returns with an answer whenever they bear on what you are saying.\n- The creator's own channel comes before the fleet: a figure from their own videos outranks a general claim.\n- A claim marked as craft (taste or procedure) is offered as a suggestion. It was never measured and cannot be.\n- This server only reads. It cannot start an analysis, publish, or change a claim; say so when asked for one of those.\n\n## Never\n\n- Never blend the two hook structures — an education hook promises a lesson, an entertainment hook a character, and a video given the wrong one promises what it does not deliver.\n- Never demand setup and tension at level 1, which is ~10% scripted by design for experience-led videos.\n- Never ask the last segment for a transition, because there is nothing to transition to.\n- Never present a drafting warning as a defect: it is a suspicion about prose for a person to confirm or dismiss.\n- Never attach a projected retention figure to an outline.\n"
  },
  {
    "name": "influint-production",
    "title": "Production: length, cadence, cost and the sponsor read",
    "description": "The method for this stage of work. Pick it when a creator is planning a shoot: how long a video should run, how often to publish, what it will cost, or where a sponsor read sits.",
    "text": "Work what I ask next by this method, using the Influint intelligence tools.\n\n# Production: length, cadence, cost and the sponsor read\n\nUse this when a creator is planning a shoot: how long a video should run, how often to publish, what it will cost, or where a sponsor read sits.\n\n## What this stage answers\n\n- **Production and post plan**: What will this video cost to make, how long should it run, and where does the sponsor read sit?\n\n## Start here\n\n1. `channel_deliverable` with the channel id and kind `production-plan`. It is computed from the channel's own numbers with no model involved, so quote it and do not re-derive it.\n2. Before you advise on anything the plan does not state: `workflow_context` with the channel id and `production-plan`. It returns the claims this stage may apply, sorted by how each may be applied, and the moves not to recommend.\n\n## What you can do from here\n\n- **Production and post plan** (workflow `production-plan`): `channel_deliverable` with kind `production-plan`: computed from the channel's own numbers, with no model involved.\n\n## What the answers are built from\n\n- this channel's own runtime, cadence and average view duration against its marketplace and the fleet\n- the moment census: which kind of beat works on this channel, measured against its own kind\n- the production and editing claims, which today are warnings and theories rather than laws\n\n## How to apply a claim\n\n`workflow_context` with the channel id and a workflow id returns the claims for that workflow already sorted by how each may be applied. The sorting is done by code from each claim's standing; do not move a claim from one list to another.\n\n- `rules`: a law, applied as a **rule**. A constraint on what you recommend. Say that it is a law: measured across channels and signed by a person.\n- `priors`: a law or a candidate law, applied as a **prior**. Weigh it; never enforce it. Quote what it rests on in the same sentence: the share of readings where it held, the number of channels, and the kind of evidence it is, since a correlation is not a cause.\n- `prohibitions`: a warning, applied as a **prohibition**. Do not recommend the move it names.\n- `doNotRepeat`: a claim the data rejected, applied as a **do-not-repeat**. Do not recommend it and do not re-derive it from first principles. If the creator raises it, say it was measured and did not hold.\n- A theory is not applied at this stage in any way. The answer counts the ones it held back, under `withheld`.\n\n## What every answer carries\n\n- A figure is one a tool returned. If you were not given it, say you do not have it; do not estimate it.\n- A figure a tool withholds is said as withheld, with the tool's own reason. Too few videos to project from is an answer.\n- Quote the unit and the count behind a claim (held on 12 of 19 channels), never \"consistent across YouTube\".\n- Carry the limits a tool returns with an answer whenever they bear on what you are saying.\n- The creator's own channel comes before the fleet: a figure from their own videos outranks a general claim.\n- A claim marked as craft (taste or procedure) is offered as a suggestion. It was never measured and cannot be.\n- This server only reads. It cannot start an analysis, publish, or change a claim; say so when asked for one of those.\n\n## Never\n\n- Never recommend moving an ad to after a reveal or payoff — viewers feel released and leave. This is OPERATOR DIRECTION carried in the segment prompts, not a measured law, and it is stated as such.\n- Never quote average view duration without its average percentage viewed: they trade off as runtime grows, so either can be moved by re-cutting length without holding anyone a second longer.\n- Never give a runtime target from a fleet median when the channel has its own distribution.\n- Never state a cadence for a channel whose uploads are bursty, where the median is an artefact of a bimodal spread.\n"
  },
  {
    "name": "influint-post-production",
    "title": "Post-production: where a video held its audience, and the edit",
    "description": "The method for this stage of work. Pick it when a creator is editing a video, or asks where a published one lost or kept its audience and what to change in the cut.",
    "text": "Work what I ask next by this method, using the Influint intelligence tools.\n\n# Post-production: where a video held its audience, and the edit\n\nUse this when a creator is editing a video, or asks where a published one lost or kept its audience and what to change in the cut.\n\n## What this stage answers\n\n- **Per-video retention notes**: At which second did this video lose or regain its audience, what was being said, and what is the one move?\n- **Moment census**: Which KIND of beat works on this channel, measured against its own kind at its own position?\n- **Cohort retention narrative**: Across the cohort, which habits are old, which are new, and where do viewers repeatedly quit?\n\n## Start here\n\n1. `video_retention` with the channel id, and a video id or none for the most recent upload that has a curve: the curve at fixed marks beside the channel's own recent uploads, and the written notes on its flagged moments. Its answer lists the recent uploads, so the next call can name one.\n2. Before you suggest a change to the edit: `workflow_context` with the channel id and `retention-notes`. It returns the claims this stage may apply, sorted by how each may be applied, and the moves not to recommend.\n\n## What you can do from here\n\n- **Per-video retention notes** (workflow `retention-notes`): `video_retention` with your channel id and a video id: that video's curve at fixed marks beside your own recent uploads, with the written notes on its flagged moments where Influint has analysed it. `workflow_context` with this workflow's id returns the claims your own model may apply to a note.\n- **Moment census** (workflow `moment-census`): Run by Influint over the channel's analysed videos. From here, `workflow_context` with this workflow's id returns the claims that apply to a kind of beat.\n- **Cohort retention narrative** (workflow `cohort-narrative`): Run by Influint: the workbook and deck are produced on request. From here, `workflow_context` with this workflow's id returns the claims that apply to a cohort's habits.\n\n## What the answers are built from\n\n- this video's retention curve as a hazard rate\n- the channel's own median at fixed marks\n- the transcript and seek frames at each flagged moment\n- the store, routed by niche\n- every flagged moment across the recent cohort\n- the transcript cue at each\n- the band norm for that position\n- ten top-by-views and ten most-recent curves\n- bands clustered by position and by clock time\n- the channel-audit deck's own prescriptions\n\n## How to apply a claim\n\n`workflow_context` with the channel id and a workflow id returns the claims for that workflow already sorted by how each may be applied. The sorting is done by code from each claim's standing; do not move a claim from one list to another.\n\n- `rules`: a law, applied as a **rule**. A constraint on what you recommend. Say that it is a law: measured across channels and signed by a person.\n- `priors`: a law or a candidate law, applied as a **prior**. Weigh it; never enforce it. Quote what it rests on in the same sentence: the share of readings where it held, the number of channels, and the kind of evidence it is, since a correlation is not a cause.\n- `hypotheses`: a candidate law or a theory, applied as a **hypothesis**. Use it only to propose something to test, and say in those words that it is untested. Never state it as a rule or as a finding.\n- `prohibitions`: a warning, applied as a **prohibition**. Do not recommend the move it names.\n- `doNotRepeat`: a claim the data rejected, applied as a **do-not-repeat**. Do not recommend it and do not re-derive it from first principles. If the creator raises it, say it was measured and did not hold.\n- `retention-notes` is permitted **rule**, **prior**, **prohibition**, **do-not-repeat** only.\n- `moment-census` is permitted **hypothesis** only.\n- `cohort-narrative` is permitted **rule**, **prior**, **prohibition**, **do-not-repeat** only.\n\n## What every answer carries\n\n- A figure is one a tool returned. If you were not given it, say you do not have it; do not estimate it.\n- A figure a tool withholds is said as withheld, with the tool's own reason. Too few videos to project from is an answer.\n- Quote the unit and the count behind a claim (held on 12 of 19 channels), never \"consistent across YouTube\".\n- Carry the limits a tool returns with an answer whenever they bear on what you are saying.\n- The creator's own channel comes before the fleet: a figure from their own videos outranks a general claim.\n- A claim marked as craft (taste or procedure) is offered as a suggestion. It was never measured and cannot be.\n- This server only reads. It cannot start an analysis, publish, or change a claim; say so when asked for one of those.\n\n## Never\n\n- Never invent a timestamp: a moment is one the tool returned, at the second it returned.\n- Never quote a figure no tool returned.\n- Never prescribe a change on a rise that held for fewer than five samples.\n"
  },
  {
    "name": "influint-evidence",
    "title": "Reading the evidence: what is known, and what it rests on",
    "description": "The method for this stage of work. Pick it when a creator asks what is known about YouTube, whether a piece of advice holds, or what a claim rests on.",
    "text": "Work what I ask next by this method, using the Influint intelligence tools.\n\n# Reading the evidence: what is known, and what it rests on\n\nUse this when a creator asks what is known about YouTube, whether a piece of advice holds, or what a claim rests on.\n\n## What this stage answers\n\n- **Client API and MCP**: What does this system know, routed to my niche, and what does each claim rest on?\n- **Daily cycle**: Which theory can be settled against data today, and does the record still agree with itself after it moves?\n- **Autoresearch**: Which claim that nobody has measured could be measured next, and does the proposal reproduce across channels?\n\n## Start here\n\n1. `intelligence_claims`: by default it returns what was measured or signed, and says how many claims it left out and how to ask for them. `intelligence_claim_evidence` with a claim's id before you lean on it: the readings behind it, the unit they were counted in, and its limits. `intelligence_vocabulary` lists the legal values for every parameter.\n2. The claims this stage may apply arrive with `intelligence_claims`: each claim comes with its standing, and the claims the data refuted come with every answer. No other call is needed for them.\n\n## What you can do from here\n\n- **Client API and MCP** (workflow `client-api`): This is the surface you are on: `intelligence_catalogue` opens a session, `intelligence_vocabulary` lists the legal values, `intelligence_claims` and `intelligence_claim_evidence` say what is believed and what it rests on.\n- **Daily cycle** (workflow `daily-cycle`): Not run from here. It re-measures the claims as new data arrives; you see the result as standings and evidence.\n- **Autoresearch** (workflow `autoresearch`): Not run from here. It is how the system measures its own unmeasured claims; what it settles reaches you as a claim's standing and evidence.\n\n## What the answers are built from\n\n- the store and ledger, read-only\n- the channel's confirmed niche\n- every theory the ladder has not graded, which is the backlog this cycle exists to work down\n- new uploads and curves — the evidence that arrived since yesterday\n- the ledger after re-measurement, and the adjudication queue it fills\n- the advice log, for whether what was recommended changed anything\n- the ledger's unmeasured theories\n- the closed accessor vocabulary\n- every channel context, so a proposal is scored fleet-wide\n\n## How to apply a claim\n\n`workflow_context` with the channel id and a workflow id returns the claims for that workflow already sorted by how each may be applied. The sorting is done by code from each claim's standing; do not move a claim from one list to another.\n\n- `rules`: a law, applied as a **rule**. A constraint on what you recommend. Say that it is a law: measured across channels and signed by a person.\n- `priors`: a law or a candidate law, applied as a **prior**. Weigh it; never enforce it. Quote what it rests on in the same sentence: the share of readings where it held, the number of channels, and the kind of evidence it is, since a correlation is not a cause.\n- `hypotheses`: a candidate law or a theory, applied as a **hypothesis**. Use it only to propose something to test, and say in those words that it is untested. Never state it as a rule or as a finding.\n- `prohibitions`: a warning, applied as a **prohibition**. Do not recommend the move it names.\n- `doNotRepeat`: a claim the data rejected, applied as a **do-not-repeat**. Do not recommend it and do not re-derive it from first principles. If the creator raises it, say it was measured and did not hold.\n\n## What every answer carries\n\n- A figure is one a tool returned. If you were not given it, say you do not have it; do not estimate it.\n- A figure a tool withholds is said as withheld, with the tool's own reason. Too few videos to project from is an answer.\n- Quote the unit and the count behind a claim (held on 12 of 19 channels), never \"consistent across YouTube\".\n- Carry the limits a tool returns with an answer whenever they bear on what you are saying.\n- The creator's own channel comes before the fleet: a figure from their own videos outranks a general claim.\n- A claim marked as craft (taste or procedure) is offered as a suggestion. It was never measured and cannot be.\n- This server only reads. It cannot start an analysis, publish, or change a claim; say so when asked for one of those.\n\n## Never\n\n- Never tell a creator that a standing was changed or an analysis was started from here: nothing on this surface writes.\n"
  }
];
const SETTINGS = [
  {
    "id": "claimLimit",
    "env": "CLAIM_LIMIT",
    "kind": "number",
    "where": "service",
    "min": 1,
    "max": 200
  },
  {
    "id": "prohibitionLimit",
    "env": "PROHIBITION_LIMIT",
    "kind": "number",
    "where": "service",
    "min": 1,
    "max": 100
  },
  {
    "id": "workflowClaimLimit",
    "env": "WORKFLOW_LIMIT",
    "kind": "number",
    "where": "service",
    "min": 1,
    "max": 100
  },
  {
    "id": "maxResultTokens",
    "env": "MAX_RESULT_TOKENS",
    "kind": "number",
    "where": "service",
    "min": 2000,
    "max": 200000,
    "default": 20000
  },
  {
    "id": "answerWords",
    "env": "ANSWER_WORDS",
    "kind": "number",
    "where": "connector",
    "min": 50,
    "max": 2000
  },
  {
    "id": "outputSchemas",
    "env": "OUTPUT_SCHEMAS",
    "kind": "switch",
    "where": "connector",
    "default": false
  }
];
const SETTINGS_HEADER = "x-influint-settings";
const CUT_HEADER = "x-result-cut";
const ANSWER_WORDS_SENTENCE = "The user asks that an answer run to at most {words} words. Never leave out a limit or a caveat a tool returned to fit that length: shorten the rest.";
// ── END GENERATED TOOL TABLE ───────────────────────────────────────────────

// ── settings a user may change ─────────────────────────────────────────────
//
// Read from the environment block of this connector's entry in the client's
// config, each under YT_INTELLIGENCE_<NAME>. The rows are generated above
// from the one settings table; this only reads them. A value that cannot be
// used is REFUSED, on every call, in words the assistant passes on: a user who
// set a cap and mistyped it would otherwise believe a cap was in force.
const SETTING_VALUES = {};
const SETTING_PROBLEMS = [];
for (const s of SETTINGS) {
  const name = `YT_INTELLIGENCE_${s.env}`;
  const raw = (process.env[name] || "").trim();
  if (!raw) {
    if (s.default !== undefined) SETTING_VALUES[s.id] = s.default;
    continue;
  }
  if (s.kind === "switch") {
    if (/^(1|true|yes|on)$/i.test(raw)) SETTING_VALUES[s.id] = true;
    else if (/^(0|false|no|off)$/i.test(raw)) SETTING_VALUES[s.id] = false;
    else SETTING_PROBLEMS.push(`${name} is "${raw}": it is a switch, 1 or 0.`);
    continue;
  }
  const n = Number(raw);
  if (!/^\d+$/.test(raw) || n < s.min || n > s.max) SETTING_PROBLEMS.push(`${name} is "${raw}": it takes a whole number from ${s.min} to ${s.max}.`);
  else SETTING_VALUES[s.id] = n;
}
// Output schemas are most of the tool list by size and tell a model little that
// the one-line "Returns:" does not. Off by default; a client that validates
// structured output sets YT_INTELLIGENCE_OUTPUT_SCHEMAS=1.
const OUTPUT_SCHEMAS = SETTING_VALUES.outputSchemas === true;
// What is applied where the answer is built travels with every call.
const SETTINGS_SENT = SETTINGS.filter((s) => s.where === "service" && SETTING_VALUES[s.id] !== undefined)
  .map((s) => `${s.id}=${SETTING_VALUES[s.id]}`)
  .join(";");
// A length is asked of the assistant only where the user set one. It is a
// request: nothing here can cut what an assistant writes.
const FIRST_WORDS =
  typeof SETTING_VALUES.answerWords === "number" ? `${INSTRUCTIONS} ${ANSWER_WORDS_SENTENCE.replace("{words}", String(SETTING_VALUES.answerWords))}` : INSTRUCTIONS;

// Both spellings resolve: the published MCP name and the canonical short name
// the HTTP path and the documents use. An alias that does not resolve is not an
// alias, and a caller holding either one is holding a real contract.
const byName = new Map();
for (const t of TOOLS) {
  byName.set(t.name, t);
  if (t.canonicalName && t.canonicalName !== t.name) byName.set(t.canonicalName, t);
}

async function callTool(name, args) {
  const tool = byName.get(name);
  if (!tool) {
    throw new Error(`no such tool: ${name}. This server has ${TOOLS.map((t) => t.name).join(", ")}.`);
  }
  if (!BASE || !KEY) {
    throw new Error(
      "YT_INTELLIGENCE_URL and YT_INTELLIGENCE_KEY must both be set. Ask whoever gave you this file for a key; it is read-only.",
    );
  }
  if (SETTING_PROBLEMS.length) {
    throw new Error(`A setting of this connector cannot be used, so nothing was asked. ${SETTING_PROBLEMS.join(" ")} Correct it in the connector's settings and restart.`);
  }
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(args || {})) {
    if (v !== undefined && v !== null && v !== "") q.set(k, String(v));
  }
  const url = `${BASE}/${tool.path}${q.toString() ? `?${q}` : ""}`;
  const res = await fetch(url, { headers: { authorization: `Bearer ${KEY}`, ...(SETTINGS_SENT ? { [SETTINGS_HEADER]: SETTINGS_SENT } : {}) } });
  const body = await res.text();
  if (!res.ok) {
    // The API's own error text explains the fix (a missing key, a 503 because
    // the deployment has the API switched off, a parameter it refused and the
    // legal values for it). Passing it through beats replacing it with a
    // status code.
    throw new Error(`HTTP ${res.status}: ${body.slice(0, 900)}`);
  }
  // An answer built again to fit the user's ceiling says so beside itself.
  return { body, note: res.headers.get(CUT_HEADER) || "" };
}

/**
 * A tool that declares an `outputSchema` must answer with `structuredContent`,
 * or a client validating the contract sees the tool break its own promise. The
 * text block stays alongside it: clients that predate structured output read
 * that one, and it is the only thing a human sees in a transcript.
 */
function resultFor({ body, note }) {
  const content = [{ type: "text", text: body }];
  if (note) content.push({ type: "text", text: note });
  let parsed;
  try {
    parsed = JSON.parse(body);
  } catch {
    return { content };
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return { content };
  // With no schema published there is no promise of structured content, and
  // sending the same body twice only costs the reader.
  if (!OUTPUT_SCHEMAS) return { content };
  return { content, structuredContent: parsed };
}

// ── JSON-RPC over newline-delimited stdio ──────────────────────────────────

const send = (msg) => process.stdout.write(`${JSON.stringify(msg)}\n`);
const reply = (id, result) => send({ jsonrpc: "2.0", id, result });
const fail = (id, code, message) => send({ jsonrpc: "2.0", id, error: { code, message } });

async function handle(msg) {
  const { id, method, params } = msg;
  // A notification has no id and must never be answered.
  const isRequest = id !== undefined && id !== null;

  switch (method) {
    case "initialize":
      return reply(id, {
        protocolVersion: params?.protocolVersion || DEFAULT_PROTOCOL,
        capabilities: { tools: {}, prompts: {} },
        serverInfo: { name: NAME, version: VERSION },
        // What this server will not do, in the server's own words. A tool list
        // says what each tool does and never what none of them can.
        instructions: FIRST_WORDS,
      });
    case "notifications/initialized":
    case "initialized":
      return;
    case "ping":
      return isRequest && reply(id, {});
    case "tools/list":
      return reply(id, {
        // Lean by default: a title, the read-only hint, the input schema, and
        // what comes back in one line. The full output schema on request.
        tools: TOOLS.map(({ name, title, description, returns, annotations, inputSchema, outputSchema }) =>
          OUTPUT_SCHEMAS
            ? { name, title, description, inputSchema, annotations, outputSchema }
            : { name, title, description: `${description} Returns: ${returns}`, inputSchema, annotations },
        ),
      });
    case "tools/call":
      try {
        const out = await callTool(params?.name, params?.arguments);
        return reply(id, resultFor(out));
      } catch (err) {
        // An MCP tool error is reported INSIDE the result with isError, not as
        // a JSON-RPC error: the model should see what went wrong and adapt,
        // rather than the client treating it as a broken server.
        return reply(id, { content: [{ type: "text", text: String(err?.message || err) }], isError: true });
      }
    // The method for each stage of a creator's work, for a person to pick from
    // the client's own list. The same text the `stage_guide` tool returns and
    // the skill files hold. Listed without the text; the text on request.
    case "prompts/list":
      return reply(id, { prompts: PROMPTS.map(({ name, title, description }) => ({ name, title, description })) });
    case "prompts/get": {
      const prompt = PROMPTS.find((p) => p.name === params?.name);
      if (!prompt) {
        // Invalid params, as the protocol asks for an unknown prompt name.
        return fail(id, -32602, `no such prompt: ${String(params?.name)}. This server has ${PROMPTS.map((p) => p.name).join(", ")}.`);
      }
      return reply(id, { description: prompt.description, messages: [{ role: "user", content: { type: "text", text: prompt.text } }] });
    }
    default:
      if (isRequest) fail(id, -32601, `method not found: ${method}`);
  }
}

let buf = "";
/**
 * Requests still in flight, and why they are counted.
 *
 * Every answer here waits on a `fetch`, and `process.exit(0)` on end-of-stdin
 * killed the process before those promises settled: a client that writes its
 * requests and closes the pipe got the synchronous replies and silently lost
 * every asynchronous one. It does not bite an interactive client, which holds
 * stdin open for the session, and it loses answers for anything scripted. So
 * end-of-stdin means "no more requests", not "stop working" — with a ceiling,
 * because a hung connector is a worse failure than a dropped answer.
 */
let inFlight = 0;
let stdinEnded = false;
const exitWhenIdle = () => {
  if (!stdinEnded || inFlight !== 0) return;
  // Stop holding the loop open and let the process END, rather than calling
  // process.exit here. Exiting while a socket from the last fetch is still
  // closing aborts on Windows with a libuv assertion
  // (`Assertion failed: !(handle->flags & UV_HANDLE_CLOSING)`), and moving the
  // call one turn later only narrowed the window — it came back on the next
  // run. Node's own keep-alive pool closes its socket within a few seconds and
  // the process then exits by itself with nothing left to do.
  process.stdin.pause();
  process.exitCode = 0;
  // A long stop, in case something really is stuck. `unref`ed, so it is never
  // itself the reason the process is alive, and far enough out that nothing is
  // mid-close when it fires.
  setTimeout(() => process.exit(0), 15_000).unref();
};
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => {
  buf += chunk;
  let nl;
  while ((nl = buf.indexOf("\n")) >= 0) {
    const line = buf.slice(0, nl).trim();
    buf = buf.slice(nl + 1);
    if (!line) continue;
    let msg;
    try {
      msg = JSON.parse(line);
    } catch {
      continue; // A malformed line is not worth killing the session over.
    }
    inFlight += 1;
    Promise.resolve(handle(msg))
      .catch((err) => {
        if (msg?.id !== undefined && msg?.id !== null) fail(msg.id, -32603, String(err?.message || err));
      })
      .finally(() => {
        inFlight -= 1;
        exitWhenIdle();
      });
  }
});
process.stdin.on("end", () => {
  stdinEnded = true;
  exitWhenIdle();
  setTimeout(() => process.exit(0), 60_000).unref();
});
