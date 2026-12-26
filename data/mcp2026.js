const S14 = [
  "1 · Foundations & Why MCP",
  "2 · Architecture & Original Lifecycle",
  "3 · MCP vs APIs vs Skills vs Plugins",
  "4 · 2026 Updates (Stateless, MRTR, Tasks)",
  "5 · Security, Extensions & Production"
];

const G14 = [
{ s:0, q:"What is MCP and why is it growing in 2026?",
  lead:"**Model Context Protocol (MCP)** is an **open standard** that gives AI apps a consistent way to connect with external tools and data — introduced by Anthropic in late 2024 and adopted by OpenAI and Google in mid 2025.",
  p:[
    "ChatGPT user MCP calls multiplied **98x** from Jan to Aug 2026.",
    "Companies report **500%+ growth** in MCP server usage in just a few months.",
    "Agents don't just chat — they act in **email, calendar, CRM, databases, GitHub**.",
    "2026 updates turned MCP from an early connector into a **production-ready standard**."
  ],
  m:"Open standard · Connect AI apps to external tools & data · Write once, use anywhere.",
  f:String.raw`  2024 (late)    2025 (early-mid)         2026
  ───────────    ────────────────         ────
  Anthropic      Agentic AI wave +        98x ChatGPT calls
  launches MCP   OpenAI & Google adopt    500%+ company usage
                                          Production-ready spec`,
  imgs: [
    { src: "./images/mcp/01-mcp-2026-agenda.jpg", alt: "MCP 2026 video agenda", cap: "From foundations to the current state of MCP in 2026." },
    { src: "./images/mcp/02-mcp-open-standard.jpg", alt: "Model Context Protocol open standard", cap: "An open standard that gives AI applications a consistent way to connect with external tools and data." }
  ]
},
{ s:0, q:"Why do AI agents need MCP alongside APIs?",
  lead:"APIs were built for **human developers** writing deterministic code. Agents need **context** — what tools exist, what each does, what arguments to pass — plus a standard way to discover, call, and authorize them.",
  p:[
    "With Gmail API, a developer reads docs and hardcodes exact requests.",
    "Without MCP, every team builds its own custom **middle layer** between the LLM and APIs.",
    "MCP standardizes **discovery, invocation, result format, and auth** across apps.",
    "MCP **does not replace APIs** — it sits right on top of them."
  ],
  m:"APIs = how software calls software. MCP = how AI discovers & calls those APIs safely.",
  f:String.raw`  AI Agent ──► MCP Layer (standard tools, schemas, auth) ──► Gmail API
  (natural      (discover · invoke · structured results)      (executes)
   language)`,
  imgs: [
    { src: "./images/mcp/04-security-auth-bridge.jpg", alt: "Security and authorization bridge in MCP", cap: "Every integration doesn't have to reinvent OAuth, API keys, and permissions." }
  ]
},
{ s:1, q:"MCP Architecture: Host, Client, and Server",
  lead:"MCP uses a **3-part client-server architecture**: the **Host** (app you use), the **MCP Client** (connector inside the host), and the **MCP Server** (adapter exposing external app capabilities).",
  p:[
    "**Host:** Codex, Claude Code, Cursor, ChatGPT app — manages model, context, permissions.",
    "**MCP Client:** sits inside the host; handles MCP connections, sends requests, gets responses.",
    "**MCP Server:** exposes tools & schemas, translates MCP requests into real API calls.",
    "Responses travel back in **two hops**: Server → Client → Host."
  ],
  m:"Host (app) owns Client (wire) → talks to Server (API translator).",
  f:String.raw`  ┌──────────── Host (e.g. Codex) ────────────┐
  │  [ AI Model ] ◄──► [ MCP Client ]         │
  └──────────────────────────┬────────────────┘
                             │ standardized MCP
                             ▼
                  [ Gmail MCP Server ]
                             │ Gmail API
                             ▼
                       [ Gmail API ]`,
  imgs: [
    { src: "./images/mcp/05-mcp-architecture-map.jpg", alt: "MCP architecture overview map", cap: "1. Architecture  ·  2. Email example  ·  3. Lifecycle." },
  ]
},
{ s:1, q:"The Original MCP Lifecycle (2025)",
  lead:"The original lifecycle had **4 steps**: **Initialization**, **Discovery**, **Request & Response**, and a **Session ID** to track ongoing conversations.",
  p:[
    "**Initialization:** client & server agree on MCP version and capabilities.",
    "**Discovery:** client asks what tools/resources exist and their argument schemas.",
    "**Request & Response:** model picks tool, client sends structured request, server returns result.",
    "**Session:** server issued a session ID so follow-up calls stayed linked."
  ],
  m:"Init → Discover → Call → Session ID (removed in July 2026!).",
  f:String.raw`  1. Initialization  (version + capabilities)
          │
          ▼
  2. Discovery       (tools + schemas)
          │
          ▼
  3. Request/Result  (structured tool call)
          │
          ▼
  4. Session ID      (tracks follow-up state)`,
  imgs: [
    { src: "./images/mcp/07-original-mcp-lifecycle.jpg", alt: "Original 4-step MCP lifecycle", cap: "Initialization, discovery, request and response, and session." },
    { src: "./images/mcp/08-init-and-discovery.jpg", alt: "Initialization and discovery handshake" }
  ]
},
{ s:2, q:"MCP vs APIs vs Skills vs Plugins",
  lead:"They are **not competitors** — they are **layers in the same stack**: **API** executes, **MCP** connects, **Skill** teaches the workflow, and **Plugin** bundles them for one-click install.",
  p:[
    "**API (bottom):** how software talks to Gmail, Stripe, or GitHub.",
    "**MCP (middle):** standardized layer letting AI discover and use API actions.",
    "**Skill (top):** reusable instructions, brand voice, examples, scripts for *how* to do the job.",
    "**Plugin (bundle):** installable package shipping skills + MCP servers together (e.g., OpenAI April 2026 marketplace, 90+ plugins)."
  ],
  m:"API executes · MCP connects · Skill instructs · Plugin packages.",
  f:String.raw`  ┌─────────────────── Plugin (bundle) ───────────────────┐
  │  [ Skill ]   how the task should be done              │
  │      ▼                                                │
  │  [ MCP ]     discover & call external capabilities    │
  └──────┬────────────────────────────────────────────────┘
         ▼
     [ API ]     actually talks to Gmail / Stripe / GitHub`,
  imgs: [
    { src: "./images/mcp/09-mcp-api-skills-plugins.jpg", alt: "MCP vs API vs Skills vs Plugins diagram", cap: "Four complementary layers, not competing standards." },
    { src: "./images/mcp/10-skill-mcp-api-stack.jpg", alt: "Skill on top of MCP on top of API", cap: "A skill uses an MCP server, which calls the underlying API." }
  ]
},
{ s:3, q:"MCP in 2026: Stateless Requests",
  lead:"In July 2026, MCP **removed initialization and session IDs**. Every request is now **self-contained**, so any server instance can handle any call without sticky routing or shared session stores.",
  p:[
    "At scale, Gmail MCP runs across many instances (Server 1, Server 7, Server 15).",
    "With sessions, hitting a different server meant **lost state** or heavy shared Redis/sticky routing.",
    "Stateless MCP moves required context into **each request** at the protocol level.",
    "Result: trivially **horizontally scalable** behind any load balancer."
  ],
  m:"No session ID = no sticky routing = scale horizontally.",
  f:String.raw`  2025 (stateful)                       2026 (stateless)
  ───────────────                       ────────────────
  Req 1 ──► Server 1 (holds state)      Req 1 ──► Server 1 (self-contained)
  Req 2 ──► Server 7 (missing state ✗)  Req 2 ──► Server 7 (works ✓)`,
  imgs: [
  ]
},
{ s:3, q:"Multi-Round Trip Requests (MRTR)",
  lead:"Without sessions, how does a server pause and ask the user for confirmation? **MRTR** closes the first request with an **`input_required`** flag plus a small **request state token**.",
  p:[
    "It is **not a server callback** — the first HTTP/MCP request finishes and closes.",
    "Example: before sending hundreds of event emails, server returns `input_required` + state note.",
    "Client asks the user, then sends a new request containing **user input + state note**.",
    "Even if round 2 lands on **Server 10**, it has full context to finish."
  ],
  m:"Close request → flag input_required + state → client replies with both.",
  f:String.raw`  Client ──► Server 1: "email all 500 registrants"
  Client ◄── Server 1: { status: "input_required", state: "..." }  (closes!)
       │
  [ User confirms ]
       │
  Client ──► Server 10: { input: "yes", state: "..." }
  Client ◄── Server 10: { status: "done" }`
},
{ s:3, q:"MCP Tasks: Handling Long-Running Work",
  lead:"For work that takes **minutes or hours** (codebase analysis, deep research, bulk processing), **MCP Tasks** returns a **task handle** immediately instead of holding a request open.",
  p:[
    "Old MCP assumed **short tool calls** (search, read, send).",
    "2026 agents run long workflows across **thousands of records** or large repos.",
    "Server creates a background task and returns a **task handle** right away.",
    "Client **polls** that handle at regular intervals until done."
  ],
  m:"Don't hold connections open for hours — return a task handle and poll.",
  f:String.raw`  Client ──► Server: "analyze full repo"
  Client ◄── Server: { task_id: "t_91" }  (returns fast!)
       │
  [ poll status(t_91) every N seconds ]
       │
  Client ◄── Server: { status: "complete", result: ... }`,
  imgs: [
  ]
},
{ s:4, q:"MCP Security & Enterprise Authorization",
  lead:"July 2026 tightened auth: **issuer-bound credentials**, **client metadata documents** (replacing dynamic registration), and stable **enterprise-managed authorization**.",
  p:[
    "Clients now verify exactly **which auth server** issued a credential.",
    "**Client metadata documents** give auth servers a predictable way to identify clients.",
    "**Enterprise-managed auth:** IT approves & monitors a curated list of MCP servers centrally.",
    "Still **not magic** — it strengthens the protocol but doesn't solve every security risk alone."
  ],
  m:"Issuer-bound creds · Metadata docs · Central IT allowlist.",
  f:String.raw`  Employees (1,000s) ──► Company Auth / Allowlist ──► Approved MCP Servers
                         (vetted once centrally)      (Gmail · Slack · GitHub)`,
  imgs: [
    { src: "./images/mcp/13-mcp-2026-four-shifts.jpg", alt: "Four major MCP 2026 shifts", cap: "Stateless · Tasks · Security & Authorization · Production ready." },
    { src: "./images/mcp/14-enterprise-managed-auth.jpg", alt: "Enterprise-managed authorization", cap: "Centrally approve and monitor MCP servers instead of per-user approvals." }
  ]
},
{ s:4, q:"Extensions, MCP Apps, Caching & Production Shift",
  lead:"MCP 2026 became **modular and production-ready**: optional features live as **Extensions**, servers can return rich UIs via **MCP Apps**, and list responses support **caching**.",
  p:[
    "**Extensions:** Tasks, MCP Apps, and enterprise auth stay modular outside the core spec.",
    "**MCP Apps:** return interactive dashboards, forms, or CRM views — not just text.",
    "**Caching:** tool lists include caching headers so clients stop re-fetching catalogs.",
    "**Big shift:** 2025 = *can it connect?*  ·  2026 = *can it run reliably at scale?*"
  ],
  m:"2025 = connectivity. 2026 = scale, security, long work, and modularity.",
  f:String.raw`  2025                              2026
  ────                              ────
  Standard way to connect           Stateless · MRTR · Tasks
  Early functionality               Enterprise auth · Extensions
                                    MCP Apps · Caching`,
  imgs: [
    { src: "./images/mcp/15-extensions-apps-ecosystem.jpg", alt: "MCP extensions and apps ecosystem", cap: "Optional capabilities like Tasks, Apps, and Enterprise Auth live as extensions." },
    { src: "./images/mcp/16-mcp-2025-vs-2026.jpg", alt: "MCP 2025 vs 2026 mindset shift", cap: "2025: standard way to connect. 2026: built for scale and production." }
  ]
}
];

