/* ═════════════════════ DECK 15: REFERENCES ═════════════════════ */
const S15 = [
  "1 · Scaler Content · Agentic AI Series (01–05)",
  "2 · Fast-Track Learning Order (Full Table)",
  "3 · External Articles & Research"
];

const D15 = [
{ s:0, q:"01 · Session 1: Your First AI Agent",
  lead:"Open the live interactive guide: [https://scaler-content.github.io/your-first-agent/](https://scaler-content.github.io/your-first-agent/)",
  p:[
    "**Repo / Slug:** `your-first-agent`",
    "**Topic:** Foundations of building your first AI agent end to end."
  ],
  f:String.raw`  01 ──► Your First AI Agent
         https://scaler-content.github.io/your-first-agent/`
},
{ s:0, q:"02 · Session 2: Giving Agents Tools",
  lead:"Open the live interactive guide: [https://scaler-content.github.io/giving-agents-tools/](https://scaler-content.github.io/giving-agents-tools/)",
  p:[
    "**Repo / Slug:** `giving-agents-tools`",
    "**Topic:** Function calling, tool schemas, and letting agents take real actions."
  ],
  f:String.raw`  02 ──► Giving Agents Tools
         https://scaler-content.github.io/giving-agents-tools/`
},
{ s:0, q:"03 · Session 3: Agents That Remember",
  lead:"Open the live interactive guide: [https://scaler-content.github.io/Agents-that-remember/](https://scaler-content.github.io/Agents-that-remember/)",
  p:[
    "**Repo / Slug:** `Agents-that-remember`",
    "**Topic:** Short-term context, long-term memory, and state across agent runs."
  ],
  f:String.raw`  03 ──► Agents That Remember
         https://scaler-content.github.io/Agents-that-remember/`
},
{ s:0, q:"04 · Session 4: How Agents Talk",
  lead:"Open the live interactive guide: [https://scaler-content.github.io/How-agents-talk/](https://scaler-content.github.io/How-agents-talk/)",
  p:[
    "**Repo / Slug:** `How-agents-talk`",
    "**Topic:** Agent communication patterns, protocols, and multi-agent coordination."
  ],
  f:String.raw`  04 ──► How Agents Talk
         https://scaler-content.github.io/How-agents-talk/`
},
{ s:0, q:"05 · Session 5: Shipping Agents to Production",
  lead:"Open the live interactive guide: [https://scaler-content.github.io/shipping-agents-to-production/](https://scaler-content.github.io/shipping-agents-to-production/)",
  p:[
    "**Repo / Slug:** `shipping-agents-to-production`",
    "**Topic:** Reliability, deployment, monitoring, and guardrails for production agents."
  ],
  f:String.raw`  05 ──► Shipping Agents to Production
         https://scaler-content.github.io/shipping-agents-to-production/`
},
{ s:1, q:"Fast-Track Learning Order (All Tiles + Scaler 01–05)",
  lead:"Follow this **exact order** from top to bottom: **Block 1 (Core)** → **Block 2 (RAG & Protocols)** → **Block 3 (Measure, Ship & Speak)**.",
  p:[
    "**Block 1 — Core Mental Models:** `01` Scaler 01 → `02` `#agentic` → `03` `#sysdesign` → `04` `#patterns` → `05` Scaler 02.",
    "**Block 2 — Retrieval, Memory & Protocols:** `06` `#rag` → `07` Scaler 03 → `08` `#mcp2026` → `09` Scaler 04 → `10` `#mcp`.",
    "**Block 3 — Measure, Ship & Speak:** `11` `#evals` → `12` `#llmops` → `13` Scaler 05 → `14` `#judgment` → `15` `#jev` → `16` `#projects` → `17` `#agents` → `18` `#cheatsheet` → `19` `#converse`."
  ],
  f:String.raw`  #  | BLOCK   | TILE / LINK        | WHAT YOU LEARN
  ───┼─────────┼────────────────────┼─────────────────────────────────────────
  01 | Core    | Scaler 01          | your-first-agent (agent loop basics)
  02 | Core    | #agentic           | Tools, loops, memory, error handling
  03 | Core    | #sysdesign         | 5-layer AI system architecture
  04 | Core    | #patterns          | Workflows vs agents vs multi-agent
  05 | Core    | Scaler 02          | giving-agents-tools (function calling)
  ───┼─────────┼────────────────────┼─────────────────────────────────────────
  06 | Connect | #rag               | Chunking, hybrid search, RRF, rerank
  07 | Connect | Scaler 03          | Agents-that-remember (memory & state)
  08 | Connect | #mcp2026           | Stateless MCP, MRTR, Tasks, EMA auth
  09 | Connect | Scaler 04          | How-agents-talk (protocols & comms)
  10 | Connect | #mcp               | Deeper MCP protocol & older context
  ───┼─────────┼────────────────────┼─────────────────────────────────────────
  11 | Ship    | #evals             | Model vs product evals, datasets, CI
  12 | Ship    | #llmops            | Tracing, monitoring, cost, latency
  13 | Ship    | Scaler 05          | shipping-agents-to-production
  14 | Ship    | #judgment          | Engineering tradeoffs & scoping
  15 | Ship    | #jev               | System-1 fast routing & guardrails
  16 | Ship    | #projects          | End-to-end applied AI builds
  17 | Ship    | #agents            | AWS · Strands multi-agent patterns
  18 | Speak   | #cheatsheet        | 30 plain-English recall questions
  19 | Speak   | #converse          | Spoken intro & project walkthroughs`
},
{ s:2, q:"Anthropic — Building Effective Agents",
  lead:"Open the canonical guide: [https://www.anthropic.com/research/building-effective-agents](https://www.anthropic.com/research/building-effective-agents)",
  p:[
    "**Why read it:** The classic blueprint separating **workflows** (chaining, routing, parallelization, orchestrator-workers, evaluator-optimizer) from **autonomous agents**.",
    "**Rule of thumb:** Start with the simplest solution — only add agentic complexity when it measurably improves outcomes."
  ],
  f:String.raw`  Prompt ──► Augmented LLM ──► Workflows (5 patterns) ──► Autonomous Agent`
}
];
