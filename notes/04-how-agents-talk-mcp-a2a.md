# Section 5 · How Agents Talk (MCP and A2A): Study Sheet

> Source: *Agentic AI on AWS, Section 5* (`agents-talk.html`). Every example below comes from that page.
>
> **One line:** **MCP is LLM ◄─► tool. A2A is agent ◄─► agent.** Use both: A2A between agents, MCP inside each agent.

```text
   AGENT ONE ◄─────────── A2A (agent to agent) ───────────► AGENT TWO
    │      │                                                 │      │
   MCP    MCP                                               MCP    MCP
    ▼      ▼                                                 ▼      ▼
 weather  database                                       flights  booking
 server                                                  server   API
```

---

## The whole topic in one flowchart

> Read top to bottom. This is **one trip request** crossing both protocols. Every box points to a section below.

```text
┌─ 1 A USER ASKS THE FRONT AGENT ────────────────────────────────────
│  "What's the weather in London, and flights from New York to London?"
└──────┬─────────────────────────────────────────────────────────────
       ▼
◊ Is the other side a TOOL / DATA source, or another AGENT?
│
├── TOOL or DATA ─► MCP (agent-to-tool) ────────────────────────────
│      ├─ host (your app) creates ONE MCP client per server
│      ├─ transport: stdio (local subprocess) or Streamable HTTP (remote)
│      ├─ lifecycle: initialize → result → notifications/initialized
│      │            → tools/list, tools/call … → close
│      ├─ server offers: TOOLS (do) · RESOURCES (read) · PROMPTS (ask)
│      ├─ client offers: SAMPLING (lend model) · ROOTS (folder fence)
│      │                 · ELICITATION (ask the user)
│      └─ result comes back as structured content ─► the LLM continues
│
└── ANOTHER AGENT ─► A2A (agent-to-agent) ──────────────────────────
       ├─ DISCOVER: GET /.well-known/agent-card.json (name, skills, capabilities)
       ├─ BINDING: JSON-RPC (lab) · gRPC · HTTP+JSON (both sides must share one)
       ├─ SEND: a MESSAGE made of parts (text, JSON, files)
       ├─ the remote agent works opaquely: its own LLM, its own (MCP) tools
       ├─ STYLE: sync · async polling (GetTask) · streaming (SSE) · push (webhook)
       ├─ TASK status: submitted → working → (input-required) → completed /
       │               failed / canceled / rejected
       └─ ARTIFACTS carry the answer back (made of parts)
       ▼
┌─ 2 THE FRONT AGENT COMBINES EVERYTHING ────────────────────────────
│  "Trip Summary: London 15°C cloudy · flights TA501 $450, AE303 $380"
└────────────────────────────────────────────────────────────────────
```

**How to read it:**

| Box / branch | What's happening | Why it matters | Section |
|---|---|---|---|
| The decision | Tool or agent? | Tools execute actions; agents solve problems | §5.0, §5.8 |
| MCP branch | Standard plug to tools and data | N × M integrations become N + M | §5.1–5.7 |
| Host / client / server | App, connector, provider | One client per server, 1:1 | §5.2 |
| Transport + lifecycle | How messages travel, and the handshake | Nothing happens before initialize | §5.2 |
| Server / client features | Tools, resources, prompts / sampling, roots, elicitation | Each side offers capabilities | §5.3, §5.4 |
| A2A branch | Discover, send, track, receive | Opaque agents collaborate | §5.8–5.11 |
| 2 | One combined answer | A2A outside, MCP inside | §5.11 |

---

## 5.0 · Why agents need protocols

Without a standard, every new tool, service or partner agent means more custom integration code, more maintenance and more complexity.

| | MCP | A2A |
|---|---|---|
| Purpose | Connect an LLM app to tools and data | Connect agents to other agents |
| Transport | stdio, Streamable HTTP | HTTP (JSON-RPC, SSE) |
| Discovery | `list_tools()`, `list_resources()`, `list_prompts()` | Agent card at `/.well-known/agent-card.json` |
| Who has the LLM | The client side | **Both sides**, each agent has its own |
| Messages | Structured calls (tool name + arguments) | Natural-language messages and tasks |

*Analogy:* MCP is a **universal charging port**. A2A is like **two companies emailing each other**: each keeps its staff and processes private, but they agree on what a request, a reply and a follow-up look like.

| Lab folder | Shows | AWS / LLM? |
|---|---|---|
| `mcp-basics/` | A FastMCP server with **every** primitive + a raw client | **No AWS, no LLM** |
| `mcp-with-strands-agent/` | Strands agents getting tools from your server and the AWS Documentation MCP server | Bedrock |
| `a2a-travel-agents/` | Weather + flights A2A servers and an orchestrator | Bedrock, **3 terminals** |

