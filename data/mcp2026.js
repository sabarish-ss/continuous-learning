/* ═════════════════════ DECK 14: MCP 2026 ═════════════════════ */
const S14 = [
  "1 · Foundations (What & Why)",
  "2 · Architecture & Old Lifecycle",
  "3 · API vs MCP vs Skill vs Plugin",
  "4 · What Changed in 2026 (Stateless, MRTR, Tasks)",
  "5 · Security, Apps & Production"
];

const G14 = [
{ s:0, q:"What is MCP in plain English?",
  lead:"Think of **MCP (Model Context Protocol)** like a **USB-C port for AI**. Before USB-C, every phone needed a different charger. Before MCP, every AI app needed custom glue code to talk to Gmail, GitHub, Slack, or your database. Full single-scroll guide: https://sabarish-ss.github.io/continuous-learning/deep-dives/mcp-2026-guide.html",
  p:[
    "**One standard plug:** An AI app speaks MCP once, and it can talk to *any* MCP server.",
    "**Who built it:** Anthropic launched it in late 2024. OpenAI and Google joined in mid 2025.",
    "**Why 2026 exploded:** ChatGPT MCP calls jumped **98x** (Jan–Aug 2026), and companies saw **500%+** usage growth.",
    "**Simple rule:** If you just want to *chat*, you don't need MCP. If you want AI to *do real work* in your apps, you need MCP."
  ],
  m:"MCP = one universal plug so AI apps can safely use external tools and data.",
  f:String.raw`  BEFORE MCP (messy custom glue)       WITH MCP (one standard plug)
  ──────────────────────────────       ────────────────────────────
  App A ── custom code ──► Gmail       App A ─┐
  App B ── custom code ──► Gmail              ├──► MCP ──► Gmail
  App C ── custom code ──► GitHub      App B ─┤        ──► GitHub
  (every team rebuilds the bridge)     App C ─┘        ──► Slack`,
  imgs: [
    { src: "./images/mcp/01-mcp-2026-agenda.jpg", alt: "MCP 2026 video agenda", cap: "The 4 parts: what MCP is, how it works under the hood, vs APIs/Skills/Plugins, and 2026 updates." },
    { src: "./images/mcp/02-mcp-open-standard.jpg", alt: "Model Context Protocol open standard", cap: "MCP is an open standard — anyone can build a client or server." }
  ]
},
{ s:0, q:"Why do we need MCP if APIs already exist?",
  lead:"**APIs** were built for **human coders** who read docs and write exact `if/else` code. **AI models** don't read docs the same way — they need a clear menu of *what actions exist*, *what inputs to fill in*, and *how to authenticate*.",
  p:[
    "**API = kitchen:** Gmail already has an API that actually sends the email.",
    "**MCP = printed menu:** Tells the AI *'Here is `send_email`. It needs `to`, `subject`, and `body`.'*",
    "**No more reinventing auth:** MCP also gives a standard way to pass OAuth tokens and permissions.",
    "**Important:** MCP **does NOT replace APIs**. It sits right on top of them."
  ],
  m:"API = does the actual work. MCP = explains the work to the AI in a standard way.",
  f:String.raw`  You: "Email everyone coming tomorrow"
            │
            ▼
       [ AI Agent ]
            │  reads standard menu (tool names + input fields)
            ▼
       [ MCP Layer ]  ◄── handles auth, discovery & schemas
            │  translates into real HTTP call
            ▼
       [ Gmail API ]  ◄── actually sends the email`,
  imgs: [
    { src: "./images/mcp/04-security-auth-bridge.jpg", alt: "Security and authorization bridge in MCP", cap: "MCP standardizes how credentials and permissions connect to the agent." }
  ]
},
{ s:1, q:"Host, MCP Client, and MCP Server (3 moving parts)",
  lead:"Don't overthink these 3 words. Imagine **you at a restaurant**: the **Host** is the app you sit in, the **MCP Client** is the waiter inside the app carrying your order, and the **MCP Server** is the kitchen counter talking to Gmail.",
  p:[
    "**Host (the app):** ChatGPT, Claude Code, Codex, Cursor. It owns the LLM, chat history, and permissions.",
    "**MCP Client (the connector):** A tiny module *inside* the host. It sends MCP requests and reads replies.",
    "**MCP Server (the translator):** Wraps an external tool (like Gmail or GitHub) and exposes its tools using MCP rules.",
    "**Two-hop reply:** Gmail API → MCP Server → MCP Client → Host shows you the answer."
  ],
  m:"Host (app) holds Client (waiter) → talks to Server (API translator).",
  f:String.raw`  ┌────────────── HOST (e.g. Codex / Cursor) ──────────────┐
  │   [ AI Model ]  ◄──────►  [ MCP Client ]               │
  │   (decides what to do)    (sends & receives MCP)       │
  └────────────────────────────────┬───────────────────────┘
                                   │  standard MCP call
                                   ▼
                        [ Gmail MCP Server ]
                        (translates MCP → API)
                                   │  normal HTTPS API call
                                   ▼
                            [ Gmail API ]`,
  imgs: [
    { src: "./images/mcp/05-mcp-architecture-map.jpg", alt: "MCP architecture overview map", cap: "Overview of Architecture, Email example, and Lifecycle." }
  ]
},
{ s:1, q:"The OLD MCP Lifecycle (2025) — and why it hurt at scale",
  lead:"In 2025, every time a client talked to a server, it had to do a **4-step dance** and keep a **Session ID** alive in server memory — like forcing a customer to always talk to the *exact same* cashier.",
  p:[
    "**1. Initialize:** Client and server shake hands and agree on the MCP version.",
    "**2. Discover:** Client asks *'What tools do you have?'* Server sends back the list.",
    "**3. Call:** Model picks a tool, client sends the request, server runs it.",
    "**4. Session ID (`Mcp-Session-Id`):** Server remembered your chat in its own RAM.",
    "**The bug at scale:** If request #1 hit **Server 1** and request #2 hit **Server 7**, Server 7 had *no idea who you were*!"
  ],
  m:"2025 = handshake + Session ID (hard to scale). 2026 removed both!",
  f:String.raw`  1. Initialize   ("Hi, I speak MCP v1")
         │
         ▼
  2. Discover     ("What tools do you have?")
         │
         ▼
  3. Tool Call    ("Run send_email(...)")
         │
         ▼
  4. Session ID   (Server 1 saves your state in RAM)
                  ──► Req 2 hits Server 7 ──► LOST STATE ✗`,
  imgs: [
    { src: "./images/mcp/07-original-mcp-lifecycle.jpg", alt: "Original 4-step MCP lifecycle", cap: "The original 2025 lifecycle: Init, Discovery, Request/Response, Session." },
    { src: "./images/mcp/08-init-and-discovery.jpg", alt: "Initialization and discovery handshake", cap: "Old handshake before tool calls could even start." }
  ]
},
{ s:2, q:"API vs MCP vs Skill vs Plugin (4 layers, NOT rivals)",
  lead:"People mix these 4 words up constantly. They are **not competing tools** — they **stack on top of each other** like a burger: **API** is the patty, **MCP** is the connector, **Skill** is the recipe, and **Plugin** is the meal box.",
  p:[
    "**API:** How software actually hits Gmail or Stripe.",
    "**MCP:** Standard plug letting AI *find and call* that API.",
    "**Skill:** Instructions teaching the AI *how* to do the job well (tone, steps, examples, rules).",
    "**Plugin:** A single installable bundle that packs **Skills + MCP servers** together so you don't wire them manually."
  ],
  m:"API executes · MCP connects · Skill teaches · Plugin bundles.",
  f:String.raw`  ┌─────────────────── PLUGIN (one-click box) ───────────────────┐
  │                                                              │
  │   [ SKILL ]  "How to write our event reminder email"         │
  │        │     (tone, required fields, checklist, scripts)     │
  │        ▼                                                     │
  │   [ MCP ]    "Standard plug to send & read Gmail"            │
  └────────┬─────────────────────────────────────────────────────┘
           ▼
      [ API ]    "Gmail's actual HTTP endpoint"`,
  imgs: [
    { src: "./images/mcp/09-mcp-api-skills-plugins.jpg", alt: "MCP vs API vs Skills vs Plugins diagram", cap: "Four complementary concepts — not four competitors." },
    { src: "./images/mcp/10-skill-mcp-api-stack.jpg", alt: "Skill on top of MCP on top of API", cap: "Skill (how) → MCP (connect) → API (execute)." }
  ]
},
{ s:3, q:"2026 Change #1: MCP Went Stateless (no more Session ID!)",
  lead:"The **July 28, 2026 spec** deleted the `initialize` handshake and `Mcp-Session-Id`. Now every request is **self-contained** — like a postcard that already has your name, version, and return address on it.",
  p:[
    "**Self-describing requests:** Every call carries protocol version & capabilities inside `_meta`.",
    "**Clean HTTP headers:** `Mcp-Method` and `Mcp-Name` sit in headers so load balancers can route/limit calls *without* cracking open the JSON body.",
    "**Explicit discovery:** Clients call `server/discover` when they need to check what tools exist.",
    "**Big win:** Any request can hit **any** server copy — zero sticky routing, zero lost state."
  ],
  m:"No handshake · No Session ID · Any server can handle any request.",
  f:String.raw`  2025 (stateful)                       2026-07-28 (stateless)
  ───────────────                       ──────────────────────
  Req 1 ──► Server 1 (stores state)     Req 1 ──► Server 1 (self-contained ✓)
  Req 2 ──► Server 7 (FAIL ✗)           Req 2 ──► Server 7 (WORKS ✓)
                                        Req 3 ──► Server 9 (WORKS ✓)`
},
{ s:3, q:"2026 Change #2: Multi-Round Trip Requests (MRTR)",
  lead:"Wait — if the server has **no memory**, how can it pause and ask *'Are you sure you want to email 500 people?'* **MRTR** solves this by closing request #1 with a **sticky note** (`input_required` + signed state handle).",
  p:[
    "**NOT a callback:** The server does *not* call you back later. Request #1 cleanly closes.",
    "**The sticky note:** Server returns `input_required` + a small signed continuation handle (like an HMAC token) reminding itself where it paused.",
    "**Resume anywhere:** You say *'Yes, send it'*. Your client sends request #2 with `'Yes'` + the sticky note.",
    "**Even Server 10 can finish it:** Because the state rides inside the sticky note, any server copy picks up right where Server 1 stopped."
  ],
  m:"Close Req 1 → return input_required + sticky note → Req 2 sends answer + note.",
  f:String.raw`  Client ──► Server 1: "Email all 500 registrants"
  Client ◄── Server 1: { status: "input_required", handle: "sig_abc" }
                       (connection CLOSES — no waiting!)
         │
         ▼
    [ User clicks YES ]
         │
         ▼
  Client ──► Server 10: { input: "YES", handle: "sig_abc" }
  Client ◄── Server 10: { status: "done", sent: 500 }  ✓`
},
{ s:3, q:"2026 Change #3: MCP Tasks (for long-running work)",
  lead:"Old MCP assumed every tool call finishes in **2 seconds**. 2026 agents scan giant codebases or run deep research for **minutes or hours**. **MCP Tasks** gives you a **ticket number** immediately so you don't sit on hold.",
  p:[
    "**Moved into an official extension:** `io.modelcontextprotocol/tasks` (keeps core MCP tiny).",
    "**Instant reply:** Server returns a `task_id` handle right away — connection closes cleanly.",
    "**Simple polling controls:** Check progress (`tasks/get`), update (`tasks/update`), or stop it (`tasks/cancel`).",
    "**Think of pizza delivery:** You get an order ID and refresh the tracker — you don't stay on the phone for 45 minutes."
  ],
  m:"Long job? Return a ticket ID right away, then poll tasks/get until done.",
  f:String.raw`  Client ──► Server: "Analyze 10,000 support tickets"
  Client ◄── Server: { task_id: "t_42", status: "working" }  (fast!)
         │
         ├──► poll: tasks/get("t_42") ──► 40% done
         ├──► poll: tasks/get("t_42") ──► 85% done
         └──► poll: tasks/get("t_42") ──► COMPLETE + result ✓
         (or tasks/cancel("t_42") to stop early)`
},
{ s:4, q:"2026 Change #4: Security & Enterprise-Managed Auth",
  lead:"When AI connects to company email, code, and CRM, letting every employee click *'Allow'* on random servers is scary. **2026 locked auth down** with central IT control and stronger OAuth 2.1 checks.",
  p:[
    "**Enterprise-Managed Auth (EMA):** IT approves a central allowlist of MCP servers via the company IdP — employees don't vet servers one by one.",
    "**Client ID Metadata Documents (CIMD):** Replaces messy dynamic client registration with a static, verifiable identity document.",
    "**Issuer (`iss`) check:** Stops mix-up attacks by proving *which* auth server issued the token.",
    "**Resource Indicators (RFC 8707):** A token made for Slack MCP **cannot** be replayed against Gmail MCP."
  ],
  m:"Central IT allowlist · Verifiable client docs · Tokens locked to one server.",
  f:String.raw`  1,000 Employees ──► Company IdP / Allowlist (EMA)
                             │  checks: issuer (iss) + CIMD + token scope
                             ├──► Approved: Gmail MCP   ✓
                             ├──► Approved: GitHub MCP  ✓
                             └──► Blocked:  Random MCP  ✗`,
  imgs: [
    { src: "./images/mcp/13-mcp-2026-four-shifts.jpg", alt: "Four major MCP 2026 shifts", cap: "The 4 big shifts: Stateless, Tasks, Security & Auth, and Production-ready extensions." },
    { src: "./images/mcp/14-enterprise-managed-auth.jpg", alt: "Enterprise-managed authorization", cap: "IT vets and monitors approved MCP servers once for the whole company." }
  ]
},
{ s:4, q:"Extensions, MCP Apps & Caching (Production Ready)",
  lead:"**2025** was about *getting MCP to work*. **2026** is about *running MCP safely at scale* — keeping the core tiny with **Extensions**, returning real UIs with **MCP Apps**, and saving bandwidth with **Caching**.",
  p:[
    "**Extensions:** Optional features (Tasks, Apps, Enterprise Auth) live outside the core spec so small servers stay simple.",
    "**MCP Apps:** A server can send back an **interactive dashboard, form, or CRM card** — not just walls of text.",
    "**List caching:** Tool catalogs carry cache hints so clients stop re-fetching the exact same tool list every turn.",
    "**1-sentence summary:** 2025 = *connect to tools*. 2026 = *scale, secure, and operate in production*."
  ],
  m:"Small core + optional extensions + rich UIs + caching = production MCP.",
  f:String.raw`  CORE MCP (small, stateless, fast)
    ├── Extension: Tasks             (long background jobs)
    ├── Extension: Enterprise Auth   (central IT allowlist)
    ├── Extension: MCP Apps          (interactive dashboards/forms)
    └── Caching                      (don't re-fetch tool lists)`,
  imgs: [
    { src: "./images/mcp/15-extensions-apps-ecosystem.jpg", alt: "MCP extensions and apps ecosystem", cap: "Tasks, Apps, and Enterprise Auth live as modular extensions." },
    { src: "./images/mcp/16-mcp-2025-vs-2026.jpg", alt: "MCP 2025 vs 2026 mindset shift", cap: "2025: standard way to connect. 2026: built for production scale." }
  ]
}
];

