/* ═════════════════════ DECK 17: WHAT IS MCP (20 MIN) ═════════════════════ */
const S17 = [
  "1 · What is MCP (20 Min Visual Guide)",
  "2 · Quick Recall Q&A"
];

const G17 = [
{ s:0, q:"What is MCP? — Complete 20-Minute Overview",
  lead:"Companion visual deck for **`What is MCP ? | Completely Explained in 20 Minutes`** (`GeVCpohRU8Y`). Captures the full mental model with sampled frames from the video.",
  p:[
    "**Core idea:** MCP gives LLMs a single standard protocol to discover and call external tools, data, and prompts.",
    "**Three primitives:** **Tools** (actions the LLM can execute), **Resources** (read-only data/files), **Prompts** (reusable templates).",
    "**Transports:** Local **stdio** (same machine) and remote **Streamable HTTP** (cloud/enterprise).",
    "**See also:** For the latest July 2026 spec changes (stateless, MRTR, Tasks, EMA), open `#mcp2026` or `deep-dives/mcp-2026-guide.html`."
  ],
  m:"MCP = Tools (act) + Resources (read) + Prompts (guide) over a standard wire.",
  f:String.raw`  [ LLM / Host ] ◄──MCP Client──► [ MCP Server ] ──► [ Tools · Resources · Prompts ]`,
  imgs: [
    { src: "./images/mcp20min/01_01m45s.jpg", alt: "What is MCP frame 1 (01m45s)" },
    { src: "./images/mcp20min/02_04m23s.jpg", alt: "What is MCP frame 2 (04m23s)" },
    { src: "./images/mcp20min/03_07m01s.jpg", alt: "What is MCP frame 3 (07m01s)" },
    { src: "./images/mcp20min/04_09m52s.jpg", alt: "What is MCP frame 4 (09m52s)" }
  ]
},
{ s:0, q:"MCP Deep Walkthrough — Second Half Visuals",
  lead:"Second half of **`What is MCP ? | Completely Explained in 20 Minutes`** — architecture, live tool flow, and practical takeaways.",
  p:[
    "**Client ↔ Server boundary:** Host owns the LLM and user trust; Server owns API keys and execution.",
    "**Why reuse matters:** Write one MCP server (e.g., GitHub, Postgres, Slack) and plug it into Claude, Cursor, Codex, or your own agent."
  ],
  f:String.raw`  Write 1 MCP Server ──► Plug into ANY MCP-compatible Host ✓`,
  imgs: [
    { src: "./images/mcp20min/05_12m43s.jpg", alt: "What is MCP frame 5 (12m43s)" },
    { src: "./images/mcp20min/06_15m47s.jpg", alt: "What is MCP frame 6 (15m47s)" },
    { src: "./images/mcp20min/07_18m39s.jpg", alt: "What is MCP frame 7 (18m39s)" },
    { src: "./images/mcp20min/08_20m37s.jpg", alt: "What is MCP frame 8 (20m37s)" }
  ]
}
];

const D17 = [
{ s:1, q:"What are the 3 core primitives an MCP server exposes?",
  lead:"**Tools** (functions the model can call to take actions), **Resources** (structured read-only context like files or records), and **Prompts** (reusable prompt templates).",
  p:[
    "Tools = write / act.",
    "Resources = read / attach context.",
    "Prompts = standardized workflow templates."
  ],
  f:String.raw`  MCP Server = [ Tools (act) + Resources (read) + Prompts (templates) ]`
},
{ s:1, q:"When do you use stdio vs HTTP transport?",
  lead:"Use **stdio** for local desktop/IDE tools running as a subprocess on the same machine. Use **Streamable HTTP** for shared remote servers behind auth and load balancers.",
  p:[
    "stdio = local, zero network setup, single user.",
    "HTTP = remote, multi-user, scalable, OAuth-protected."
  ],
  f:String.raw`  Local CLI/IDE ──► stdio     |     Cloud/Team ──► Streamable HTTP`
}
];