⚠️ **Versions:** `mcp[cli]>=1.23.0,<2.0.0` (version 2 renamed FastMCP and changed the client APIs) · `a2a-sdk>=0.3.0,<0.4.0` · Strands with the `[a2a]` extra.

---

## 5.1 · MCP: why tools need a standard ★

```text
 TRADITIONAL: N × M (every model wired to every tool)
   Model 1 ──► DynamoDB · AWS Glue · GitHub
   Model 2 ──► DynamoDB · AWS Glue · GitHub
   Model 3 ──► DynamoDB · AWS Glue · GitHub
   3 × 3 = 9 connections; a 4th model adds 3 more

 WITH MCP: N + M (each side connects ONCE)
   Model 1 ──┐           ┌──► DynamoDB
   Model 2 ──┼──► MCP ───┼──► AWS Glue
   Model 3 ──┘           └──► GitHub
   3 + 3 = 6 connections; a 4th model adds 1
```

**The siloed problem:** each AI app builds its **own** implementation, prompt logic, tool calls and data access. A fix in app 1 doesn't help apps 2 and 3, bugs get fixed three times, and the same task can behave differently in each app.

| MCP benefit | Meaning |
|---|---|
| Dynamic tool discovery | The agent automatically sees every tool on the servers it's connected to |
| No integration code | New tool sources without custom adapters |
| Automatic updates | Server adds or changes tools, and the agent sees it |
| Unified interface | AWS, GitHub and internal tools all work the same way |
| Flexible deployment | Servers run locally or remotely in the cloud |

---

## 5.2 · How MCP works ★

```text
 HOST ─────────► MCP CLIENT ─────────► MCP SERVER ─────────► DATA SOURCES
 the AI app      built into the       exposes a catalogue    databases, APIs,
 or agent        agent; one per       of tools, resources,   files, enterprise
 (the UI)        server (1:1)         prompts                systems
      ◄──────────────── results flow back ◄────────────────────────┘
 The host never talks to a database directly.
```

**Host vs client:**
```text
 MCP HOST (code editor, AI assistant, browser extension)
 │  owns: the UI, session memory, prompt orchestration
 │
 ├── MCP client 1 ◄─ transport ─► MCP server 1 ──web API──► local file system
 ├── MCP client 2 ◄─ transport ─► MCP server 2 ──web API──► database
 └── MCP client 3 ◄─ transport ─► MCP server 3 ──web API──► email
 a client never runs on its own; each keeps a ONE-TO-ONE link with one server
```
Remember it as: **host = application layer** (UI, workflows, users) · **client = integration layer** inside the host that speaks MCP.

### Transports
Messages are **JSON-RPC 2.0**, **UTF-8** encoded. The client and server decide *what* is said; the transport decides *how* it travels.

| Transport | Best for | Example |
|---|---|---|
| **stdio** | Client and server on the **same machine**: the client starts the server as a **subprocess** and they talk through pipes | This section's labs, an agent on your laptop |
| **Streamable HTTP** | Remote / web servers; can **stream** results with SSE (replaced the old stand-alone SSE transport) | A live assistant receiving updates |
| **Custom** | When neither fits | An enterprise team using **gRPC** |

### Lifecycle: handshake, conversation, goodbye
```text
 CLIENT                                          SERVER
   │── initialize (protocol version + capabilities) ►│   1 INITIALISATION
   │◄── result (its version + capabilities) ────────│     nothing else may happen
   │── notifications/initialized (no id, no reply) ►│     until this is agreed
   │                                                │
   │── tools/list ─────────────────────────────────►│   2 OPERATION
   │◄── tool definitions + input schemas ───────────│
   │── tools/call {name, arguments} ───────────────►│
   │◄── result ─────────────────────────────────────│
   │◄── roots/list (the server asks the client!) ───│
   │── the client's roots ─────────────────────────►│
   │                                                │
   │── close the connection ───────────────────────►│   3 SHUTDOWN (graceful)
```
**Authorisation:** HTTP-based transports use an **OAuth 2.1** framework. **stdio servers should not**: they take credentials from the **environment** (variables set when the client starts them). Custom auth is allowed by agreement.

---

## 5.3 · MCP server features: do, read, ask ★

| Feature | What it is | Examples | Protocol methods |
|---|---|---|---|
| **Tools** (do) | Functions the agent executes to act on outside systems; a **human in the loop** should be able to see and approve calls | Retrieve/search, send a message, update records | `tools/list`, `tools/call` |
| **Resources** (read) | **Read-only**, persistent data with a unique **URI** and a **MIME type**; no side effects | Files, DB records, API responses | `resources/list`, `resources/templates/list`, `resources/read` |
| **Prompt templates** (ask) | Predefined instructions with variables; versioned centrally; **chosen explicitly** by the user or client, never run on their own | Document Q&A, transcript summary, output as JSON | `prompts/list`, `prompts/get` |