const D14 = [
{ s:0, q:"What is MCP, and why did it explode in 2026?",
  lead:"**Model Context Protocol (MCP)** is an **open standard** for connecting AI applications to external tools and data. ChatGPT MCP calls grew **98x** (Jan–Aug 2026) and companies reported **500%+** usage growth as MCP shifted from early connectivity to production scale.",
  p:[
    "Introduced by Anthropic (late 2024); adopted by OpenAI & Google (mid 2025).",
    "Agents work across real systems: email, calendar, CRM, databases, GitHub.",
    "2026 updates (stateless, tasks, stronger auth, extensions) unlocked enterprise adoption."
  ],
  f:String.raw`  AI App ──► MCP (open standard) ──► Tools & Data (Gmail, GitHub, CRM, DB)`,
  imgs: [
    { src: "./images/mcp/01-mcp-2026-agenda.jpg", alt: "MCP 2026 agenda" },
    { src: "./images/mcp/02-mcp-open-standard.jpg", alt: "MCP open standard definition" }
  ]
},
{ s:0, q:"Why do we need MCP if APIs already exist?",
  lead:"APIs are built for **developers writing deterministic code**. MCP adds a **standardized middle layer** that gives AI models tool descriptions, argument schemas, discovery, structured responses, and shared auth — without every team inventing its own bridge.",
  p:[
    "APIs stay at the bottom; MCP wraps them with AI-ready context.",
    "Avoids custom per-framework tool discovery and invocation glue.",
    "Standardizes OAuth / API key / permission plumbing."
  ],
  f:String.raw`  Natural language ──► Agent ──► MCP ──► Underlying API ──► Action`,
  imgs: [
    { src: "./images/mcp/04-security-auth-bridge.jpg", alt: "MCP security and auth bridge" }
  ]
},
{ s:1, q:"Explain Host, MCP Client, and MCP Server with a concrete example.",
  lead:"The **Host** is the app you talk to (e.g., Codex). Inside it, the **MCP Client** manages protocol calls. It connects to an **MCP Server** (e.g., Gmail MCP Server), which translates MCP requests into real **Gmail API** calls. Responses return in two hops: **Server → Client → Host**.",
  p:[
    "Host manages the LLM, context window, and user permissions.",
    "MCP Client handles discovery, request sending, and response parsing.",
    "MCP Server exposes standardized tools and hides API-specific details."
  ],
  f:String.raw`  Host (Codex) [Model + MCP Client] ◄──► Gmail MCP Server ◄──► Gmail API`,
  imgs: [
    { src: "./images/mcp/05-mcp-architecture-map.jpg", alt: "MCP architecture map" },
  ]
},
{ s:1, q:"What were the 4 steps of the original MCP lifecycle?",
  lead:"**Initialization** (agree on version & capabilities), **Discovery** (list tools & schemas), **Request/Response** (run tool calls), and **Session ID** (tie follow-up calls together).",
  p:[
    "Initialization + session IDs required servers to remember ongoing client state.",
    "Discovery returned tool names, descriptions, and argument schemas.",
    "The July 2026 spec removed initialization and session IDs."
  ],
  f:String.raw`  Init ──► Discovery ──► Request/Response ──► Session ID`,
  imgs: [
    { src: "./images/mcp/07-original-mcp-lifecycle.jpg", alt: "Original MCP lifecycle" },
    { src: "./images/mcp/08-init-and-discovery.jpg", alt: "Initialization and discovery" }
  ]
},
{ s:2, q:"How do APIs, MCP, Skills, and Plugins differ?",
  lead:"They stack cleanly: **API** executes the action, **MCP** connects AI to the API, **Skill** holds reusable workflow instructions (how to do the task), and **Plugin** bundles skills + MCP servers into one installable package.",
  p:[
    "API = bottom layer (Gmail API).",
    "MCP = connection layer (Gmail MCP server).",
    "Skill = workflow layer (event-reminder email rules & tone).",
    "Plugin = distribution bundle (single install in Codex / ChatGPT)."
  ],
  f:String.raw`  Plugin = [ Skill(s) + MCP Server(s) ] ──► API`,
  imgs: [
    { src: "./images/mcp/09-mcp-api-skills-plugins.jpg", alt: "MCP vs API vs Skills vs Plugins" },
    { src: "./images/mcp/10-skill-mcp-api-stack.jpg", alt: "Skill MCP API stack" }
  ]
},
{ s:3, q:"Why did MCP go stateless in July 2026?",
  lead:"Popular MCP servers run across **many instances**. Session state broke horizontal scaling unless you added sticky routing or shared session stores. Removing initialization and session IDs made every request **self-contained**.",
  p:[
    "Request 1 hitting Server 1 and Request 2 hitting Server 7 no longer breaks.",
    "Less infrastructure complexity behind load balancers.",
    "Client includes required protocol context on every request."
  ],
  f:String.raw`  Self-contained request ──► ANY MCP server instance ✓`,
  imgs: [
  ]
},
{ s:3, q:"What are Multi-Round Trip Requests (MRTR), and why aren't they callbacks?",
  lead:"When a stateless server needs more input mid-work (e.g., confirm sending 500 emails), it **closes the first request** with `input_required` and a small **state note**. The client replies in a new request with the user's answer + that state note — no callback, and any server instance can finish.",
  p:[
    "First request completes immediately (no hanging socket).",
    "Server passes state back to itself via the client.",
    "Solves human-in-the-loop confirmation without server sessions."
  ],
  f:String.raw`  Req 1 ──► input_required + state (close) ──► User input ──► Req 2 + state ──► Done`
},
{ s:3, q:"How do MCP Tasks handle long-running agent work?",
  lead:"Instead of keeping an MCP request open for minutes or hours, the server returns a **task handle** right away. The client **polls** that handle at intervals for progress and the final result.",
  p:[
    "Built for codebase analysis, bulk processing, and deep research.",
    "Prevents timeouts and tied-up connections.",
    "Ships as part of the modular MCP extension system."
  ],
  f:String.raw`  Request ──► task_id (immediate) ──► poll status ──► final result`,
  imgs: [
  ]
},
{ s:4, q:"What changed in MCP security and enterprise authorization?",
  lead:"July 2026 introduced **issuer-bound credentials**, replaced dynamic client registration with **client metadata documents**, and stabilized **enterprise-managed authorization** so IT can centrally approve and monitor MCP servers.",
  p:[
    "Clients verify which exact authorization server issued a credential.",
    "Predictable client identity via metadata documents.",
    "Better defense-in-depth, though not a silver bullet for all risks."
  ],
  f:String.raw`  Central IT allowlist ──► Verified issuer + metadata doc ──► Approved servers`,
  imgs: [
    { src: "./images/mcp/13-mcp-2026-four-shifts.jpg", alt: "MCP 2026 four shifts" },
    { src: "./images/mcp/14-enterprise-managed-auth.jpg", alt: "Enterprise managed authorization" }
  ]
},
{ s:4, q:"What are MCP Extensions, MCP Apps, and list caching?",
  lead:"**Extensions** keep optional features (Tasks, Apps, Enterprise Auth) outside the core protocol. **MCP Apps** let servers return interactive UIs (dashboards, forms). **Caching** lets clients reuse tool lists instead of re-fetching them on every turn.",
  p:[
    "Not every client/server has to implement every extension.",
    "MCP Apps go beyond plain text/JSON responses.",
    "Overall shift: 2025 connectivity → 2026 production reliability."
  ],
  f:String.raw`  Core MCP + [ Extensions: Tasks · Apps · Enterprise Auth ] + Caching`,
  imgs: [
    { src: "./images/mcp/15-extensions-apps-ecosystem.jpg", alt: "MCP extensions and apps" },
    { src: "./images/mcp/16-mcp-2025-vs-2026.jpg", alt: "MCP 2025 vs 2026" }
  ]
}
];