const D14 = [
{ s:0, q:"Explain MCP in 2 sentences (no jargon).",
  lead:"**MCP (Model Context Protocol)** is like a **USB-C port for AI** — one open standard that lets any AI app plug into external tools and data (Gmail, GitHub, CRM, DBs) without custom glue code for every single app.",
  p:[
    "Started by Anthropic (late 2024); adopted by OpenAI & Google (mid 2025).",
    "2026 explosion: **98x** ChatGPT MCP calls and **500%+** company server usage growth."
  ],
  f:String.raw`  Any AI App ──► [ MCP (USB-C plug) ] ──► Gmail / GitHub / Slack / DB`,
  imgs: [
    { src: "./images/mcp/01-mcp-2026-agenda.jpg", alt: "MCP 2026 agenda" },
    { src: "./images/mcp/02-mcp-open-standard.jpg", alt: "MCP open standard definition" }
  ]
},
{ s:0, q:"Why do we need MCP if APIs already exist?",
  lead:"APIs are built for **human developers** reading docs and hardcoding calls. MCP adds a **standard menu on top of APIs** so an AI model can discover tools, see exact input fields, invoke them, and handle auth consistently — **without replacing the API**.",
  p:[
    "API = the kitchen doing the work.",
    "MCP = the standard menu + auth bridge for AI."
  ],
  f:String.raw`  AI Agent ──► MCP (menu + schemas + auth) ──► API (executes work)`,
  imgs: [
    { src: "./images/mcp/04-security-auth-bridge.jpg", alt: "MCP security and auth bridge" }
  ]
},
{ s:1, q:"What are Host, MCP Client, and MCP Server?",
  lead:"**Host** = the app you use (Codex, Cursor, Claude Code). **MCP Client** = the connector inside the host that sends/receives MCP calls. **MCP Server** = the adapter wrapping Gmail/GitHub that translates MCP calls into real API calls. Replies travel back in 2 hops: **Server → Client → Host**.",
  p:[
    "Host manages the LLM, context, and user permissions.",
    "Client speaks MCP on the wire.",
    "Server hides API-specific details."
  ],
  f:String.raw`  [ Host: Model + MCP Client ] ◄──MCP──► [ MCP Server ] ◄──HTTP──► [ API ]`,
  imgs: [
    { src: "./images/mcp/05-mcp-architecture-map.jpg", alt: "MCP architecture map" }
  ]
},
{ s:1, q:"What was the old 2025 MCP lifecycle, and why did it break at scale?",
  lead:"4 steps: **Initialize → Discover → Request/Response → Session ID**. Keeping a Session ID in server RAM meant that if request #1 hit **Server 1** and request #2 hit **Server 7**, state was lost unless you built sticky routing or shared Redis.",
  p:[
    "July 2026 spec removed both the `initialize` handshake and `Mcp-Session-Id`.",
    "Discovery is now an explicit `server/discover` call."
  ],
  f:String.raw`  Init ──► Discover ──► Call ──► Session ID (RAM) ──► Server 7 MISS ✗`,
  imgs: [
    { src: "./images/mcp/07-original-mcp-lifecycle.jpg", alt: "Original MCP lifecycle" },
    { src: "./images/mcp/08-init-and-discovery.jpg", alt: "Initialization and discovery" }
  ]
},
{ s:2, q:"API vs MCP vs Skill vs Plugin — how do they differ?",
  lead:"They are **4 stacked layers**: **API** executes the action, **MCP** connects AI to the API, **Skill** teaches the AI *how* to do the job (rules/tone/steps), and **Plugin** is the installable box bundling Skills + MCP servers together.",
  p:[
    "Example (event email): Gmail **API** sends → Gmail **MCP** exposes `send_email` → Reminder **Skill** writes the email → Gmail **Plugin** installs it all in one click."
  ],
  f:String.raw`  Plugin = [ Skill (how) + MCP (connect) ] ──► API (execute)`,
  imgs: [
    { src: "./images/mcp/09-mcp-api-skills-plugins.jpg", alt: "MCP vs API vs Skills vs Plugins" },
    { src: "./images/mcp/10-skill-mcp-api-stack.jpg", alt: "Skill MCP API stack" }
  ]
},
{ s:3, q:"How does stateless MCP (July 2026) actually work?",
  lead:"Every request is **self-contained**: version and capabilities ride in `_meta`, and routing info sits in HTTP headers (`Mcp-Method`, `Mcp-Name`). Any server copy behind a load balancer can handle any request.",
  p:[
    "Zero `initialize` handshake.",
    "Zero `Mcp-Session-Id`.",
    "Gateways can route and meter traffic without parsing JSON bodies."
  ],
  f:String.raw`  Req (_meta + headers) ──► ANY server behind load balancer ✓`
},
{ s:3, q:"What is a Multi-Round Trip Request (MRTR)?",
  lead:"When a stateless server needs human input mid-task (e.g., confirm sending 500 emails), it **closes request #1** and returns `input_required` + a signed **continuation handle**. Request #2 sends the user's answer + that handle — so **any** server instance can finish. It is **not** a callback.",
  p:[
    "No hanging open HTTP connection.",
    "Server passes a signed sticky note back to itself via the client."
  ],
  f:String.raw`  Req 1 ──► input_required + handle (close) ──► User YES ──► Req 2 + handle ──► Done ✓`
},
{ s:3, q:"How do MCP Tasks handle jobs that take minutes or hours?",
  lead:"Instead of keeping a request open until it times out, the server returns a **`task_id` handle immediately**. The client polls **`tasks/get`** (or calls `tasks/update` / `tasks/cancel`) until the work finishes. Tasks live in the official `io.modelcontextprotocol/tasks` extension.",
  p:[
    "Built for large repo analysis, batch jobs, and deep research.",
    "Prevents timeouts and frees server connections."
  ],
  f:String.raw`  Start job ──► task_id (instant) ──► poll tasks/get ──► Result ✓`
},
{ s:4, q:"What tightened in MCP security in 2026?",
  lead:"1) **Enterprise-Managed Auth (EMA)** lets IT centrally approve MCP servers via the company IdP. 2) **Client ID Metadata Documents (CIMD)** replace dynamic client registration. 3) Strict **`iss` validation** + **RFC 8707 Resource Indicators** stop mix-up and token-replay attacks.",
  p:[
    "Employees stop clicking 'Allow' on random unvetted servers.",
    "A token issued for one MCP server can't be replayed on another."
  ],
  f:String.raw`  Company IdP (EMA) + CIMD + iss check + RFC 8707 ──► Approved MCP only ✓`,
  imgs: [
    { src: "./images/mcp/13-mcp-2026-four-shifts.jpg", alt: "MCP 2026 four shifts" },
    { src: "./images/mcp/14-enterprise-managed-auth.jpg", alt: "Enterprise managed authorization" }
  ]
},
{ s:4, q:"What are Extensions, MCP Apps, and list caching?",
  lead:"**Extensions** keep optional features (Tasks, Apps, EMA) out of the core protocol. **MCP Apps** let servers return interactive UIs (dashboards, forms) instead of plain text. **Caching** stops clients from re-fetching the same tool list on every turn.",
  p:[
    "2025 mindset = *just connect to tools*.",
    "2026 mindset = *run reliably, securely, and at scale in production*."
  ],
  f:String.raw`  Core MCP + [ Tasks · EMA · MCP Apps ] + Tool-list caching = Production Ready`,
  imgs: [
    { src: "./images/mcp/15-extensions-apps-ecosystem.jpg", alt: "MCP extensions and apps" },
    { src: "./images/mcp/16-mcp-2025-vs-2026.jpg", alt: "MCP 2025 vs 2026" }
  ]
}
];