**Resource templates** use URI templates: `travel://activities/{city}/{category}` → `travel://activities/barcelona/museums`. In the lab: `greeting://{name}`.

**Flowchart: tool, resource or prompt?** (the page's student-assistant scenarios)
```text
◊ Must something HAPPEN? (send, update, schedule)
│   └─ yes ─► TOOL           "send Dr. Rao a message about office hours" → sendMessage
▼ no
◊ Does it just need fairly static information to READ?
│   └─ yes ─► RESOURCE       "Who teaches Machine Learning?" → courseDirectory → Dr. Rao
▼ no
◊ Is it a recurring task that needs the same well-written instructions?
    └─ yes ─► PROMPT TEMPLATE "study plan for my ML exam on May 10"
                              → generateStudyPlan(course, examDate)
 Scenario 2 combines them: read the RESOURCE (who?), then call the TOOL (send).
```
```text
 Scenario 1: read, don't act
   student ─► client queries the courseDirectory resource
           ─► "Machine Learning, Dr. Rao, Mon & Wed"
 Scenario 2: look up, then act
   student ─► 1 query courseDirectory → Dr. Rao
           ─► 2 invoke sendMessage → "what are your office hours?"
 Prompt template: fill in the blanks
   client asks for generateStudyPlan and fills in
     course = "Machine Learning", examDate = "2026-05-10"
   ─► completed prompt to the model ─► days 1-3 review fundamentals, days 4-5 practise, …
```

---

## 5.4 · MCP client features ★

The client lives inside a host that has **the AI model, the user's permissions and the UI**, so it can offer servers three things:

| Feature | What it does | Page's example |
|---|---|---|
| **Sampling** | The server **borrows the client's model** (direction reversed: the server asks the client to run an AI task). The user approves the task and reviews the output | A travel server has a long list of Rome activities but no AI. It asks for the top 5 for "history, art and food": Colosseum & Roman Forum, Vatican Museums, a Trastevere food tour, Borghese Gallery, Campo de' Fiori |
| **Roots** | The client tells the server **which folders it may work in**. The server can ask for them and gets notified when they change | An event planner's root `file:///Users/planner/conference-2025` ("2025 Conference Workspace"). Inside it, saving the attendee list is allowed; personal documents and other projects are blocked |
| **Elicitation** | The server **asks the user** for missing info instead of guessing. The user can review, edit, reject or cancel | **Form mode:** a travel server collects passport number and date of birth via the client. **URL mode:** payroll sends the user to a secure HR portal, so bank details never pass through the client; the server gets only a completion signal |

```text
 SAMPLING:    server ──"rank these for me"──► client ──approve?──► user
              server ◄──approved top 5─────── client ◄──review───── user
 ROOTS:       client ──"you may work in conference-2025/"──► server
              inside the root: allowed · outside: no access
 ELICITATION: server ──"I need passport no. + DOB"──► client ──► user (form)
              server ──"send them to the HR portal"──► user (URL; data bypasses the client)
```

| MCP component | Handles |
|---|---|
| Base protocol | JSON-RPC message types |
| Transport | stdio and Streamable HTTP |
| Lifecycle management | Initialisation, capability negotiation, session control |
| Authorisation | Auth for HTTP-based transports |
| Server features | Resources, prompts, tools |
| Client features | Sampling, roots, elicitation |

---

## 5.5 · Using and building MCP servers

- **Pre-built servers:** from Anthropic, the community and **AWS Labs** (official MCP servers for AWS). Plug GitHub or Slack servers into hosts like Claude Code, VS Code or Kiro. Example: the **AWS Documentation MCP server**, launched locally with `uvx` over stdio (lab 5.7).
- **Your own server:** official SDKs for Python, TypeScript, Java, C# and Go. The course uses Python.

| | FastMCP | FastAPI |
|---|---|---|
| What | Built specifically for MCP: MCP-native tools, resources, prompts | General-purpose web framework |
| Choose when | You want an MCP server fast, little boilerplate | MCP is one part of a bigger service (REST, custom auth, health checks, dashboards) |
| Trade-off | Focused on MCP | More flexible, but you write more MCP plumbing |

*Analogy:* FastMCP is a food-truck kit; FastAPI is a full restaurant kitchen.

**Frameworks as MCP clients:** **Strands** has MCP support built on the official MCP Python SDK. **LangChain** uses `langchain-mcp-adapters` to turn MCP tools into LangChain tools.

---

## 5.6 · Lab: an MCP server and client (no LLM, no AWS)

| Primitive | Name | What |
|---|---|---|
| Tool | `get_weather(city)` | A function the LLM can call (fake data: London, Paris, Tokyo, New York, Bangalore) |
| Tool | `list_client_roots()` | Asks the **client** for its roots, so the protocol runs backwards |
| Resource (template) | `greeting://{name}` | Data to read, like a GET endpoint |
| Resource (JSON) | `courses://directory` | Fixed URI, `mime_type="application/json"` |
| Prompt | `weather_report(city)` | A reusable template |
| Prompt | `generate_study_plan(course, exam_date)` | Two arguments, with a title |
| Client | roots callback | Shares its own folder as "Course workspace" |

**server.py essentials:**
```python
from mcp.server.fastmcp import Context, FastMCP
mcp = FastMCP("WeatherServer", log_level="WARNING")   # name used in the handshake

@mcp.tool()                                           # appears in tools/list, runs via tools/call
def get_weather(city: str) -> str:
    """Get the current weather for a given city."""   # docstring = description

@mcp.tool()
async def list_client_roots(ctx: Context) -> str:     # Context is injected, hidden from the schema
    result = await ctx.session.list_roots()           # server → client request: roots/list

@mcp.resource("greeting://{name}")                    # template: greeting://Developer → name="Developer"
def get_greeting(name: str) -> str: ...

@mcp.resource("courses://directory", name="courseDirectory", mime_type="application/json")
def course_directory() -> str: return json.dumps(COURSES, indent=2)

@mcp.prompt()
def weather_report(city: str) -> str: ...

if __name__ == "__main__":
    mcp.run(transport="stdio")                        # JSON-RPC over stdin/stdout
```
**client.py essentials:**
```python
server_params = StdioServerParameters(command=sys.executable, args=[str(HERE / "server.py")])
async with stdio_client(server_params) as (read_stream, write_stream):          # starts the subprocess
    async with ClientSession(read_stream, write_stream, list_roots_callback=list_roots) as session:
        await session.initialize()                                               # the handshake
        await session.list_tools(); await session.list_resources()
        await session.list_resource_templates(); await session.list_prompts()    # discovery
        await session.call_tool("get_weather", {"city": "London"})              # tools/call
        await session.read_resource("greeting://Developer")                     # resources/read
        await session.get_prompt("weather_report", {"city": "Tokyo"})           # prompts/get
        await session.call_tool("list_client_roots", {})                        # triggers roots/list
```

**Flowchart: what `python client.py` does**
```text
 StdioServerParameters ... only SAYS how to start server.py (same Python, same packages)
        ▼
 stdio_client ............ STARTS the subprocess, returns read/write streams
        ▼                  (async with = guaranteed clean-up = the SHUTDOWN stage)
 ClientSession.initialize()  handshake; the roots callback tells the server
        ▼                    "this client supports roots"
 DISCOVER ... tools · resources · resource templates (listed separately) · prompts
        ▼
 USE
   get_weather("London") ......... "Weather in London: 15°C, cloudy"
   get_weather("Berlin") ......... "Sorry, no weather data available for 'Berlin'."
                                   (errors come back as normal results)
   greeting://Developer .......... "Hello, Developer! Welcome to the WeatherServer."
   courses://directory ........... Dr. Rao (12 wks) · Shivank Agrawal (8) · Ms. Iyer (10)
   weather_report(Tokyo) ......... a filled prompt, ready to send to an LLM
   list_client_roots ............. "Course workspace: file:///…/mcp-basics"
```
The client **never imported** the server's functions. Everything came over the protocol at run time: **dynamic discovery**. Visual option: `npx @modelcontextprotocol/inspector python server.py`.

---

## 5.7 · Lab: Strands agents with MCP tools

```python
mcp_client = MCPClient(lambda: stdio_client(StdioServerParameters(command=..., args=[...])))
with mcp_client:                               # starts the server, keeps the session open
    tools = mcp_client.list_tools_sync()       # discovers tools, wraps each as a Strands tool
    agent = Agent(model=..., tools=tools)      # the agent must be used INSIDE the with block
    agent("...")
```
| Detail | Why |
|---|---|
| `MCPClient(lambda: …)` | Takes a **function** that opens the transport, so Strands can connect when ready, on its own background thread |
| `with mcp_client:` | The tools are **live connections** to the server |
| `t.tool_name` | The name of each discovered tool |

**Script 1: your own server.** Prints `['get_weather', 'list_client_roots']`. For "Flying Bangalore → London tomorrow, weather in both?" Claude calls `get_weather` **twice**: Bangalore 26°C, pleasant with light showers; London 15°C, cloudy. **The agent code never mentioned weather.**

**Script 2: AWS Documentation MCP server.**
| Line | Why |
|---|---|
| `shutil.which("uvx")` | The server starts with `uvx` (from `uv`); fail early if it's missing |
| `args=["awslabs.aws-documentation-mcp-server@latest"]` | Download (first time) and run the latest server |
| `env={**os.environ, "FASTMCP_LOG_LEVEL": "ERROR"}` | Pass your env through, quiet its logs |
| `startup_timeout=120` | The first download can exceed Strands' **default 30 s** |
| `system_prompt="…Cite the doc URLs you used."` | Answers come from the docs, with sources |

Result: tools like `read_documentation`, `search_documentation`, `recommend`. The answer: Lambda's maximum timeout is **900 seconds (15 minutes)**, citing the docs URLs. Model knowledge has a cutoff; documentation doesn't. **Zero integration code.**

```text
 Swap the command that starts the server ─► a completely different toolbox
 (no other code changes)
   python ../mcp-basics/server.py .................. get_weather, list_client_roots
   uvx awslabs.aws-documentation-mcp-server ........ search/read AWS docs
```

---

## 5.8 · A2A: agents talking to agents ★

- Bridges agents built on **different stacks** (LangGraph, CrewAI, Google ADK, Strands…), even **across organisations**.
- Introduced by **Google in 2025**, merged with **IBM's Agent Communication Protocol (ACP)**, now a vendor-neutral **Linux Foundation** project.
- **Peer-to-peer collaboration between opaque agents**: they delegate and solve open-ended problems while keeping their internals private.

**Why not just wrap an agent as an MCP tool?** Tools are usually **stateless and do one predefined thing**. **Tools execute actions; agents solve problems.** Squeezing an agent into a tool call hides what it can do: handle ambiguity, ask follow-up questions, run multi-step and long-running work, report progress.

```text
 Healthcare example: A2A between agents, MCP inside each
   patient ─► DIAGNOSIS & SCHEDULING agent ◄─── A2A ───► INSURANCE & PHARMACY agent
                │ MCP                                      │ MCP
                ├─ find doctor tool                        ├─ check coverage tool
                ├─ book appointment tool                   ├─ order medication tool
                └─► EMR / EHR systems                      └─► insurance + pharmacy APIs
   info flows back and forth over A2A until the task is complete
```

| Why A2A | Detail |
|---|---|
| Framework fragmentation | LangGraph, CrewAI, Microsoft's framework… aren't compatible out of the box |
| Complex collaboration | A whole trip needs several specialised agents |
| A common language | Like **HTTP** for the web |
| Cross-organisation workflows | Collaborate while staying **opaque** |
| Preserve agent capabilities | Ambiguity, multi-step, open-ended goals |
| Vendor neutrality | Linux Foundation + a technical steering committee |

**Product launch example:** "Launch plan for our eco-friendly smartphone in Europe" → a lead orchestrator + market research (proprietary data) + supply chain (ERP) + creative content (AI creative tool) + legal & compliance (EU regulations, GDPR; a secure legal model). Without A2A these are **four silos that can't even discover each other**.

**Swarm vs A2A:** a swarm (Section 4) organises agents **inside one system**. A2A standardises communication between **independently built** agents. A swarm can even talk A2A.

---

## 5.9 · How A2A works ★

```text
 AGENT A: CLIENT AGENT (A2A client)                AGENT B: REMOTE / SERVER AGENT
   front-facing, talks to the user                   hosts its capabilities at a URL
        │                                            publishes /.well-known/agent-card.json
        │ 1 GET the agent card ─────────────────────►│
        │◄──── name · skills · capabilities · URI · bindings
        │ 2 send a request over a shared binding ───►│ simple → a message straight back
        │◄──── message, or a TASK → ARTIFACTS ───────│ complex → a task it manages
 Agent A never needs Agent B's code, prompts, model or database.
```
**Agent card** = a digital business card, a bit like an OpenAPI (Swagger) document. **capabilities** = *how* it communicates (`streaming`, `pushNotifications`). **skills** = *what* it can do (id, name, description, tags, examples).

| Binding | In practice |
|---|---|
| **JSON-RPC** | JSON-RPC 2.0 over HTTP, SSE for streaming (**the lab uses this**) |
| **gRPC** | Binary, high-performance calls, for heavy traffic |
| **HTTP + JSON (REST)** | Plain HTTP endpoints with JSON bodies |

⚠️ **Both sides must share a binding.** A gRPC-only agent can't talk to a REST-only one. Their cards declare what each supports. *Analogy:* a letter in English (A2A) sent by post (HTTP), courier (gRPC) or telegram (JSON-RPC).

### Data model: message → task → artifacts
```text
 CLIENT ── MESSAGE (one turn; parts: text · JSON · file · data) ──► REMOTE AGENT
                                                                       │ may create a
                                                                       ▼
                                                              TASK (ID + status over time)
 CLIENT ── GetTask (any time: latest status + artifacts) ─────────────►│
                                                                       ▼
 CLIENT ◄── ARTIFACTS (output containers; parts: text · JSON · file · multimodal)
```
**Task states:** `submitted` → `working` → (`input-required`: the agent needs more from the client, e.g. choosing a seat) → `completed` / `failed` / `canceled` / `rejected`.

### Four communication styles
**Flowchart: which style?**
```text
◊ Quick, short-lived task with an immediate answer?
│   └─ yes ─► SYNCHRONOUS: SendMessage, the client waits for the reply
▼ no
◊ Can the client stay connected, and does the card say streaming = true?
│   └─ yes ─► STREAMING: SendStreamingMessage; one open text/event-stream (SSE)
│             events: status working → partial result → artifact update → completed
▼ no
◊ Long task, or the client can't stay connected, and pushNotifications = true?
│   └─ yes ─► PUSH: give a webhook URL (PushNotificationConfig + optional auth);
│             server POSTs on key updates (done, input-required); then GetTask
│             e.g. pharmacy: "prescription ready" hours later
▼ otherwise
  ASYNCHRONOUS POLLING: the server returns a TASK (ID + status); the client carries on
  and calls GetTask until completed; results arrive as artifacts
  (Python SDK: ClientConfig(polling=True) → tasks/get in a loop)
```
| Spec operation | JSON-RPC method on the wire (a2a-sdk 0.3) |
|---|---|
| `SendMessage` | `message/send` |
| `SendStreamingMessage` | `message/stream` (the lab's code comments say `message/sendStream`; the wire name in 0.3 is `message/stream`) |
| `GetTask` | `tasks/get` |

---

## 5.10 · Implementing A2A: three layers

```text
 TOP     PLATFORM-SPECIFIC ...... LangSmith Agent Server: endpoints for deployed agents
            ▲ built on
 MIDDLE  FRAMEWORK INTEGRATIONS . Strands A2A (strands-agents[a2a]): A2AServer, A2AAgent
                                  · Google ADK
            ▲ built on
 BOTTOM  CORE PROTOCOL: a2a-sdk . Message, TextPart, AgentSkill, AgentCapabilities,
                                  A2ACardResolver, ClientFactory, ClientConfig
 higher = the protocol is done for you · lower = more control, more wiring
```
- **A2AServer** exposes a Strands agent as an A2A server.
- **A2AAgent** uses a remote A2A agent as if it were a local Strands agent.
- **The lab uses both lower layers:** Strands A2A for the two servers, the raw SDK for the orchestrator (so you see the protocol objects).

---

## 5.11 · Lab: a travel assistant over A2A

```text
 TRAVEL ORCHESTRATOR (A2A client, NO LLM)
   discover cards · send messages · extract text · print a trip summary
        │
        ├── HTTP / A2A ──► WEATHER AGENT :9001
        │                   Strands Agent + A2AServer, tool get_weather, Claude on Bedrock
        │
        └── HTTP / A2A ──► FLIGHTS AGENT :9002
                            Strands Agent + A2AServer, tools search_flights + book_flight
```

**Weather server essentials:**
```python
from strands.multiagent.a2a import A2AServer
from a2a.types import AgentSkill

WEATHER_SKILLS = [AgentSkill(id="get_weather", name="Get Weather",
    description="Returns current weather conditions … Supports: London, Paris, Tokyo, …",
    tags=["weather", "temperature", "forecast", "travel"],
    examples=["What is the weather in London?", "How hot is it in Dubai right now?"])]

weather_agent = Agent(model=BedrockModel(...), name="Weather Agent",     # name + description
    description="Provides current weather information for cities around the world.",  # → the card
    system_prompt="…Use the get_weather tool…", tools=[get_weather],
    callback_handler=None)                       # answers go back over HTTP, not printed

server = A2AServer(agent=weather_agent, host="127.0.0.1", port=9001, skills=WEATHER_SKILLS,
                   version="1.0.0", enable_a2a_compliant_streaming=True)
server.serve()                                   # uvicorn; blocks until Ctrl+C
```
| Detail | Meaning |
|---|---|
| `name` / `description` | Become the card's name and description. **Strands refuses to build a card if either is empty** |
| `host="127.0.0.1"` | This machine only (`"0.0.0.0"` would expose it to the network) |
| `enable_a2a_compliant_streaming=True` | Only chooses the SSE **event format** (spec-compliant, with artifact updates). `A2AServer` **always advertises `"streaming": true`** |
| `agent=` vs `agent_factory=` | `agent=` is deprecated in recent Strands in favour of `agent_factory=` (a fresh agent per conversation, for many callers). Fine for a one-user demo |
| Card fields served | `protocolVersion "0.3.0"`, `preferredTransport "JSONRPC"`, capabilities, skills, `url` |

**Flights server:** same pattern on **:9002**, two tools and two skills. Routes are keyed by lower-case `(origin, destination)`, so "New York" and "new york" both work. An unknown route returns the list of available routes. `book_flight` returns a confirmation number `TRV-…` built from a hash, so it changes between runs.

**Orchestrator essentials:**
```python
def make_message(text):                     # step 1: build the A2A message
    return Message(kind="message", role=Role.user,
                   parts=[Part(TextPart(kind="text", text=text))], message_id=uuid4().hex)

async def send_a2a_message(base_url, text):
    resolver = A2ACardResolver(httpx_client=hc, base_url=base_url)
    card = await resolver.get_agent_card()                              # a fetch the card
    use_streaming = bool(card.capabilities and card.capabilities.streaming)  # b pick the mode
    client = ClientFactory(ClientConfig(httpx_client=hc, streaming=use_streaming)).create(card)  # c
    async for event in client.send_message(make_message(text)): ...     # d read the events
# extract_text: the answer lives in task.artifacts[].parts[] (often wrapped in part.root)
```

**Flowchart: one orchestrator call, on the wire**
```text
 orchestrator ── GET /.well-known/agent-card.json ──► weather agent :9001
              ◄── card: name, description, skills, capabilities.streaming = true
        ▼
◊ Does the card say streaming = true?
│   ├─ yes ─► message/stream   (always the case in this lab)
│   └─ no ──► message/send     (same code, against an agent without streaming)
▼
 POST /  JSON-RPC  "What is the weather in London?"
        ▼
 weather agent's LLM calls get_weather  (the orchestrator NEVER sees this: opaque)
        ▼
 streamed events ─► final TASK with ARTIFACTS ─► "15°C, cloudy with occasional rain"
        ▼
 extract_text ─► "Trip Summary" printed in terminal 3
```

**Run it:** every terminal needs the same setup (`cd a2a-travel-agents`, venv, AWS credentials, `AWS_REGION`). Start terminals 1 and 2 and **wait for `Uvicorn running on http://127.0.0.1:9001` / `:9002`**. Then run `python travel_orchestrator.py` (default London / New York → London) or `python travel_orchestrator.py "Rome" "Paris" "Rome"`.

| Available data | Values |
|---|---|
| Weather cities | London, Paris, Tokyo, New York, Dubai, Sydney, Cancun, Rome, Bangkok, Reykjavik |
| Flight routes | London→Paris, New York→London, Tokyo→Sydney, Paris→Rome, Dubai→Bangkok, New York→Cancun |
| New York → London | TA501 $450 (22:00 → 10:00+1), AE303 $380 (18:00 → 06:00+1) |

### Both protocols together: A2A outside, MCP inside
```text
 TRAVEL ORCHESTRATOR ── A2A ──► WEATHER AGENT (an MCP host)
                                  └─ MCP client ── stdio ──► MCP weather server (Lab 5.6)
                                                             tool: get_weather
 The orchestrator sees ONLY the A2A side; the change inside is invisible to it.
```
Optional change: `tools=[mcp_client]`, since recent Strands accepts an `MCPClient` directly and opens and closes it for you. ⚠️ The data changes: the MCP server only knows London, Paris, Tokyo, New York and **Bangalore**, so Bangalore now works and Rome doesn't. This is an experiment, not part of the lab. **Extend it:** give the orchestrator an LLM, with one `@tool` per remote agent calling `send_a2a_message`.

---

## When something goes wrong

| What you see | Fix |
|---|---|
| Import / API errors from `mcp` | Wrong major version. `pip install -r requirements.txt` pins `mcp<2.0` |
| `` `uvx` not found `` | Install the folder's requirements (they include `uv`) or `pip install uv` |
| AWS docs agent slow / times out first time | `uvx` is downloading; 120 s is already allowed; run again |
| `AccessDeniedException` from Bedrock | Check `AWS_REGION`, credentials, `BEDROCK_MODEL_ID` |
| `address already in use` | An old copy is running on 9001/9002. Ctrl+C it |
| Orchestrator connection error | Start both servers first; wait for "Uvicorn running on …" |
| `No response received.` | The server answered without artifacts (an agent error). Check that server's terminal |
| "No flights found" / "No weather data" | Not in the fake data. Use the Available data table |

**Nothing to clean up:** everything runs locally and only calls Bedrock (plus the public AWS docs site). Stop the servers with Ctrl+C.

---

## Flashcards (cover the Answer columns)

| Question | Answer | Question | Answer |
|---|---|---|---|
| MCP in one line? | LLM ◄─► tool | A2A in one line? | Agent ◄─► agent |
| Problem MCP solves? | N × M custom integrations → N + M | 3 models × 3 tools? | 9 traditional, 6 with MCP |
| 4 MCP parts? | Host · client · server · data sources | Clients per server? | Exactly one (1:1) |
| Host owns? | UI, session memory, prompt orchestration | Client is? | The integration layer that speaks MCP to one server |
| MCP message format? | JSON-RPC 2.0, UTF-8 | 2 standard transports? | stdio · Streamable HTTP |
| stdio means? | Client starts the server as a subprocess; pipes | Streamable HTTP streams with? | SSE (replaced the old SSE transport) |
| Custom transport example? | gRPC | Handshake-completing message? | `notifications/initialized` (no id, no reply) |
| 3 lifecycle stages? | Initialisation · operation · shutdown | HTTP auth framework? | OAuth 2.1 |
| stdio server credentials? | From the environment, not OAuth | 3 server features? | Tools (do) · resources (read) · prompts (ask) |
| Tool methods? | `tools/list`, `tools/call` | Resource methods? | `resources/list`, `resources/templates/list`, `resources/read` |
| Resource identified by? | A unique URI + MIME type | Resource template? | URI with variables, e.g. `greeting://{name}` |
| Do prompts run on their own? | No: chosen explicitly by user or client | 3 client features? | Sampling · roots · elicitation |
| Sampling? | The server borrows the client's model, user approves | Roots? | Folders the server may work in |
| Elicitation 2 modes? | Form (via client) · URL (data bypasses client) | FastMCP vs FastAPI? | MCP-focused kit vs general web framework |
| LangChain MCP library? | `langchain-mcp-adapters` | `@mcp.tool()` puts it in? | `tools/list`; run via `tools/call` |
| Why is `list_client_roots` async? | Waits for a round trip to the client | Tool errors return as? | Normal results (Berlin: "no data") |
| Dynamic discovery? | The client learns names/args over the protocol at run time | Strands MCP client? | `MCPClient(lambda: stdio_client(...))` |
| Get MCP tools in Strands? | `list_tools_sync()` inside `with mcp_client:` | AWS docs server start command? | `uvx awslabs.aws-documentation-mcp-server@latest` |
| Why `startup_timeout=120`? | First download exceeds the default 30 s | Lambda max timeout (docs answer)? | 900 s (15 min) |
| A2A origin and owner? | Google 2025, merged with IBM ACP, Linux Foundation | Why not agent-as-tool? | Tools execute actions; agents solve problems |
| Agent card location? | `/.well-known/agent-card.json` | Card capabilities vs skills? | How it talks vs what it can do |
| 3 A2A bindings? | JSON-RPC · gRPC · HTTP+JSON (REST) | Lab's binding? | JSON-RPC |
| Data model? | Message → task → artifacts | `input-required`? | The agent needs more info from the client |
| 4 styles? | Sync · async polling · streaming · push | Polling call? | GetTask (`tasks/get`) |
| Streaming requires? | `capabilities.streaming = true` | Push requires? | `pushNotifications = true` + webhook config |
| SendMessage on the wire? | `message/send` | SendStreamingMessage on the wire? | `message/stream` |
| Strands A2A pieces? | `A2AServer` (serve) · `A2AAgent` (use remote) | Empty agent name/description? | Strands refuses to build the card |
| Lab ports? | Weather 9001 · flights 9002 | How does the orchestrator choose streaming? | Reads `card.capabilities.streaming` |
| Orchestrator has an LLM? | No: direct A2A request/response | Answer text lives in? | `task.artifacts[].parts[]` (often `part.root`) |

---

## Self-test (the page's 10)

1. What does MCP mainly solve? → **Every AI app needing its own integration with every tool (N × M)**
2. MCP servers per client? → **Exactly one**
3. The client starts the server as a child process. Transport? → **stdio**
4. Message that completes the initialisation handshake? → **`notifications/initialized`**
5. A read-only student directory with no side effects? → **A resource**
6. A server has data but no model and wants AI ranking with user approval? → **Sampling**
7. Where does an A2A client look first? → **The agent card at `/.well-known/agent-card.json`**
8. Task status `input-required`? → **The agent needs more information from the client before it can continue**
9. How does `travel_orchestrator.py` decide to stream? → **It reads `capabilities.streaming` from the agent card**
10. How do MCP and A2A relate? → **A2A connects agents to agents; MCP connects each agent to its tools and data**
