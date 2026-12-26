const S = [
  "1 · LLM & Agent Execution",
  "2 · Frameworks & Orchestration",
  "3 · Tools & API Engineering",
  "4 · Memory & Context",
  "5 · Multi-Agent",
  "6 · Evaluation & Reliability",
  "7 · Production & Scale",
  "8 · Hands-on Builds"
];

const D = [
/* ───────────── 1. LLM & AGENT EXECUTION ───────────── */
{ s:0, q:"How does an LLM generate a tool call? Explain the complete execution flow from prompt to tool response.",
  lead:"**Simple answer:** The LLM **never runs code**. It just returns a JSON note saying *\"Please call `current_time` with `Asia/Kolkata`.\"* **My app runs the function** and hands the answer back to the model.",
  p:[
    "**Step 1 — Show the menu:** I send the user's question + `toolConfig` (each tool's name, purpose, and input fields).",
    "**Step 2 — Model asks:** Instead of replying in English, Bedrock returns `stopReason: \"tool_use\"` with a `toolUse` JSON block (`toolUseId`, `name`, `input`).",
    "**Step 3 — I run it:** My Python code validates the inputs and runs the actual function or API.",
    "**Step 4 — Send it back:** I reply with a `toolResult` block carrying the **exact same `toolUseId`** so the model knows which result matches which call.",
    "**Step 5 — Loop ends:** Once the model has everything it needs, it returns `stopReason: \"end_turn\"` with the final human answer."
  ],
  f:String.raw`  User prompt + tool schemas
             │
             ▼
      ┌─────────────┐
      │     LLM     │◄──────────────┐
      └──────┬──────┘               │
             │                      │
      tool_call?                    │
       ├── no ──► Final answer      │
       │                            │
       ▼ yes                        │
  {name, arguments}                 │
             │                      │
             ▼                      │
  Parse + validate args             │
             │                      │
             ▼                      │
  Execute Python function           │
             │                      │
             ▼                      │
  Append tool result ───────────────┘
  (role: tool, tool_call_id)`,
  c:String.raw`// 1. toolConfig (sent on every call so the LLM knows its menu)
{
  "toolConfig": {
    "tools": [
      {
        "toolSpec": {
          "name": "current_time",
          "description": "Get current time for a timezone",
          "inputSchema": {
            "json": {
              "type": "object",
              "properties": { "timezone": { "type": "string" } },
              "required": ["timezone"]
            }
          }
        }
      }
    ]
  }
}

// 2. USER PROMPT
{ "role": "user", "content": [{ "text": "What time is it in Bangalore and New York?" }] }

// 3. BEDROCK RETURNS stopReason = "tool_use" (model asks; my code executes!)
{
  "stopReason": "tool_use",
  "output": {
    "message": {
      "role": "assistant",
      "content": [
        { "toolUse": { "toolUseId": "tooluse_01", "name": "current_time", "input": { "timezone": "Asia/Kolkata" } } },
        { "toolUse": { "toolUseId": "tooluse_02", "name": "current_time", "input": { "timezone": "America/New_York" } } }
      ]
    }
  }
}

// 4. MY RUNTIME EXECUTES & SENDS BACK toolResult (matching exact toolUseId)
{
  "role": "user",
  "content": [
    { "toolResult": { "toolUseId": "tooluse_01", "status": "success", "content": [{ "text": "26 Dec 2026 09:50 PM IST" }] } },
    { "toolResult": { "toolUseId": "tooluse_02", "status": "success", "content": [{ "text": "26 Dec 2026 11:20 AM EST" }] } }
  ]
}

// 5. BEDROCK RETURNS stopReason = "end_turn" (loop exits!)
{
  "stopReason": "end_turn",
  "output": {
    "message": {
      "role": "assistant",
      "content": [{ "text": "It is 9:50 PM IST in Bangalore and 11:20 AM EST in New York." }]
    }
  }
}`
},
{ s:0, q:"What happens internally when an LLM returns a tool call instead of normal text?",
  lead:"**Simple answer:** Under the hood, it's still predicting the next word. Because the model was trained for tool use, **AWS Bedrock** turns that output into a clean **`toolUse` block** and sets **`stopReason: \"tool_use\"`** — pausing so your code can run the tool.",
  p:[
    "**`stopReason` flips:** Normal reply = `\"end_turn\"`. Tool request = `\"tool_use\"`.",
    "**3 key fields inside `toolUse`:** `toolUseId` (unique ticket), `name` (which function), `input` (JSON arguments).",
    "**Nothing runs on AWS's LLM server:** The model hands control right back to **Strands / your runtime**.",
    "**Why `toolUseId` matters:** If the model asks for 2 tools at once (Bangalore + New York), you match each `toolResult` back using its exact `toolUseId`.",
    "**Bonus:** Multiple `toolUse` blocks in one turn = run them **in parallel** to save latency."
  ],
  c:String.raw`# AWS Bedrock Converse response shape (used by Strands Agents)
resp = {
  "stopReason": "tool_use",            # or "end_turn" when done
  "output": {
    "message": {
      "role": "assistant",
      "content": [
        {
          "toolUse": {
            "toolUseId": "tooluse_01",
            "name": "current_time",
            "input": { "timezone": "Asia/Kolkata" }
          }
        }
      ]
    }
  }
}

# Strands loop checks stopReason automatically:
if resp["stopReason"] == "tool_use":
    for block in resp["output"]["message"]["content"]:
        if "toolUse" in block:
            tu = block["toolUse"]      # toolUseId, name, input
            result = run_tool(tu["name"], tu["input"])`,
  f:String.raw`  Model generates next tokens (Bedrock)
                │
                ▼
      stopReason == "tool_use"?
       ├── no ("end_turn") ──► Final answer to user
       │
       ▼ yes ("tool_use")
  { toolUseId, name, input }
                │
                ▼
  Strands / your code executes tool
                │
                ▼
  Send back toolResult (same toolUseId) ──► repeat`
},
{ s:0, q:"How do you implement a tool-calling loop in Python?",
  lead:"**Simple answer:** It's just a **bounded `for` loop** (say `max_steps=8`): call **`bedrock.converse()`**, run any `toolUse` blocks it asks for, append `toolResult`, and repeat until `stopReason != \"tool_use\"`.",
  p:[
    "**Tool map (`REGISTRY`):** A dictionary mapping tool name → Python function (Strands builds this automatically via `@tool`).",
    "**Keep history clean:** Always append the **assistant's message first**, then your **`user` message with `toolResult[]`** matching each `toolUseId`.",
    "**Let the model self-correct:** Wrap tool execution in `try/except`. On error, send back `status: \"error\"` inside `toolResult` instead of crashing.",
    "**Hard stop (`max_steps`):** Never use `while True` without a cap — if the limit hits, exit cleanly with a safe message."
  ],
  c:String.raw`# Strands-style tool loop on AWS Bedrock Converse
def run_agent(user_msg, max_steps=8):
    msgs = [{"role": "user", "content": [{"text": user_msg}]}]

    for _ in range(max_steps):
        resp = bedrock.converse(
            modelId="anthropic.claude-sonnet-4-5-v1:0",
            system=[{"text": SYSTEM}],
            messages=msgs,
            toolConfig={"tools": TOOL_SPECS},
        )
        msg = resp["output"]["message"]
        msgs.append(msg)

        if resp["stopReason"] != "tool_use":      # "end_turn" = done
            return msg["content"][0]["text"]

        results = []
        for block in msg["content"]:
            if "toolUse" not in block:
                continue
            tu = block["toolUse"]                 # toolUseId, name, input
            try:
                out = REGISTRY[tu["name"]](**tu["input"])
                results.append({"toolResult": {
                    "toolUseId": tu["toolUseId"],
                    "status": "success",
                    "content": [{"json": out}],
                }})
            except Exception as e:
                results.append({"toolResult": {
                    "toolUseId": tu["toolUseId"],
                    "status": "error",
                    "content": [{"text": str(e)}],
                }})
        msgs.append({"role": "user", "content": results})

    return "Stopped: step limit reached"`,
  f:String.raw`        ┌──────────┐
        │  START   │
        └────┬─────┘
             ▼
     ┌────────────────────┐
 ┌──►│ bedrock.converse() │
 │   └────────┬───────────┘
 │            ▼
 │   stopReason == "tool_use"?
 │     ├── no ("end_turn") ──► return text
 │     │
 │     ▼ yes
 │   ┌────────────────────┐
 │   │ Run each toolUse   │
 │   │ (try/except)       │
 │   └────────┬───────────┘
 │            ▼
 │   Send toolResult[] (same toolUseId)
 │            │
 │     step < max_steps? ── no ──► stop safely
 │            │
 └────────────┘ yes`
},
{ s:0, q:"How do you decide whether an agent should call a tool or answer directly?",
  lead:"**Simple answer:** Let the model decide with **`toolChoice: {\"auto\": {}}`**, guide it with crisp **tool descriptions**, and use **`any`** or **`tool`** only when you *must* force a call.",
  p:[
    "**Golden rule:** Call a tool for **live, private, or calculated** data (orders, weather, SQL). Answer directly for general knowledge.",
    "**Descriptions do the heavy lifting:** Tell the model *when* to use a tool (e.g., *\"Use `order_lookup` only when an order ID is given.\"*).",
    "**3 `toolChoice` modes on Bedrock:** `auto` (model picks) · `any` (must call ≥1 tool) · `tool` (always force *one exact* tool). Omit `toolConfig` to forbid tools.",
    "**High-stakes flows:** Put a cheap router/classifier in front so bad guesses never trigger expensive tools.",
    "**Prove it with evals:** Measure both unnecessary calls (cost/latency) and missed calls (wrong answers)."
  ],
  c:String.raw`# AWS Bedrock Converse toolConfig.toolChoice (UNION type — pick ONE)
tool_config = {
    "tools": [
        {
            "toolSpec": {
                "name": "order_lookup",
                "description": "Fetch status for a specific order ID",
                "inputSchema": {
                    "json": {
                        "type": "object",
                        "properties": { "order_id": { "type": "string" } },
                        "required": ["order_id"]
                    }
                }
            }
        }
    ],
    "toolChoice": {"auto": {}}                  # auto = model decides (plain text OR any tool). e.g. "Hi" -> text; "Order #42?" -> order_lookup
    # "toolChoice": {"any": {}}                 # any  = MUST call >=1 tool (model picks which, no plain text allowed)
    # "toolChoice": {"tool": {"name": "order_lookup"}}  # tool = ALWAYS force this ONE tool on this call (model MUST emit its JSON input, cannot skip or pick another)
    # (To forbid all tools: simply omit toolConfig completely.)
}`,
  f:String.raw`        User query
            │
            ▼
  ┌─────────────────────────┐
  │ Needs fresh, private,   │
  │ or computed data?       │
  └────────────┬────────────┘
         ┌─────┴─────┐
         ▼           ▼
        YES          NO
         │           │
         ▼           ▼
  toolUse requested  end_turn (direct)
  (toolChoice: auto  (or omit toolConfig)
   / any / tool)
         │
         ▼
  Execute tool ──► toolResult
         │
         ▼
  Ground answer in result`
},
{ s:0, q:"How do you handle malformed JSON or invalid arguments returned by an LLM?",
  lead:"I don't trust the output. I **parse, validate with Pydantic**, and if it fails I **send the error back** so the model can fix it, with a retry limit.",
  p:[
    "First, prevention: **structured outputs / strict JSON schema** mode (`strict: true`).",
    "**Pydantic** checks types, required fields, enums and ranges.",
    "On failure, the **validation error goes back as the tool message**. Models usually fix it in one retry.",
    "**Cap retries** at 2–3, then fall back or escalate.",
    "I **log every failure**. Repeated failures usually mean the schema or description is unclear."
  ],
  c:String.raw`class SearchArgs(BaseModel):
    query: str
    limit: int = Field(5, ge=1, le=20)

try:
    args = SearchArgs.model_validate_json(tc.function.arguments)
    result = search(**args.model_dump())
except ValidationError as e:
    result = {"error": f"Invalid arguments: {e}. Fix and retry."}`,
  f:String.raw`  LLM returns arguments
           │
           ▼
   ┌───────────────┐
   │ json + schema │
   │  validation   │
   └───────┬───────┘
      ┌────┴────┐
      ▼         ▼
    valid     invalid
      │         │
      ▼         ▼
   execute   send error back
              to LLM
                │
          retries < 3?
           ├─ yes ─► LLM retries
           └─ no ──► fallback / escalate`
},
{ s:0, q:"How do you manage context-window limitations during long agent executions?",
  lead:"**Simple answer:** Treat context like a **strict token budget** — stack **static first** (better prompt caching) and **fresh context last** (right next to the user's question).",
  p:[
    "**1. System prompt (top):** Always stays fixed — maximizes prompt-cache hits.",
    "**2. Running summary:** Compressed recap of older turns that no longer fit in the window (what the user is trying to accomplish this session).",
    "**3. Last N messages:** Recent turns kept word for word (e.g., last 3–8 messages) for continuity.",
    "**4. Retrieved memory (top-k):** External chunks fetched only when needed — sits **second-last** so it stays fresh without busting the cache prefix above.",
    "**5. Current user input (last):** The exact request to answer right now.",
    "**Token budget check:** If total tokens exceed budget → summarize oldest turns / trim large tool outputs → re-check before calling the LLM."
  ],
  f:String.raw`  ┌─────────────────────────────────┐
  │ 1. System prompt    ← always    │
  │ 2. Running summary  ← old turns │
  │ 3. Last N messages  ← verbatim  │
  │ 4. Retrieved memory ← top-k     │
  │ 5. Current input    ← last      │
  └────────────────┬────────────────┘
                   ▼
           tokens > budget?
            ├── yes ──► summarise oldest
            │           trim tool output
            │           └──► re-check
            └── no ───► call LLM`
},
{ s:0, q:"What is the difference between stateless and stateful agent execution?",
  lead:"**Stateless:** every request carries everything it needs and the server remembers nothing.\n**Stateful:** the agent's progress is **stored and can be resumed**.",
  p:[
    "The LLM itself is **always stateless**. \"Memory\" is just what I resend each time.",
    "**Stateless** scales easily: any instance can serve any request, and the client sends the history.",
    "**Stateful** keeps state in Postgres/Redis keyed by `thread_id`. That's what makes **resume, human approval and long tasks** possible.",
    "The trade-off: stateful adds **storage, consistency and cleanup** concerns.",
    "In practice: **stateless API servers + externalised state**. That gives you both."
  ],
  f:String.raw`  STATELESS
  ─────────
  Client ──(full history)──► Server ──► LLM
                              │
                         forgets after
                           response

  STATEFUL
  ────────
  Client ──(thread_id + msg)──► Server
                                 │
                          load state ◄── DB
                                 │
                                LLM
                                 │
                          save state ──► DB`
},
{ s:0, q:"How do temperature, max tokens and model selection affect agent behaviour?",
  lead:"For agents I want **consistency**. I keep **temperature low**, set **max tokens deliberately**, and **pick the model per step** based on difficulty.",
  p:[
    "**Temperature 0–0.2** for tool selection and extraction. Go higher only for creative text.",
    "**Max tokens too low** gives truncated JSON and broken tool calls. **Too high** costs money and latency.",
    "**Bigger models** plan and pick tools better. **Smaller models** are cheaper and faster for routing, classification and summaries.",
    "I **mix them**: a strong model for planning, a small model for simple steps.",
    "Even temperature 0 **isn't fully deterministic**, so I rely on **validation**, not settings alone."
  ],
  f:String.raw`  Step type             Model      Temp
  ───────────────────────────────────────
  Planning / reasoning  large      0–0.2
  Tool selection        large/mid  0
  Routing / classify    small      0
  Extraction (JSON)     small/mid  0
  Summarise             small      0.2
  Creative writing      large      0.7`
},

/* ───────────── 2. FRAMEWORKS & ORCHESTRATION ───────────── */
{ s:1, q:"How does LangGraph work internally?",
  lead:"LangGraph is a **state machine**. A shared **state** object flows through **nodes**, each node returns an update, and **edges** decide which node runs next.",
  p:[
    "**State**: a TypedDict or Pydantic model. **Reducers** define how updates merge (for example `add_messages` appends).",
    "**Nodes**: plain Python functions that take state and return a partial update.",
    "**Edges**: fixed, or **conditional**, meaning a function that returns the next node's name.",
    "It runs in **super-steps** (Pregel model): run the active nodes, merge their updates, pick the next nodes.",
    "A **checkpointer** saves state after every step. That's what enables resume, time-travel and human approval.",
    "You **compile()** the graph, then `invoke` or `stream` it."
  ],
  f:String.raw`        ┌───────┐
        │ START │
        └───┬───┘
            ▼
      ┌───────────┐   state in
      │  Node A   │──► partial update
      └─────┬─────┘        │
            │        reducer merges
            │        into State
            ▼              │
      conditional edge ◄───┘
       ├──► Node B
       └──► Node C
            │
            ▼
   checkpoint saved (every step)
            │
            ▼
         ┌─────┐
         │ END │
         └─────┘`
},
{ s:1, q:"What is the difference between LangChain Agents and LangGraph?",
  lead:"LangChain's classic **AgentExecutor** is a **fixed, black-box loop**. **LangGraph** gives me **explicit control** over flow, state and persistence.",
  p:[
    "**AgentExecutor**: model, then tool, then model, all hidden inside. Hard to add custom branching.",
    "**LangGraph**: I define every node and edge, so loops, branches, parallel paths and multi-agent setups are all possible.",
    "LangGraph has **checkpointing, interrupts (human approval) and streaming** built in.",
    "LangChain is still useful for **components**: model wrappers, tools, retrievers, prompts.",
    "LangChain's newer agents are **built on LangGraph**. For production I use LangGraph."
  ],
  f:String.raw`  LangChain AgentExecutor
  ┌────────────────────────┐
  │  LLM ⇄ Tools  (hidden) │  → answer
  └────────────────────────┘
   fixed loop, little control

  LangGraph
  START → plan → route ─┬─► tools ─┐
                        ├─► human  │
                        └─► END    │
              ▲                    │
              └────────────────────┘
   explicit nodes, edges, state,
   checkpoints, interrupts`
},
{ s:1, q:"How do you design nodes, edges and conditional edges in LangGraph?",
  lead:"Each **node does one job**. **Normal edges** connect fixed steps. **Conditional edges** are routing functions that read state and return the next node.",
  p:[
    "**Single responsibility** per node: call model, run tools, validate, summarise.",
    "Keep routing logic in **pure functions**, which makes it easy to unit test.",
    "Conditional edges return a **node name or END**. List the possible targets explicitly.",
    "Nodes return **only the keys they change**."
  ],
  c:String.raw`from langgraph.graph import StateGraph, START, END

g = StateGraph(State)
g.add_node("agent", call_model)
g.add_node("tools", run_tools)

g.add_edge(START, "agent")

def route(state):
    last = state["messages"][-1]
    return "tools" if last.tool_calls else END

g.add_conditional_edges("agent", route, ["tools", END])
g.add_edge("tools", "agent")

app = g.compile()`,
  f:String.raw`     START
       │
       ▼
   ┌───────┐
┌─►│ agent │
│  └───┬───┘
│      │  route(state)
│   ┌──┴───────────┐
│   ▼              ▼
│ tool_calls?     none
│   │              │
│   ▼              ▼
│ ┌───────┐      END
│ │ tools │
│ └───┬───┘
└─────┘`
},
{ s:1, q:"How do you implement cycles in an agent workflow?",
  lead:"A cycle is just an **edge pointing back** to an earlier node, plus a **condition** that decides when to exit.",
  p:[
    "Classic: **agent → tools → agent** until there are no more tool calls.",
    "Reflection: **generate → critique → revise** until quality passes.",
    "The **exit condition** lives in the conditional edge.",
    "Always guard with an **attempt counter** in state and the **recursion_limit**."
  ],
  c:String.raw`def should_continue(state):
    if state["score"] >= 8 or state["attempts"] >= 3:
        return END
    return "revise"

g.add_edge("generate", "critique")
g.add_conditional_edges("critique", should_continue,
                        ["revise", END])
g.add_edge("revise", "critique")`,
  f:String.raw`   ┌──────────┐
   │ generate │
   └────┬─────┘
        ▼
   ┌──────────┐
┌─►│ critique │
│  └────┬─────┘
│       │
│  score ≥ 8 or attempts ≥ 3?
│   ├── yes ──► END
│   ▼ no
│  ┌────────┐
│  │ revise │
│  └───┬────┘
└──────┘`
},
{ s:1, q:"How do you implement state management in LangGraph?",
  lead:"I define a **typed state schema**, nodes return **partial updates**, and **reducers** decide how those updates merge.",
  p:[
    "Keep the state **small and explicit**: messages, plan, counters, flags.",
    "Default behaviour is **overwrite**. `add_messages` **appends** messages. `operator.add` concatenates lists.",
    "Nodes return **only what they change**, never the whole state.",
    "Use **input/output/private schemas** to hide internal fields.",
    "Don't store large blobs. Store a **reference** instead (S3 key, DB id)."
  ],
  c:String.raw`from typing import Annotated, TypedDict
from langgraph.graph.message import add_messages
import operator

class State(TypedDict):
    messages: Annotated[list, add_messages]   # append
    findings: Annotated[list, operator.add]   # concat
    plan: list[str]                           # overwrite
    attempts: int
    approved: bool

def planner(state: State):
    return {"plan": make_plan(state["messages"]),
            "attempts": state["attempts"] + 1}`,
  f:String.raw`  Current State
  {messages, plan, attempts}
           │
           ▼
     ┌──────────┐
     │   Node   │
     └────┬─────┘
          │ returns {plan, attempts}
          ▼
  ┌───────────────────┐
  │ Reducers merge    │
  │ messages → append │
  │ plan → overwrite  │
  └─────────┬─────────┘
            ▼
     New State ──► checkpoint`
},
{ s:1, q:"What are checkpoints, and how do you resume an interrupted workflow?",
  lead:"A **checkpointer** saves the full graph state **after every step** under a `thread_id`. To resume, I **invoke the same thread** and it continues from the last saved step.",
  p:[
    "**MemorySaver** for dev. **Postgres / Redis / SQLite** savers for production.",
    "`get_state` and `get_state_history` let me inspect a run or **time-travel** to an earlier step.",
    "Nodes must be **idempotent**, because a node that failed halfway will **run again**.",
    "The same mechanism powers **human approval** and **crash recovery**."
  ],
  c:String.raw`from langgraph.checkpoint.postgres import PostgresSaver

app = g.compile(checkpointer=PostgresSaver(conn))
cfg = {"configurable": {"thread_id": "order-42"}}

app.invoke({"messages": [msg]}, cfg)

# after crash / restart / approval
app.invoke(None, cfg)      # resumes from last checkpoint

app.get_state(cfg)         # inspect current state`,
  f:String.raw`  Step 1 ──► save ✓
     │
  Step 2 ──► save ✓
     │
  Step 3 ──► ✗ crash

  ── restart ──

  invoke(None, thread_id)
     │
     ▼
  load last checkpoint (after step 2)
     │
     ▼
  Step 3 ──► save ✓
     │
  Step 4 ──► END`
},
{ s:1, q:"How do you implement human-in-the-loop approval in LangGraph?",
  lead:"I pause the graph with **interrupt()** before the sensitive action. The state is **checkpointed**, a human approves or edits, and I resume with **Command(resume=...)**.",
  p:[
    "A **checkpointer is required**, since the pause can last minutes or days.",
    "The human can **approve, reject or edit** the arguments.",
    "Alternative: `interrupt_before=[\"tools\"]` at compile time.",
    "Only gate **risky actions** like payments, emails and deletes. Gating everything ruins the UX."
  ],
  c:String.raw`from langgraph.types import interrupt, Command

def approval(state):
    decision = interrupt({"action": state["pending_action"]})
    return {"approved": decision == "approve"}

# graph pauses here; UI shows the action

# later, from API / UI:
app.invoke(Command(resume="approve"), cfg)`,
  f:String.raw`  agent proposes action
          │
          ▼
  ┌────────────────┐
  │  interrupt()   │──► checkpoint saved
  └───────┬────────┘    graph paused
          │
     human reviews (UI / API)
          │
   ┌──────┼────────┐
   ▼      ▼        ▼
approve  edit    reject
   │      │        │
   ▼      ▼        ▼
 execute execute  skip /
  tool   new args notify
          │
   Command(resume=...)`
},
{ s:1, q:"When would you use a custom Python workflow instead of an agent framework?",
  lead:"If the flow is **simple and predictable**, plain Python is cleaner. I bring in a framework when I need **cycles, persistence, human approval or multi-agent** coordination.",
  p:[
    "**Custom Python**: a single tool loop, a fixed pipeline, strict latency, few dependencies, full debugging control.",
    "**Framework**: complex branching, checkpointing, resume, streaming, interrupts. No point rebuilding those.",
    "Frameworks add **abstraction and version churn**.",
    "My approach: **start simple**, and move to LangGraph once I find myself rebuilding state persistence."
  ],
  f:String.raw`          New workflow
               │
               ▼
     Linear / few steps?
      ├── yes ──► plain Python
      │
      ▼ no
     Needs resume, HITL,
     cycles or multi-agent?
      ├── yes ──► LangGraph
      │
      ▼ no
     plain Python + good
     logging & tests`
},
{ s:1, q:"How do you prevent an agent graph from executing indefinitely?",
  lead:"**Several guards**: a recursion limit, a step counter in state, loop detection, a timeout and a cost budget.",
  p:[
    "**recursion_limit** in the config. LangGraph raises `GraphRecursionError` when it's hit.",
    "A **counter in state**: the conditional edge routes to END or a fallback after N steps.",
    "**Repeat detection**: the same tool with the same args twice means break.",
    "A **wall-clock timeout** and a **token budget** per run.",
    "On exit, return the **best partial answer**, not a crash."
  ],
  c:String.raw`app.invoke(inp, {"recursion_limit": 25,
                 "configurable": {"thread_id": tid}})

def route(state):
    if state["steps"] >= 10:
        return "finalize"          # graceful exit
    if repeated_call(state["messages"]):
        return "finalize"
    return "tools" if has_tool_calls(state) else END`,
  f:String.raw`          each step
              │
              ▼
   steps ≥ limit?  ──── yes ──┐
              │ no            │
   same call repeated? ─ yes ─┤
              │ no            │
   time / tokens over? ─ yes ─┤
              │ no            │
              ▼               ▼
          continue        finalize:
                          best partial
                          answer + log`
},

/* ───────────── 3. TOOLS & API ENGINEERING ───────────── */
{ s:2, q:"How do you expose a Python function as an LLM tool?",
  lead:"A tool is just a **name, a description and a JSON schema** for the parameters. With type hints and a docstring, the framework **generates the schema** for me.",
  p:[
    "With `@tool`, LangChain reads the **type hints and docstring** to build the schema.",
    "With raw APIs, I write the **JSON schema** by hand in the `tools` parameter.",
    "Return **concise, JSON-serialisable** output. The model reads every token of it.",
    "I can expose the same function through an **MCP server** to make it reusable across agents."
  ],
  c:String.raw`from langchain_core.tools import tool

@tool
def get_order_status(order_id: str) -> dict:
    """Get the current status of a customer order.
    Use when the user asks where their order is.
    order_id format: ORD-1234."""
    return db.fetch_order(order_id)

llm_with_tools = llm.bind_tools([get_order_status])

# Raw OpenAI equivalent
{"type": "function",
 "function": {
   "name": "get_order_status",
   "description": "Get current status of an order",
   "parameters": {
     "type": "object",
     "properties": {"order_id": {"type": "string"}},
     "required": ["order_id"]}}}`,
  f:String.raw`  def get_order_status(order_id: str)
          │ type hints + docstring
          ▼
  ┌──────────────────────┐
  │ JSON schema          │
  │ name, description,   │
  │ parameters           │
  └──────────┬───────────┘
             ▼
     bind_tools([...])
             │
             ▼
     LLM sees the schema,
     never the code`
},
{ s:2, q:"How do you design tool descriptions so the LLM selects the correct tool?",
  lead:"I write tool descriptions like **documentation for a new teammate**: what it does, **when to use it, when not to**, and what each argument means.",
  p:[
    "**Clear, distinct names**: `search_orders` and `search_products`, not `search1`.",
    "Include **\"Use when…\"** and **\"Do NOT use for…\"**.",
    "Describe parameters with **format and example**: \"order_id, e.g. ORD-1234\".",
    "**No overlapping tools.** Merge them or make the difference explicit.",
    "Keep the **tool count small** per agent. Past roughly 15–20 tools, accuracy drops, so group them or add a router.",
    "**Test with an eval set** and iterate."
  ],
  c:String.raw`@tool
def refund_order(order_id: str, reason: str) -> dict:
    """Issue a refund for a delivered order.

    Use when: the customer explicitly asks for a refund
    on an order that is already delivered.
    Do NOT use for: cancellations (use cancel_order)
    or order status questions (use get_order_status).

    order_id: e.g. ORD-1234
    reason: short customer-stated reason
    """`,
  f:String.raw`  Good description =
  ┌───────────────────────────┐
  │ 1. What it does           │
  │ 2. Use when ...           │
  │ 3. Do NOT use for ...     │
  │ 4. Param format + example │
  └───────────────────────────┘
              │
              ▼
   Eval set ──► accuracy?
     ├── low ──► rewrite, retest
     └── good ─► ship`
},
{ s:2, q:"How do you validate tool inputs before execution?",
  lead:"Every tool input goes through **schema validation**, then **business-rule checks**, before anything executes.",
  p:[
    "**Pydantic** checks types, required fields, enums, ranges and regex patterns.",
    "**Business rules**: does the order exist, is the amount within the limit, **does this user own the resource**?",
    "**Sanitise**: parameterised queries, no path traversal, no shell injection.",
    "Return **clear error messages** so the model can correct itself."
  ],
  c:String.raw`class RefundArgs(BaseModel):
    order_id: str = Field(pattern=r"^ORD-\d{4,}$")
    amount: float = Field(gt=0, le=5000)

    @field_validator("order_id")
    @classmethod
    def must_exist(cls, v):
        if not db.order_exists(v):
            raise ValueError(f"{v} not found")
        return v

def refund(raw_args, user):
    args = RefundArgs.model_validate(raw_args)
    if not db.owns(user.id, args.order_id):
        raise PermissionError("Not your order")
    return payments.refund(args.order_id, args.amount)`,
  f:String.raw`  LLM arguments
       │
       ▼
  ① Schema (types, ranges)  ─✗─┐
       │✓                      │
       ▼                       │
  ② Business rules          ─✗─┤
       │✓                      │
       ▼                       │
  ③ Permission / ownership  ─✗─┤
       │✓                      ▼
       ▼               error back to LLM
    EXECUTE`
},
{ s:2, q:"How do you handle API authentication and secrets in agentic applications?",
  lead:"**Secrets never go into prompts or reach the model.** They live in a **secret manager** and are injected at the **tool layer** at runtime.",
  p:[
    "**Secret Manager / Vault / env vars**. Never in code or git.",
    "The LLM only sees the **tool name and args**. The tool function **attaches the credentials**.",
    "**Per-user auth**: use the user's own OAuth token, so the agent acts **with their permissions**, not as a super-admin.",
    "**Least-privilege** service accounts and **key rotation**.",
    "**Redact** secrets and PII from logs and traces."
  ],
  f:String.raw`  LLM ──► {tool: "get_invoices", args}
                 │
                 ▼  (no secrets here)
        ┌─────────────────┐
        │  Tool function  │
        │                 │◄── Secret Manager
        │ + user's OAuth  │◄── session token
        └────────┬────────┘
                 ▼
          External API
                 │
                 ▼
     result (secrets redacted)
          ──► back to LLM`
},
{ s:2, q:"How do you handle rate limits, retries and API timeouts?",
  lead:"**Retry with exponential backoff and jitter** on transient errors, set **timeouts on every call**, and **fail fast** on errors that won't fix themselves.",
  p:[
    "**Retry**: 429, 5xx, timeouts. **Don't retry**: 400, 401, 403.",
    "Respect the **Retry-After** header.",
    "A **timeout per call** plus an **overall run timeout**.",
    "Cap concurrency with a **semaphore** or token bucket.",
    "A **circuit breaker** when a service keeps failing, and a **fallback** behind it."
  ],
  c:String.raw`from tenacity import (retry, stop_after_attempt,
    wait_random_exponential, retry_if_exception_type)

@retry(
    retry=retry_if_exception_type((RateLimitError, APITimeoutError)),
    wait=wait_random_exponential(min=1, max=30),
    stop=stop_after_attempt(5))
async def call_llm(msgs):
    return await client.chat.completions.create(
        model="gpt-4o", messages=msgs, timeout=30)`,
  f:String.raw`     call API
        │
        ▼
    response?
   ├── 200 ─────────► done
   ├── 400/401 ─────► fail fast
   └── 429/5xx/timeout
          │
          ▼
   attempts < 5?
   ├── no ──► fallback / circuit open
   ▼ yes
   wait 1s, 2s, 4s, 8s (+ jitter)
          │
          └──► retry`
},
{ s:2, q:"How do you execute independent tools concurrently?",
  lead:"If the model returns **multiple tool calls that don't depend on each other**, I run them with **asyncio.gather** and send back all the results together.",
  p:[
    "Modern models return **parallel tool calls** in one turn. Each result goes back with its own `tool_call_id`.",
    "Catching errors per call means **one failure doesn't kill the others**.",
    "A **semaphore** caps concurrency so I don't hit rate limits.",
    "In LangGraph, **ToolNode** runs calls in parallel. For custom fan-out, use **Send**."
  ],
  c:String.raw`sem = asyncio.Semaphore(5)

async def run_one(tc):
    async with sem:
        try:
            args = json.loads(tc.function.arguments)
            return tc.id, await ATOOLS[tc.function.name](**args)
        except Exception as e:
            return tc.id, {"error": str(e)}

results = await asyncio.gather(*(run_one(tc) for tc in msg.tool_calls))

for call_id, out in results:
    msgs.append({"role": "tool", "tool_call_id": call_id,
                 "content": json.dumps(out)})`,
  f:String.raw`     LLM returns 3 tool_calls
              │
      ┌───────┼───────┐
      ▼       ▼       ▼
   weather  flights  hotels   ← asyncio.gather
      │       │       │
      └───────┼───────┘
              ▼
   all results (by tool_call_id)
              │
              ▼
          back to LLM

  time = slowest call, not sum`
},
{ s:2, q:"How do you prevent duplicate tool execution when an agent retries?",
  lead:"**Idempotency keys.** Every side-effecting tool call gets a unique key, and before executing I **check whether that key has already run**.",
  p:[
    "Key = **hash(run_id + tool + args)**, or the tool_call_id.",
    "Store results in **Redis/Postgres**. If the key exists, **return the stored result**.",
    "Pass the idempotency key to external APIs that support it (for example **Stripe**).",
    "**Read-only tools** are safe to retry. **Write tools** need this protection.",
    "**Checkpoint after the tool step** so a resume doesn't re-run it."
  ],
  c:String.raw`def idempotent_call(run_id, name, args, fn):
    key = hashlib.sha256(
        f"{run_id}:{name}:{json.dumps(args, sort_keys=True)}".encode()
    ).hexdigest()

    if (cached := redis.get(key)):
        return json.loads(cached)          # already done

    result = fn(**args, idempotency_key=key)
    redis.set(key, json.dumps(result), ex=86400)
    return result`,
  f:String.raw`   tool call (retry)
         │
         ▼
   key = hash(run + tool + args)
         │
         ▼
    key in store?
   ├── yes ──► return saved result
   │            (no side effect)
   ▼ no
   execute tool
         │
         ▼
   save result under key`
},
{ s:2, q:"How do you integrate MCP servers with an agent?",
  lead:"**MCP** is a standard protocol for exposing **tools, resources and prompts**. My agent connects as a **client**, discovers tools at runtime, and passes them to the model like any other tool.",
  p:[
    "Servers run over **stdio** (local) or **streamable HTTP** (remote).",
    "The client flow: **initialize → list_tools → call_tool**.",
    "In LangChain, **langchain-mcp-adapters** turns MCP tools into normal tools.",
    "The benefit: **write a tool once** and use it in any MCP-compatible agent or IDE.",
    "Security: treat servers as **untrusted**. Allowlist them, scope their auth, and watch for **prompt injection** in tool descriptions and outputs."
  ],
  c:String.raw`from langchain_mcp_adapters.client import MultiServerMCPClient
from langgraph.prebuilt import create_react_agent

client = MultiServerMCPClient({
    "github": {"url": "http://localhost:8000/mcp",
               "transport": "streamable_http"},
    "files":  {"command": "python", "args": ["fs_server.py"],
               "transport": "stdio"},
})

tools = await client.get_tools()
agent = create_react_agent("openai:gpt-4o", tools)`,
  f:String.raw`  ┌─────────────┐
  │    Agent    │  (MCP client)
  └──────┬──────┘
         │ initialize / list_tools
   ┌─────┼──────────┐
   ▼     ▼          ▼
 GitHub  Files     DB
 server  server   server
   │     │          │
   └─────┼──────────┘
         ▼
  tool schemas ──► LLM
  LLM picks tool ──► call_tool
         │
         ▼
  result ──► LLM`
},
{ s:2, q:"How do you manage tool permissions and access control?",
  lead:"Permissions are enforced **in code, not in the prompt**. Each agent and user gets an **allowlist of tools**, and every call is **checked before it runs**.",
  p:[
    "**Per-agent allowlist**: bind only the tools that agent needs.",
    "**Per-user RBAC**: check the user's role and ownership **inside the tool**.",
    "**Risk tiers**: read is automatic, write is validated, destructive needs **human approval**.",
    "**Sandbox** any code execution.",
    "**Audit log** every call: who, which tool, which args, what result."
  ],
  f:String.raw`  tool_call from LLM
         │
         ▼
  Agent allowed this tool? ─✗─► deny
         │✓
         ▼
  User role / ownership OK? ─✗─► deny
         │✓
         ▼
     Risk tier?
   ├── read ────────► execute
   ├── write ───────► validate → execute
   └── destructive ─► human approval
         │
         ▼
     audit log`
},

/* ───────────── 4. MEMORY & CONTEXT ───────────── */
{ s:3, q:"How would you implement short-term and long-term memory for an agent?",
  lead:"**Short-term memory** is the current thread's messages and state. **Long-term memory** is facts stored **across sessions** in a database and **retrieved when relevant**.",
  p:[
    "**Short-term**: the message list in graph state, persisted by the **checkpointer** per `thread_id`.",
    "**Long-term**: preferences, facts and past outcomes in **Postgres + a vector store**, keyed by `user_id`.",
    "**Write path**: after a turn, an **extraction step** pulls out the facts worth keeping.",
    "**Read path**: before a turn, **retrieve the top-k** relevant memories and inject them into the system prompt.",
    "LangGraph has a **Store** interface with namespaces for this."
  ],
  f:String.raw`        new user message
              │
              ▼
   retrieve long-term ◄── Vector DB / Store
   (top-k by user_id)       (cross-session)
              │
              ▼
   ┌──────────────────────┐
   │ prompt =             │
   │  system + memories   │
   │  + thread messages ◄─┼── Checkpointer
   └──────────┬───────────┘    (this thread)
              ▼
             LLM
              │
              ▼
   extract facts ──► write long-term`
},
{ s:3, q:"How do you decide what information should be stored in memory?",
  lead:"I only store information that will be **useful in a future session**: **stable facts, preferences and decisions**, not the raw chat.",
  p:[
    "**Store**: user preferences, profile facts, decisions made, task outcomes, **corrections** the user gave.",
    "**Skip**: small talk, one-off questions, and anything I can **re-fetch** from the source system.",
    "**Never store secrets.** Store PII only with consent and in line with policy.",
    "An **LLM extraction step** with a strict schema: type, content, importance, source.",
    "Use an **importance threshold** to decide what gets saved."
  ],
  c:String.raw`class Memory(BaseModel):
    type: Literal["preference", "fact", "decision", "correction"]
    content: str
    importance: float = Field(ge=0, le=1)

class Extracted(BaseModel):
    memories: list[Memory]

out = extractor_llm.with_structured_output(Extracted).invoke(turn)
to_save = [m for m in out.memories if m.importance >= 0.6]`,
  f:String.raw`   conversation turn
          │
          ▼
   LLM extractor (schema)
          │
          ▼
   Useful in a future session?
   ├── no ──► discard
   ▼ yes
   Secret / sensitive?
   ├── yes ─► discard / redact
   ▼ no
   importance ≥ threshold?
   ├── no ──► discard
   ▼ yes
       STORE`
},
{ s:3, q:"How do you retrieve relevant memories for the current task?",
  lead:"**Hybrid retrieval**: filter by user and type with **metadata**, search by **semantic similarity**, then **rerank** using recency and importance.",
  p:[
    "**Embed the query**, then run a vector search for the top-k **within that user's namespace**.",
    "Combine with **keyword search (BM25)** for names and IDs.",
    "**Score = similarity + recency + importance.**",
    "Rerank and inject **only the top 3–5** into context.",
    "A **minimum similarity threshold** keeps irrelevant memories out."
  ],
  c:String.raw`SELECT content, importance, created_at,
       1 - (embedding <=> :q_emb) AS similarity
FROM memories
WHERE user_id = :uid
  AND superseded_by IS NULL
ORDER BY embedding <=> :q_emb
LIMIT 20;

-- then in Python:
-- score = 0.6*sim + 0.2*recency + 0.2*importance
-- keep top 5 where sim > 0.75`,
  f:String.raw`  current task / query
          │
          ▼
   embed query
          │
          ▼
  filter: user_id, type, active
          │
     ┌────┴─────┐
     ▼          ▼
  vector      keyword
  search      (BM25)
     └────┬─────┘
          ▼
  rerank: sim + recency + importance
          │
          ▼
  top 3–5 ──► system prompt`
},
{ s:3, q:"How do you prevent memory from becoming too large?",
  lead:"Memory needs a **lifecycle**: **dedupe, consolidate, expire and cap**, just like a cache.",
  p:[
    "**Dedupe on write**: search for similar memories first, and **update instead of insert**.",
    "**Consolidate** periodically: merge many small memories into one summary.",
    "**TTL / decay**: low-importance, unused memories expire.",
    "**Cap per user** and evict the lowest-scoring items.",
    "On the context side, only the **top-k get injected**, however large the store grows."
  ],
  f:String.raw`   new memory
       │
       ▼
   similar exists? ── yes ──► update it
       │ no
       ▼
     insert
       │
  ── nightly job ──────────────
       │
       ▼
   merge related → summary
   expire low-importance + unused
   cap per user (evict lowest)`
},
{ s:3, q:"How do you handle conflicting information in memory?",
  lead:"**Newer, explicit information wins**, but I keep the history. Each memory has a **timestamp and source**, so I **update rather than blindly append**.",
  p:[
    "On write, search for similar memories. An LLM decides: **ADD / UPDATE / DELETE / NOOP**.",
    "Mark the old memory as **superseded**, with `valid_from` / `valid_to`, rather than hard-deleting it.",
    "**Source priority**: what the user stated > the system of record > inferred.",
    "If it's **truly ambiguous**, ask the user."
  ],
  f:String.raw`  new: "I moved to Bangalore"
            │
            ▼
  find similar: "Lives in Pune" (2024)
            │
            ▼
   LLM decides operation
   ┌──────┬────────┬────────┬──────┐
  ADD   UPDATE  DELETE   NOOP
          │
          ▼
  old ──► superseded (valid_to=now)
  new ──► active  (source=user)`
},
{ s:3, q:"How do you distinguish conversation history from persistent memory?",
  lead:"**History** is the raw transcript of **one thread**. **Persistent memory** is the **distilled facts** that survive **across threads**.",
  p:[
    "**History**: keyed by `thread_id`, ordered, word for word, trimmed or summarised, short-lived.",
    "**Memory**: keyed by `user_id`, extracted, searchable, long-lived.",
    "History goes in as **messages**. Memory goes in as **context in the system prompt**.",
    "Different storage: **checkpointer** for history, **store / vector DB** for memory."
  ],
  f:String.raw`               History         Memory
  ─────────────────────────────────────────
  Scope        one thread      all threads
  Key          thread_id       user_id
  Form         raw messages    extracted facts
  Lifetime     session         long-term
  Access       sequential      semantic search
  Storage      checkpointer    store / vector DB
  In prompt    as messages     in system prompt`
},
{ s:3, q:"How would you implement memory using PostgreSQL and a vector database?",
  lead:"**Postgres is the source of truth** for structured data, and **vectors handle semantic search**. Often that's just **pgvector inside the same Postgres**.",
  p:[
    "**Threads and checkpoints** in Postgres via `PostgresSaver`.",
    "**Memories** table with metadata plus an **embedding column** and an HNSW index.",
    "**pgvector** keeps transactional and vector data **in one place**, which is simpler. Move to a dedicated vector DB (Qdrant, Pinecone) at very large scale.",
    "**Write path**: extract, embed, dedupe, insert. **Read path**: filter, vector search, rerank."
  ],
  c:String.raw`CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE memories (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       TEXT NOT NULL,
  type          TEXT,              -- preference | fact | episode
  content       TEXT NOT NULL,
  embedding     VECTOR(1536),
  importance    REAL,
  source        TEXT,
  created_at    TIMESTAMPTZ DEFAULT now(),
  superseded_by UUID
);

CREATE INDEX ON memories USING hnsw (embedding vector_cosine_ops);
CREATE INDEX ON memories (user_id);`,
  f:String.raw`  WRITE
  turn ──► extract ──► embed ──► dedupe
                                   │
                                   ▼
           ┌───────────────────────────┐
           │ PostgreSQL                │
           │  ├ checkpoints (threads)  │
           │  └ memories + pgvector    │
           └───────────────────────────┘
                                   ▲
  READ                             │
  query ──► embed ──► filter + ANN ┘
                        │
                        ▼
                 rerank ──► prompt`
},
{ s:3, q:"How do you manage memory across multiple agents?",
  lead:"**Shared memory with clear namespaces and ownership.** Some memory is global, some is private per agent, and **writes go through one controlled path**.",
  p:[
    "**Namespaces**: `(user_id, \"shared\")` and `(user_id, agent_name)`.",
    "Agents **read shared** memory and **write only to their own namespace**, or write through the supervisor.",
    "Pass **structured outputs** between agents, not full histories.",
    "Concurrent shared writes need **versioning / optimistic locking**.",
    "**Tag each memory** with the agent that wrote it, for traceability."
  ],
  f:String.raw`  ┌───────────────────────────────┐
  │   Shared memory (user_id)     │
  │ read: all  write: supervisor  │
  └──────┬──────────┬─────────────┘
         │          │
    ┌────┴───┐ ┌────┴───┐
    │Research│ │ Writer │
    │ agent  │ │ agent  │
    └────┬───┘ └────┬───┘
         ▼          ▼
    private     private
    namespace   namespace`
},

/* ───────────── 5. MULTI-AGENT ───────────── */
{ s:4, q:"How would you implement a supervisor-worker architecture?",
  lead:"A **supervisor LLM** receives the task, decides **which worker** handles the next step, gets the result back, and decides whether to **route again or finish**.",
  p:[
    "**Workers** are specialised agents, each with its own prompt and tools.",
    "The supervisor uses **structured output**: `{next: \"researcher\" | \"coder\" | \"FINISH\"}`.",
    "In LangGraph: a supervisor node, worker nodes, and **edges back to the supervisor**.",
    "**Limit the rounds** so it can't ping-pong forever."
  ],
  c:String.raw`class Route(BaseModel):
    next: Literal["researcher", "coder", "FINISH"]

def supervisor(state):
    r = llm.with_structured_output(Route).invoke(
        [SUPERVISOR_PROMPT, *state["messages"]])
    return {"next": r.next}

g.add_node("supervisor", supervisor)
g.add_node("researcher", researcher_agent)
g.add_node("coder", coder_agent)
g.add_conditional_edges("supervisor", lambda s: s["next"],
    {"researcher": "researcher", "coder": "coder", "FINISH": END})
g.add_edge("researcher", "supervisor")
g.add_edge("coder", "supervisor")`,
  f:String.raw`            task
             │
             ▼
      ┌────────────┐
 ┌───►│ Supervisor │───► FINISH ──► END
 │    └─────┬──────┘
 │      ┌───┴──────┐
 │      ▼          ▼
 │ ┌──────────┐ ┌───────┐
 │ │Researcher│ │ Coder │
 │ └────┬─────┘ └───┬───┘
 │      └─────┬─────┘
 └────────────┘  result`
},
{ s:4, q:"How do you route tasks between specialised agents?",
  lead:"Routing is a **classification problem**. I use **rules** for the obvious cases, an **LLM router with structured output** for the rest, and a **fallback route**.",
  p:[
    "**Rules / keywords first**: cheap and deterministic.",
    "An **LLM router** with enum output and **clear descriptions of each agent**.",
    "**Embedding similarity** routing when there are many categories.",
    "A **confidence threshold**: below it, send to a general agent or ask a clarifying question.",
    "Measure **routing accuracy** on a labelled set."
  ],
  f:String.raw`        request
           │
           ▼
   rule / keyword match? ── yes ──► agent
           │ no
           ▼
   LLM router (enum + confidence)
           │
     confidence ≥ 0.7?
     ├── yes ──► Billing / Tech / Sales
     └── no ───► general agent
                 or ask user`
},
{ s:4, q:"How do you pass structured outputs between agents?",
  lead:"Agents communicate through **typed contracts (Pydantic models)**, not free text, so the next agent gets **exactly the fields it expects**.",
  p:[
    "Use `with_structured_output(Model)` so the LLM output is **schema-validated**.",
    "**Validate at every handoff.** Failing early beats passing garbage downstream.",
    "**Version** the schemas once multiple teams depend on them.",
    "Pass **only what the next agent needs**, not the whole history."
  ],
  c:String.raw`class ResearchResult(BaseModel):
    summary: str
    key_points: list[str]
    sources: list[HttpUrl]
    confidence: float = Field(ge=0, le=1)

researcher = llm.with_structured_output(ResearchResult)
res = researcher.invoke(task)

writer_input = {"points": res.key_points,
                "sources": res.sources}
draft = writer.invoke(writer_input)`,
  f:String.raw`  ┌────────────┐
  │ Researcher │
  └─────┬──────┘
        │ ResearchResult (Pydantic)
        ▼
   validate schema ─✗─► retry researcher
        │✓
        ▼
  only needed fields
        │
        ▼
  ┌────────────┐
  │   Writer   │
  └────────────┘`
},
{ s:4, q:"How do you handle one agent producing an incorrect result?",
  lead:"I **validate at every handoff** with schema checks, rule checks and a **verifier step**. On failure I **retry with feedback, reroute or escalate**.",
  p:[
    "**Schema validation** catches format errors.",
    "**Business rules** catch logic errors: totals add up, required sources are present.",
    "An **LLM-as-judge / critic** checks quality.",
    "**Retry with the error message as feedback**, up to N times.",
    "Then **fall back** to a stronger model or a human.",
    "The key point: **fail at the boundary** so bad output never propagates."
  ],
  f:String.raw`   Agent A output
         │
         ▼
   schema valid? ─✗─┐
         │✓         │
   rules pass?  ─✗──┤
         │✓         │
   critic OK?   ─✗──┤
         │✓         ▼
         ▼    retry with feedback
    Agent B     (max 2)
                    │ still failing
                    ▼
             stronger model / human`
},
{ s:4, q:"How do you coordinate parallel agents?",
  lead:"**Fan-out, fan-in.** Split the task, run the agents **concurrently**, then **merge the results** in an aggregator step.",
  p:[
    "In LangGraph, the **Send API** does dynamic fan-out (map-reduce), and a **reducer** merges the results.",
    "In plain Python, use **asyncio.gather**.",
    "Set a **timeout per agent**. The aggregator can work with **partial results**.",
    "Only parallelise **independent** subtasks."
  ],
  c:String.raw`from langgraph.types import Send

class State(TypedDict):
    topics: list[str]
    results: Annotated[list, operator.add]   # merge

def fan_out(state):
    return [Send("worker", {"topic": t}) for t in state["topics"]]

g.add_conditional_edges("planner", fan_out, ["worker"])
g.add_edge("worker", "aggregator")`,
  f:String.raw`         planner
            │ split
   ┌────────┼────────┐
   ▼        ▼        ▼
 agent 1  agent 2  agent 3   (parallel)
   │        │        │
   └────────┼────────┘
            ▼  reducer merges
       aggregator
            │
            ▼
      final answer`
},
{ s:4, q:"How do you prevent multiple agents from modifying the same resource simultaneously?",
  lead:"The same way as any concurrent system: **locks, optimistic concurrency, or a single writer**.",
  p:[
    "**Optimistic locking**: a version column. `UPDATE ... WHERE version = x`, and retry on conflict.",
    "A **distributed lock** (Redis `SET NX` with a TTL) for critical sections.",
    "**Single-writer pattern**: agents **propose** changes, and one service **applies** them.",
    "A **queue per resource** to serialise writes.",
    "Plus **idempotency** so retries are safe."
  ],
  c:String.raw`-- optimistic locking
UPDATE documents
SET content = :new, version = version + 1
WHERE id = :id AND version = :expected_version;
-- 0 rows updated → someone else won → reload & retry

# distributed lock
if redis.set(f"lock:{doc_id}", agent_id, nx=True, ex=30):
    try:   update(doc_id)
    finally: redis.delete(f"lock:{doc_id}")`,
  f:String.raw`  Agent A ──┐          ┌── Agent B
            ▼          ▼
      read v=3      read v=3
            │          │
      write WHERE   write WHERE
        v=3 ✓         v=3 ✗ (now v=4)
            │          │
         v → 4      reload v=4
                       │
                    retry write ✓`
},
{ s:4, q:"How do you decide whether to use a multi-agent architecture or a single agent?",
  lead:"I **start with a single agent** and only split when there's a **clear reason**: too many tools, distinct domains, or work that can run in parallel.",
  p:[
    "**Single agent**: simpler, cheaper, easier to debug, lower latency.",
    "**Multi-agent** when one prompt can't handle all the tools (15–20+), domains need **different expertise or permissions**, subtasks can run **in parallel**, or contexts need to stay separate.",
    "The cost: **more LLM calls**, coordination errors, harder tracing.",
    "Rule: if **one agent with good tools and a good prompt works, don't add more**."
  ],
  f:String.raw`        new use case
             │
             ▼
     single agent works? ── yes ──► keep it
             │ no
             ▼
   why is it failing?
   ├── too many tools ────────► split by domain
   ├── different permissions ─► separate agents
   ├── parallel subtasks ─────► fan-out workers
   └── bad prompt / tools ────► fix those first`
},
{ s:4, q:"How do you manage shared state across agents?",
  lead:"**One typed shared state** as the source of truth, with **clear rules on which agent writes which keys**.",
  p:[
    "In LangGraph, a **shared graph state**. **Subgraphs** keep private state and map it to parent keys.",
    "**Reducers** make parallel writes merge safely.",
    "**Ownership**: each key has **one writer**.",
    "Persist it with a **checkpointer**, and keep large data **externalised**.",
    "Outside a graph, use **Redis/Postgres with versioning**."
  ],
  f:String.raw`  ┌─────────────────────────────────┐
  │ Shared State                    │
  │  messages   ← all (append)      │
  │  research   ← researcher only   │
  │  draft      ← writer only       │
  │  approved   ← reviewer only     │
  └──────┬──────────┬──────────┬────┘
         │          │          │
    Researcher   Writer    Reviewer
     (subgraph, own private state)
         │
         ▼
   checkpointer persists all`
},

/* ───────────── 6. EVALUATION & RELIABILITY ───────────── */
{ s:5, q:"How do you debug an agent that repeatedly selects the wrong tool?",
  lead:"I start with **traces** to see exactly what the model saw, then fix the cause. It's usually **unclear descriptions, overlapping tools or too many tools**.",
  p:[
    "Pull the failing **traces** (LangSmith / Langfuse) and check the prompt, the tool list and the args.",
    "Turn those cases into a **small eval set**.",
    "**Fix descriptions**: rename, add \"Use when / Do NOT use for\", remove overlap.",
    "**Reduce the tool count** or add a **router**.",
    "Add **few-shot examples** to the system prompt.",
    "Try a **stronger model** or lower temperature, then **re-run the evals** to confirm and prevent regressions."
  ],
  f:String.raw`  wrong tool reported
         │
         ▼
   open traces → what did LLM see?
         │
         ▼
   collect failing cases → eval set
         │
         ▼
   likely cause?
   ├── vague description ─► rewrite
   ├── overlapping tools ─► merge / clarify
   ├── too many tools ────► router / split
   └── hard reasoning ────► few-shot / bigger model
         │
         ▼
   re-run evals ──► accuracy ↑ ──► ship`
},
{ s:5, q:"How do you evaluate the quality of an agent's decisions?",
  lead:"I evaluate both the **final outcome** and the **trajectory**: did it get the right answer, and did it take **sensible steps** to get there?",
  p:[
    "A **golden dataset** of tasks with expected outcomes and expected tool sequences.",
    "**Outcome metrics**: task success, correctness, groundedness.",
    "**Trajectory metrics**: right tools, right order, no unnecessary steps, step count.",
    "Methods: **code checks** where possible, **LLM-as-judge with a rubric** otherwise, **human review** on a sample.",
    "Run in **CI** on every prompt or model change. Online, track **user feedback** and success rate."
  ],
  f:String.raw`  Golden dataset (input, expected)
            │
            ▼
       run agent
            │
     ┌──────┴───────┐
     ▼              ▼
  OUTCOME        TRAJECTORY
  correct?       right tools?
  grounded?      right order?
  complete?      extra steps?
     │              │
     └──────┬───────┘
            ▼
  code checks + LLM judge + human sample
            │
            ▼
    scores per version (CI)`
},
{ s:5, q:"How do you measure tool-selection accuracy?",
  lead:"A **labelled dataset** of queries with the expected tool. I run the agent, compare the chosen tool, and report **accuracy plus precision and recall per tool**.",
  p:[
    "Include **\"none\" cases** where no tool should be called.",
    "A **confusion matrix** shows which tools get mixed up.",
    "Also check **argument accuracy**: right tool but wrong args is still a failure.",
    "Track it **per version** of prompt, model and tools."
  ],
  c:String.raw`results = []
for case in dataset:
    resp = llm_with_tools.invoke(case["query"])
    chosen = resp.tool_calls[0]["name"] if resp.tool_calls else "none"
    results.append((case["expected_tool"], chosen))

acc = sum(e == c for e, c in results) / len(results)
print(f"accuracy: {acc:.1%}")

from sklearn.metrics import classification_report
print(classification_report(*zip(*results)))`,
  f:String.raw`  query             expected      chosen
  ─────────────────────────────────────────────
  "where's ORD-12"  order_status  order_status ✓
  "refund ORD-9"    refund        cancel       ✗
  "hi there"        none          none         ✓
            │
            ▼
   accuracy + per-tool precision/recall
            │
            ▼
   confusion matrix → refund vs cancel
   → fix those descriptions`
},
{ s:5, q:"How do you test an agent without making actual external API calls?",
  lead:"I **mock at two levels**: fake the **LLM responses** and mock the **tools**, so tests are **fast, free and deterministic**.",
  p:[
    "**Fake LLM**: `GenericFakeChatModel` or scripted responses that return predetermined tool calls.",
    "**Mock tools** with `unittest.mock` or pytest `monkeypatch`.",
    "For HTTP, use **respx / responses / VCR** to record and replay.",
    "**Dependency injection**: pass clients in rather than creating them inside functions.",
    "Then assert on **which tools were called, with which args**, and the final state."
  ],
  c:String.raw`from langchain_core.language_models import GenericFakeChatModel
from langchain_core.messages import AIMessage

fake_llm = GenericFakeChatModel(messages=iter([
    AIMessage(content="", tool_calls=[{
        "name": "get_order_status",
        "args": {"order_id": "ORD-1"}, "id": "1"}]),
    AIMessage(content="Your order is shipped."),
]))

def test_order_flow(monkeypatch):
    monkeypatch.setattr(db, "fetch_order",
                        lambda oid: {"status": "shipped"})
    app = build_graph(llm=fake_llm)
    out = app.invoke({"messages": [("user", "where is ORD-1?")]})
    assert "shipped" in out["messages"][-1].content`,
  f:String.raw`   test
     │
     ▼
  ┌──────────┐   scripted
  │ Fake LLM │◄── responses
  └────┬─────┘
       ▼
  ┌──────────┐   mocked
  │  Tools   │◄── return values
  └────┬─────┘
       ▼
  assert: tools called,
          args, final state

  no network · no cost · repeatable`
},
{ s:5, q:"How do you implement unit tests and integration tests for agents?",
  lead:"**Unit tests** for the deterministic parts, **integration tests** for the whole graph with mocks, and **evals** for the LLM behaviour.",
  p:[
    "**Unit**: each tool function, validators, **routing functions**, reducers, prompt formatting.",
    "**Integration**: run the full graph with a **fake LLM** and assert the path taken, the tools called and the final state.",
    "**Real-LLM evals**: a smaller set, run before release, asserting on **properties, not exact strings**.",
    "**CI**: unit and integration on every PR. Evals on every prompt or model change."
  ],
  f:String.raw`             ▲
            ╱ ╲       Real-LLM evals
           ╱   ╲      (few, slow, $)
          ╱─────╲
         ╱       ╲    Integration
        ╱  graph  ╲   (fake LLM + mocks)
       ╱───────────╲
      ╱             ╲   Unit
     ╱ tools, routes ╲  (many, fast)
    ╱   validators    ╲
   ─────────────────────`
},
{ s:5, q:"How do you trace every LLM call and tool execution?",
  lead:"I use a **tracing tool** (LangSmith, Langfuse or OpenTelemetry), so every run is a **trace** and every LLM call and tool call is a **span**.",
  p:[
    "Capture **inputs, outputs, model, tokens, cost, latency, errors**, and tool args and results.",
    "**Correlate** with run_id, thread_id and user_id.",
    "**LangSmith** is automatic for LangChain/LangGraph: just set env vars.",
    "Use a **@traceable / @observe** decorator for custom functions.",
    "**Redact PII** before export."
  ],
  c:String.raw`# LangSmith: auto-tracing for LangChain / LangGraph
# LANGSMITH_TRACING=true
# LANGSMITH_API_KEY=...

from langsmith import traceable

@traceable(run_type="tool", name="fetch_order")
def fetch_order(order_id: str):
    return db.fetch_order(order_id)`,
  f:String.raw`  Trace  run_id=abc  user=42   3.8s  $0.012
  │
  ├─ LLM  gpt-4o         1.2s  820 tok
  │   └─ tool_call: search_orders
  ├─ TOOL search_orders  0.4s  ✓
  ├─ LLM  gpt-4o         1.1s  950 tok
  │   └─ tool_call: refund
  ├─ TOOL refund         0.9s  ✗ timeout
  ├─ TOOL refund (retry) 0.3s  ✓
  └─ LLM  gpt-4o         0.6s  final answer`
},
{ s:5, q:"How do you handle partial failures in multi-step workflows?",
  lead:"**Checkpoint after each step**, **retry only the failed step**, and design the workflow so **completed steps don't re-run**.",
  p:[
    "**Classify the error**: transient means retry with backoff. Permanent means fallback or stop.",
    "**Checkpoints** let a resume start from the failed step.",
    "**Idempotent steps** make re-runs safe.",
    "**Saga / compensation**: if a later step fails, undo the side effects of earlier steps.",
    "Return **partial results with a clear status**, not a silent failure."
  ],
  f:String.raw`  Step 1 ✓ ─► Step 2 ✓ ─► Step 3 ✗
                              │
                         error type?
                    ┌─────────┴─────────┐
                transient           permanent
                    │                   │
             retry w/ backoff     fallback tool?
                    │             ├─ yes ─► continue
                    ▼             └─ no
             resume from               │
             checkpoint (step 3)       ▼
                              compensate step 2, 1
                              return partial + status`
},
{ s:5, q:"How do you implement fallback models and fallback tools?",
  lead:"An **ordered chain**: if the primary fails or times out, **try the next one**. That applies to both models and tools.",
  p:[
    "**Triggers**: errors, timeouts, rate limits, validation failures.",
    "**Models**: primary (GPT-4o), then another provider (Claude), then a smaller model.",
    "**Tools**: primary API, then a secondary API, then **cache**, then a graceful message.",
    "**Log every fallback**, and alert if the fallback rate rises."
  ],
  c:String.raw`primary   = ChatOpenAI(model="gpt-4o", timeout=20, max_retries=1)
secondary = ChatAnthropic(model="claude-sonnet-5-6", timeout=20)
cheap     = ChatOpenAI(model="gpt-4o-mini")

llm = primary.with_fallbacks([secondary, cheap])

def get_price(sku):
    for source in (pricing_api, backup_api, price_cache):
        try:
            return source(sku)
        except Exception as e:
            log.warning("fallback", source=source.__name__, err=e)
    return {"error": "Price unavailable right now"}`,
  f:String.raw`  MODEL CHAIN
  primary ──✗──► secondary ──✗──► small model
     │✓             │✓               │✓
     └──────────────┴────────────────┴──► answer

  TOOL CHAIN
  main API ─✗─► backup API ─✗─► cache ─✗─► graceful msg

  every ✗ → logged + counted`
},
{ s:5, q:"How do you detect hallucinations in intermediate agent outputs?",
  lead:"I check intermediate outputs **against their sources**: schema validation, **grounding checks** against tool results, and **verifier steps** for key claims.",
  p:[
    "**Structured outputs + validation**: IDs and values must **actually exist in the tool data**.",
    "**Groundedness check**: is each claim supported by the retrieved context? Use an LLM judge or NLI model.",
    "**Cross-check with the system of record**: an invented order ID fails the lookup.",
    "Ask the model to **cite sources** or tool-call IDs.",
    "**Self-consistency**: sample several times. Disagreement means low confidence."
  ],
  f:String.raw`  intermediate output
          │
          ▼
  IDs / values exist in tool data? ─✗─┐
          │✓                          │
          ▼                           │
  claims supported by context?  ───✗──┤
  (LLM judge / NLI)                   │
          │✓                          │
          ▼                           ▼
     pass to next step        flag → retry with
                              "only use given data"
                              or escalate`
},
{ s:5, q:"How do you make agent workflows deterministic and reproducible where possible?",
  lead:"LLMs aren't fully deterministic, so I **push determinism into the code around them** and **record everything** needed to replay a run.",
  p:[
    "**Temperature 0**, a **seed** where supported, and a **pinned model version** (a snapshot, not an alias).",
    "**Structured outputs** to reduce variation.",
    "Keep logic **in code**: routing rules, validation, calculations.",
    "**Version prompts and tools** like code.",
    "**Log full inputs and outputs**, and checkpoint state, so any step can be **replayed**.",
    "**Cache LLM responses** for tests."
  ],
  f:String.raw`  ┌───────────────────────────────┐
  │ LLM (non-deterministic core)  │
  │  temp 0 · seed · pinned model │
  └───────────────┬───────────────┘
                  │ wrapped by
  ┌───────────────┴───────────────┐
  │ Deterministic code            │
  │  routing · validation · math  │
  │  versioned prompts & tools    │
  └───────────────┬───────────────┘
                  ▼
  full logs + checkpoints ──► replay any run`
},

/* ───────────── 7. PRODUCTION & SCALE ───────────── */
{ s:6, q:"How would you deploy an agentic application using FastAPI?",
  lead:"FastAPI is the **API layer**: async endpoints that call the compiled graph, **stream** responses, and keep state in **Postgres**. It's containerised and deployed behind a load balancer.",
  p:[
    "**Async endpoints** with `ainvoke` / `astream`.",
    "**Streaming** with SSE, so users see tokens and steps live.",
    "A **Postgres checkpointer**, plus auth and rate limiting.",
    "**Docker + uvicorn**, deployed to Cloud Run / Kubernetes with **health checks**.",
    "**Long tasks** go to a background queue."
  ],
  c:String.raw`app = FastAPI()

class ChatRequest(BaseModel):
    thread_id: str
    message: str

@app.post("/chat")
async def chat(req: ChatRequest, user=Depends(auth)):
    cfg = {"configurable": {"thread_id": req.thread_id}}
    out = await graph.ainvoke(
        {"messages": [("user", req.message)]}, cfg)
    return {"answer": out["messages"][-1].content}

@app.post("/chat/stream")
async def stream(req: ChatRequest, user=Depends(auth)):
    cfg = {"configurable": {"thread_id": req.thread_id}}
    async def gen():
        async for chunk, _ in graph.astream(
                {"messages": [("user", req.message)]}, cfg,
                stream_mode="messages"):
            yield f"data: {chunk.content}\n\n"
    return StreamingResponse(gen(), media_type="text/event-stream")`,
  f:String.raw`  Client
    │ HTTPS
    ▼
  Load balancer
    │
    ▼
  ┌──────────────────────┐
  │ FastAPI (Docker)     │ × N replicas
  │  auth · rate limit   │
  │  /chat  /stream      │
  └──┬─────────┬─────────┘
     │         │
     ▼         ▼
  LangGraph   Queue ──► workers
     │                (long tasks)
     ▼
  Postgres (checkpoints, memory)
  LLM APIs · Tools`
},
{ s:6, q:"How do you manage concurrent agent requests?",
  lead:"**Async all the way down**, **stateless workers**, and **limits** on how much any one user or provider can consume.",
  p:[
    "`async def` plus **async clients**, so one worker handles many I/O-bound requests.",
    "**Multiple replicas** behind a load balancer.",
    "State in **Postgres/Redis** keyed by thread_id, **never in process memory**.",
    "**Semaphores** for provider rate limits, plus **per-user rate limits**.",
    "Two requests on the **same thread** at once need a **lock per thread_id**."
  ],
  c:String.raw`LLM_SEM = asyncio.Semaphore(50)       # provider limit

async def call_llm(msgs):
    async with LLM_SEM:
        return await client.chat.completions.create(...)

async def handle(thread_id, msg):
    async with redis_lock(f"thread:{thread_id}", timeout=120):
        return await graph.ainvoke(..., cfg)`,
  f:String.raw`  req1 req2 req3 ... reqN
     │    │    │       │
     ▼    ▼    ▼       ▼
  ┌─────────────────────────┐
  │ async FastAPI replicas  │
  └───┬────────────┬────────┘
      │            │
  per-user     per-thread
  rate limit   lock (Redis)
      │            │
      └─────┬──────┘
            ▼
   semaphore → LLM provider
            │
   state ◄─► Postgres / Redis`
},
{ s:6, q:"How do you execute long-running agent tasks asynchronously?",
  lead:"Don't hold the HTTP request open. **Accept the job, return a job ID**, process it in a **background worker**, and let the client **poll or get notified**.",
  p:[
    "**Queue**: Celery / RQ / Arq with Redis, or Cloud Tasks / Pub/Sub.",
    "**Status in the DB**: queued → running → waiting_approval → done / failed.",
    "The client **polls** `GET /jobs/{id}`, or uses **SSE / WebSocket**, or receives a **webhook**.",
    "**Checkpointing** means a worker crash resumes instead of restarting.",
    "FastAPI **BackgroundTasks** is only for small jobs. It's **not durable**."
  ],
  c:String.raw`@app.post("/jobs", status_code=202)
async def create_job(req: TaskRequest):
    job_id = str(uuid4())
    await db.insert_job(job_id, status="queued")
    run_agent_task.delay(job_id, req.model_dump())   # Celery
    return {"job_id": job_id}

@app.get("/jobs/{job_id}")
async def job_status(job_id: str):
    return await db.get_job(job_id)

@celery.task(bind=True, max_retries=3)
def run_agent_task(self, job_id, payload):
    db.update(job_id, status="running")
    cfg = {"configurable": {"thread_id": job_id}}
    out = graph.invoke(payload, cfg)
    db.update(job_id, status="done", result=out)`,
  f:String.raw`  Client ── POST /jobs ──► API
     ▲                     │
     │  202 {job_id}       │ enqueue
     │                     ▼
     │                 Redis queue
     │                     │
     │                     ▼
     │                 Worker(s)
     │                  │  run graph
     │                  │  checkpoint each step
     │                  ▼
     │              DB: status/result
     │                  │
     └── GET /jobs/id ◄─┘  (or SSE / webhook)`
},
{ s:6, q:"How do you persist agent state when the application restarts?",
  lead:"State lives **outside the process**. A **Postgres checkpointer** saves every step, so after a restart I just **reload by thread_id and continue**.",
  p:[
    "**Never use in-memory state** in production.",
    "**PostgresSaver / Redis saver** for graph state. Job status lives in the DB.",
    "**On startup**: find runs stuck in 'running' and **re-queue** them.",
    "**Idempotent nodes**, so re-running the last step is safe.",
    "**Graceful shutdown**: on SIGTERM, finish or checkpoint the current step."
  ],
  f:String.raw`  running ──► step 3 checkpointed
                │
           ✗ pod restarts
                │
                ▼
  startup: SELECT jobs WHERE status='running'
                │
                ▼
          re-queue each job
                │
                ▼
  graph.invoke(None, thread_id)
                │
                ▼
  continues from step 4 ✓`
},
{ s:6, q:"How do you manage token usage and cost across multiple agent executions?",
  lead:"**Measure per call**, **attribute per user and feature**, then cut cost with **model routing, caching and smaller contexts**.",
  p:[
    "Log **usage tokens** from every response, compute the cost, and **tag by user / tenant / feature**.",
    "**Budgets**: a token cap per run and a daily quota per user. **Stop** when exceeded.",
    "**Cheaper models** for simple steps.",
    "**Prompt caching** (stable prefix) and **response caching**.",
    "**Trim context**: summarise history, shorten tool outputs.",
    "**Dashboards and alerts** on cost per request."
  ],
  c:String.raw`PRICE = {"gpt-4o": (2.5, 10.0), "gpt-4o-mini": (0.15, 0.6)}  # $/1M

def track(resp, model, run):
    u = resp.usage
    p_in, p_out = PRICE[model]
    cost = (u.prompt_tokens * p_in + u.completion_tokens * p_out) / 1e6
    run.tokens += u.total_tokens
    run.cost += cost
    metrics.log(user=run.user, feature=run.feature,
                model=model, tokens=u.total_tokens, cost=cost)
    if run.tokens > run.budget:
        raise BudgetExceeded(run.id)`,
  f:String.raw`  every LLM call
       │
       ▼
  log tokens + cost
  (user, feature, model)
       │
       ▼
  run budget exceeded? ── yes ──► stop + partial
       │ no
       ▼
  dashboards / alerts

  REDUCE COST
  ├ small model for simple steps
  ├ prompt + response caching
  ├ shorter context / tool output
  └ fewer agent steps`
},
{ s:6, q:"How do you implement caching in an agentic application?",
  lead:"I cache at **multiple layers**: the provider's **prompt cache**, **exact and semantic response caches**, **tool results** and **embeddings**.",
  p:[
    "**Prompt caching**: put the static system prompt and tools **first**, so the prefix gets reused.",
    "**Exact cache**: hash(model + prompt + params) → Redis.",
    "**Semantic cache**: similar queries matched by embedding, with a **high threshold**.",
    "**Tool cache** with a **TTL that matches how fresh the data must be**.",
    "**Embedding cache**, so the same text is never embedded twice.",
    "**Don't share** user-specific or time-sensitive answers across users."
  ],
  f:String.raw`  request
     │
     ▼
  exact cache hit? ─────────── yes ──► return
     │ no
     ▼
  semantic cache (sim > 0.95)? ─ yes ─► return
     │ no
     ▼
  LLM call  (prompt-cached prefix)
     │
     ├─► tool call ─► tool cache (TTL)? ─► hit/miss
     │
     ▼
  store response ──► return`
},
{ s:6, q:"How do you monitor latency across LLM calls and tool calls?",
  lead:"Every LLM call and tool call is a **timed span inside a trace**, so I can see **exactly where the time goes** and track **p50 / p95 / p99**.",
  p:[
    "**OpenTelemetry / LangSmith / Langfuse** spans.",
    "Metrics: **total latency, time-to-first-token**, per model, per tool, **step count**.",
    "**Percentiles, not averages**. The average hides the slow tail.",
    "**Dashboards** (Grafana / Datadog) with **alerts on the p95 SLO**.",
    "Usual fixes: **parallel tools, smaller model, streaming, caching, fewer steps**."
  ],
  f:String.raw`  request  ──────────────────────── 4.2s
  ├─ LLM plan      ████████        1.4s
  ├─ tool search   ███             0.5s
  ├─ tool db       ██              0.3s
  ├─ LLM answer    ██████████      1.8s  ← hot spot
  └─ overhead      █               0.2s

  dashboard: p50 2.1s · p95 4.8s · p99 7.9s
  alert if p95 > 5s`
},
{ s:6, q:"How would you scale an agentic application from 100 to 100,000 users?",
  lead:"Make the app **stateless and async**, move **state and long work out of the request path**, and then manage the real bottleneck, which is **LLM rate limits and cost**.",
  p:[
    "**Stateless FastAPI containers** with **autoscaling** (Cloud Run / Kubernetes).",
    "**State**: managed Postgres with **connection pooling** (PgBouncer) and read replicas, plus **Redis**.",
    "**Queues + workers** for long tasks, with workers **scaled on queue depth**.",
    "**LLM capacity**: higher quotas, **multiple providers and regions**, load balancing, fallbacks.",
    "**Cost**: caching, model routing, token budgets.",
    "**Per-tenant rate limiting**, observability, and **load testing** before launch."
  ],
  f:String.raw`  Users (100k)
      │
      ▼
  CDN / LB + rate limit per tenant
      │
      ▼
  ┌──────────────────────────┐
  │ FastAPI pods (autoscale) │ stateless
  └───┬─────────┬────────────┘
      │         │
      ▼         ▼
   Redis      Queue ──► Workers (scale on depth)
  (cache,                 │
   locks)                 ▼
      │          ┌────────────────┐
      ▼          │ LLM gateway    │
  Postgres       │ multi-provider │
  (pooled,       │ fallback, quota│
   replicas)     └────────────────┘
      │
  Tracing · metrics · cost dashboards`
},

/* ───────────── 8. HANDS-ON BUILDS ───────────── */
{ s:7, q:"Build a Python agent that uses three tools and selects the appropriate one.",
  lead:"Three tools with **clear, non-overlapping descriptions**, bound to the model, and a standard **tool loop**. The model **picks** the tool, and my code **executes** it.",
  p:[
    "Each docstring says **what the tool does and when to use it**. That's what drives the selection.",
    "**temperature=0** keeps the choice consistent.",
    "A **registry dict** maps the name to the tool, plus a **step limit**.",
    "The calculator uses **numexpr, never eval()**, so it's safe from code injection.",
    "I test with **one query per tool plus a no-tool query** to check it doesn't over-call."
  ],
  c:String.raw`from langchain_core.tools import tool
from langchain_core.messages import HumanMessage, ToolMessage
from langchain_openai import ChatOpenAI
import numexpr

@tool
def calculator(expression: str) -> str:
    """Evaluate a math expression. Use for any arithmetic."""
    return str(numexpr.evaluate(expression))

@tool
def get_weather(city: str) -> str:
    """Current weather for a city. Use only for weather questions."""
    return weather_api.current(city)

@tool
def get_order(order_id: str) -> dict:
    """Look up a customer order by ID, e.g. ORD-1234."""
    return db.fetch_order(order_id)

TOOLS = {t.name: t for t in [calculator, get_weather, get_order]}
llm = ChatOpenAI(model="gpt-4o", temperature=0).bind_tools(list(TOOLS.values()))

def run(query, max_steps=5):
    msgs = [HumanMessage(query)]
    for _ in range(max_steps):
        ai = llm.invoke(msgs)
        msgs.append(ai)
        if not ai.tool_calls:
            return ai.content
        for tc in ai.tool_calls:
            out = TOOLS[tc["name"]].invoke(tc["args"])
            msgs.append(ToolMessage(str(out), tool_call_id=tc["id"]))
    return "Step limit reached"`,
  f:String.raw`            user query
                │
                ▼
   ┌──────────────────────────┐
   │ LLM + 3 tool schemas     │◄──────┐
   └────────────┬─────────────┘       │
                │ picks one           │
   ┌──────────┬─┴────────┬────────┐   │
   ▼          ▼          ▼        ▼   │
calculator  weather   get_order  none │
   │          │          │        │   │
   └──────────┴────┬─────┘        │   │
                   ▼              │   │
          ToolMessage(result) ────┼───┘
                                  ▼
                            final answer`
},
{ s:7, q:"Build an agent that searches, evaluates and summarises information.",
  lead:"Four nodes in LangGraph: **search → evaluate → (rewrite and search again) → summarise**. The evaluate step **filters out irrelevant results** before anything gets summarised.",
  p:[
    "**Search** gets the top-k results.",
    "**Evaluate** uses structured output to keep **only the docs that actually answer the question**.",
    "If there aren't enough good docs, **rewrite the query** and search again, **max 3 attempts**.",
    "**Summarise** uses only the kept sources, **with citations**. That keeps it grounded.",
    "It's a self-correcting loop with a hard stop."
  ],
  c:String.raw`class State(TypedDict):
    question: str
    query: str
    docs: list[dict]
    attempts: int
    answer: str

class Grade(BaseModel):
    relevant: list[int]          # indexes of useful docs

def search(s):
    return {"docs": web_search(s["query"], k=5),
            "attempts": s["attempts"] + 1}

def evaluate(s):
    g = llm.with_structured_output(Grade).invoke(
        f"Question: {s['question']}\nDocs: {s['docs']}\n"
        "Return indexes of docs that actually answer it.")
    return {"docs": [s["docs"][i] for i in g.relevant]}

def route(s):
    if len(s["docs"]) >= 2 or s["attempts"] >= 3:
        return "summarise"
    return "rewrite"

def rewrite(s):
    q = llm.invoke(f"Rewrite as a better search query: {s['question']}")
    return {"query": q.content}

def summarise(s):
    a = llm.invoke("Answer using ONLY these sources, cite [n].\n"
                   f"Sources: {s['docs']}\nQuestion: {s['question']}")
    return {"answer": a.content}

g = StateGraph(State)
for name, fn in [("search", search), ("evaluate", evaluate),
                 ("rewrite", rewrite), ("summarise", summarise)]:
    g.add_node(name, fn)
g.add_edge(START, "search")
g.add_edge("search", "evaluate")
g.add_conditional_edges("evaluate", route, ["rewrite", "summarise"])
g.add_edge("rewrite", "search")
g.add_edge("summarise", END)
app = g.compile()

app.invoke({"question": q, "query": q, "attempts": 0})`,
  f:String.raw`       question
          │
          ▼
     ┌─────────┐
 ┌──►│ search  │
 │   └────┬────┘
 │        ▼
 │   ┌──────────┐
 │   │ evaluate │  keep relevant docs
 │   └────┬─────┘
 │        │
 │  ≥ 2 good docs or 3 attempts?
 │   ├── yes ──► ┌───────────┐
 │   │           │ summarise │ + citations
 │   ▼ no        └─────┬─────┘
 │ ┌─────────┐         ▼
 │ │ rewrite │        END
 │ └────┬────┘
 └──────┘`
},
{ s:7, q:"Build a LangGraph workflow with conditional routing.",
  lead:"A **classify node** labels the intent with structured output, then a **conditional edge** sends the request to the matching specialist node.",
  p:[
    "The classifier returns a **Literal enum**, so the route can only be a valid node.",
    "The routing function is a **one-line lambda** that reads `intent` from state.",
    "Each branch is an **independent node**: its own prompt, its own tools.",
    "There's always a **general fallback branch** for anything unclear.",
    "Easy to extend: **add a node and one mapping entry**."
  ],
  c:String.raw`from typing import Annotated, Literal, TypedDict
from langgraph.graph import StateGraph, START, END
from langgraph.graph.message import add_messages

class State(TypedDict):
    messages: Annotated[list, add_messages]
    intent: str

class Intent(BaseModel):
    intent: Literal["billing", "technical", "general"]

def classify(s):
    r = llm.with_structured_output(Intent).invoke(s["messages"])
    return {"intent": r.intent}

def billing(s):   return {"messages": [billing_llm.invoke(s["messages"])]}
def technical(s): return {"messages": [tech_llm.invoke(s["messages"])]}
def general(s):   return {"messages": [llm.invoke(s["messages"])]}

g = StateGraph(State)
g.add_node("classify", classify)
g.add_node("billing", billing)
g.add_node("technical", technical)
g.add_node("general", general)

g.add_edge(START, "classify")
g.add_conditional_edges("classify", lambda s: s["intent"],
    {"billing": "billing", "technical": "technical", "general": "general"})
for n in ["billing", "technical", "general"]:
    g.add_edge(n, END)

app = g.compile()
app.invoke({"messages": [("user", "I was charged twice")]})`,
  f:String.raw`          START
            │
            ▼
      ┌──────────┐
      │ classify │  structured output
      └────┬─────┘  Literal[...]
           │  s["intent"]
   ┌───────┼──────────┐
   ▼       ▼          ▼
billing technical  general
   │       │          │
   └───────┼──────────┘
           ▼
          END`
},
{ s:7, q:"Implement an agent that resumes after an API failure.",
  lead:"Two layers: a **retry policy** on the node for short glitches, and a **Postgres checkpointer** for longer outages, so I **resume from the last good step** instead of starting over.",
  p:[
    "**RetryPolicy** retries the failing node with backoff, which covers blips and 429s.",
    "If it still fails, the error is raised, but **every completed step is already checkpointed**.",
    "Later, `invoke(None, cfg)` with the **same thread_id** continues from the failed node.",
    "**Completed steps don't re-run**, so I don't pay for those LLM calls again.",
    "The failing node must be **idempotent**, because it runs again."
  ],
  c:String.raw`from langgraph.checkpoint.postgres import PostgresSaver
from langgraph.types import RetryPolicy

def fetch_data(s):
    return {"data": external_api.get(s["query"])}      # may fail

def analyse(s):
    return {"report": llm.invoke(f"Analyse: {s['data']}").content}

g = StateGraph(State)
g.add_node("fetch", fetch_data,
           retry_policy=RetryPolicy(max_attempts=3, initial_interval=1.0))
g.add_node("analyse", analyse)
g.add_edge(START, "fetch")
g.add_edge("fetch", "analyse")
g.add_edge("analyse", END)

with PostgresSaver.from_conn_string(DB_URL) as saver:
    saver.setup()
    app = g.compile(checkpointer=saver)
    cfg = {"configurable": {"thread_id": "job-42"}}

    try:
        app.invoke({"query": "Q3 sales"}, cfg)
    except Exception:
        log.exception("run failed - will resume")

    # later: API is back, or after a restart
    app.invoke(None, cfg)        # continues from last good step`,
  f:String.raw`  START
    │
    ▼
  fetch ──✗ (API down)
    │
    ├─ RetryPolicy: 1s → 2s → 4s
    │     ├─ success ──► continue
    │     └─ still failing
    │            │
    │            ▼
    │     raise · state checkpointed
    │
    ── API back / restart ──
    │
    ▼
  invoke(None, thread_id)
    │
    ▼
  fetch ✓ ──► analyse ✓ ──► END
  (earlier steps not re-run)`
},
{ s:7, q:"Build an agent with persistent conversation memory.",
  lead:"Two stores: a **checkpointer** keeps each thread's messages, and a **long-term Store** keeps user facts **across threads**. Both are in Postgres, so they survive restarts.",
  p:[
    "`thread_id` gives **this conversation's** history through the checkpointer.",
    "`user_id` namespaces the **long-term memories** in the Store.",
    "Before answering, **semantic search** pulls the relevant facts and puts them in the system prompt.",
    "After answering, an **extractor** saves new facts worth keeping.",
    "A new thread for the same user **still knows their preferences**."
  ],
  c:String.raw`from langgraph.graph import StateGraph, MessagesState, START, END
from langgraph.store.base import BaseStore
from langgraph.store.postgres import PostgresStore
from langgraph.checkpoint.postgres import PostgresSaver

def chat(state: MessagesState, config, *, store: BaseStore):
    uid = config["configurable"]["user_id"]
    mems = store.search(("memories", uid),
                        query=state["messages"][-1].content, limit=5)
    facts = "\n".join(m.value["text"] for m in mems)
    reply = llm.invoke([SystemMessage(f"Known about user:\n{facts}"),
                        *state["messages"]])
    return {"messages": [reply]}

def remember(state: MessagesState, config, *, store: BaseStore):
    uid = config["configurable"]["user_id"]
    fact = extractor.invoke(state["messages"][-2:])   # "" if nothing new
    if fact:
        store.put(("memories", uid), str(uuid4()), {"text": fact})
    return {}

g = StateGraph(MessagesState)
g.add_node("chat", chat)
g.add_node("remember", remember)
g.add_edge(START, "chat")
g.add_edge("chat", "remember")
g.add_edge("remember", END)

app = g.compile(
    checkpointer=PostgresSaver(conn),                    # per thread
    store=PostgresStore(conn, index={                    # per user
        "dims": 1536, "embed": "openai:text-embedding-3-small"}))

cfg = {"configurable": {"thread_id": "t1", "user_id": "u42"}}
app.invoke({"messages": [("user", "I'm vegetarian")]}, cfg)`,
  f:String.raw`  message (thread_id, user_id)
            │
            ▼
  ┌──────────────────┐   search
  │      chat        │◄── Store ("memories", user_id)
  │ facts + history  │◄── Checkpointer (thread_id)
  └────────┬─────────┘
           ▼
  ┌──────────────────┐   put new fact
  │    remember      │──► Store
  └────────┬─────────┘
           ▼
          END

  new thread, same user
  → still remembers "vegetarian"`
},
{ s:7, q:"Implement two agents that collaborate on a task.",
  lead:"A **writer–reviewer loop**: the writer drafts, the reviewer approves or returns **structured feedback**, and the writer revises, with a **round limit**.",
  p:[
    "Each agent has its **own prompt** (and can use its own model).",
    "The reviewer returns **structured output**: `approved` plus `feedback`.",
    "They communicate through **shared state**, not by reading each other's chat.",
    "The writer sees the **previous draft and the specific feedback**.",
    "Stop on **approval or after 3 rounds**."
  ],
  c:String.raw`class State(TypedDict):
    task: str
    draft: str
    feedback: str
    rounds: int

class Review(BaseModel):
    approved: bool
    feedback: str

def writer(s):
    prompt = f"Task: {s['task']}"
    if s["feedback"]:
        prompt += (f"\nPrevious draft:\n{s['draft']}"
                   f"\nFix this feedback:\n{s['feedback']}")
    return {"draft": writer_llm.invoke(prompt).content,
            "rounds": s["rounds"] + 1}

def reviewer(s):
    r = reviewer_llm.with_structured_output(Review).invoke(
        f"Review against the task '{s['task']}':\n{s['draft']}")
    return {"feedback": "" if r.approved else r.feedback}

def route(s):
    if not s["feedback"] or s["rounds"] >= 3:
        return END
    return "writer"

g = StateGraph(State)
g.add_node("writer", writer)
g.add_node("reviewer", reviewer)
g.add_edge(START, "writer")
g.add_edge("writer", "reviewer")
g.add_conditional_edges("reviewer", route, ["writer", END])
app = g.compile()

app.invoke({"task": "Release note for v2.1",
            "draft": "", "feedback": "", "rounds": 0})`,
  f:String.raw`        task
          │
          ▼
    ┌──────────┐
┌──►│  Writer  │  draft (+ fix feedback)
│   └────┬─────┘
│        ▼
│   ┌──────────┐
│   │ Reviewer │  {approved, feedback}
│   └────┬─────┘
│        │
│  approved or rounds ≥ 3?
│   ├── yes ──► END (final draft)
│   ▼ no
└── feedback in shared state`
},
{ s:7, q:"Build a human approval mechanism before executing a sensitive tool.",
  lead:"Inside the tool node, any **sensitive tool call** triggers **interrupt()**. The graph pauses and checkpoints, a human **approves, edits or rejects**, and I resume with **Command(resume=...)**.",
  p:[
    "A **SENSITIVE set** defines which tools need approval. Safe tools run automatically.",
    "The interrupt payload shows the human the **exact tool and arguments**.",
    "**Reject** sends a tool message back so the model can tell the user. **Edit** swaps in the corrected args.",
    "On resume, the node **re-runs from the top**, so tools before the interrupt must be **idempotent**.",
    "This needs a **checkpointer**, because approval can take hours."
  ],
  c:String.raw`from langgraph.types import interrupt, Command
from langchain_core.messages import ToolMessage

SENSITIVE = {"send_email", "issue_refund"}

def tools_node(state):
    results = []
    for tc in state["messages"][-1].tool_calls:
        if tc["name"] in SENSITIVE:
            decision = interrupt({"tool": tc["name"], "args": tc["args"]})
            if decision["action"] == "reject":
                results.append(ToolMessage("Rejected by human.",
                                           tool_call_id=tc["id"]))
                continue
            if decision["action"] == "edit":
                tc["args"] = decision["args"]
        out = TOOLS[tc["name"]].invoke(tc["args"])
        results.append(ToolMessage(str(out), tool_call_id=tc["id"]))
    return {"messages": results}

app = g.compile(checkpointer=PostgresSaver(conn))
cfg = {"configurable": {"thread_id": "t-7"}}

out = app.invoke({"messages": [("user", "Refund ORD-9")]}, cfg)
print(out["__interrupt__"])          # show tool + args to approver

# approver clicks a button in the UI:
app.invoke(Command(resume={"action": "approve"}), cfg)`,
  f:String.raw`  LLM: issue_refund(ORD-9, 500)
            │
            ▼
     in SENSITIVE? ── no ──► execute
            │ yes
            ▼
  ┌────────────────────┐
  │    interrupt()     │──► checkpoint
  └─────────┬──────────┘    UI shows tool+args
            │
   ┌────────┼─────────┐
   ▼        ▼         ▼
approve    edit     reject
   │        │         │
execute  execute   ToolMessage
          new args  "Rejected"
   └────────┴─────────┘
            ▼
     back to LLM → reply`
},
{ s:7, q:"Debug an agent that repeatedly calls the same tool.",
  lead:"First I **open the trace** and look at what the model received after the first call. The cause is almost always a **missing or unclear tool result**. Then I fix that and add a **loop guard**.",
  p:[
    "Cause 1: the result **wasn't appended**, or has the **wrong tool_call_id**, so the model thinks the tool never ran.",
    "Cause 2: an **empty or vague result** (`[]`, `null`), so the model retries hoping for better.",
    "Cause 3: an **unclear error message**, so the model retries with the same args.",
    "Cause 4: the prompt **never says when to stop**.",
    "Fix: return **explicit results** (\"No orders found, do not search again\"), add a **repeat detector**, and add a **regression test**."
  ],
  c:String.raw`from collections import Counter

def detect_loop(messages, limit=2):
    calls = [(tc["name"], json.dumps(tc["args"], sort_keys=True))
             for m in messages if getattr(m, "tool_calls", None)
             for tc in m.tool_calls]
    return any(n > limit for n in Counter(calls).values())

def route(state):
    if detect_loop(state["messages"]):
        return "finalize"                    # break out gracefully
    return "tools" if state["messages"][-1].tool_calls else END

# Fix the usual root cause: vague tool output
@tool
def search_orders(customer_id: str) -> str:
    """Find orders for a customer."""
    rows = db.orders(customer_id)
    if not rows:
        return ("No orders found for this customer. "
                "Do not search again; tell the user.")
    return json.dumps(rows[:10])`,
  f:String.raw`  same tool called again and again
            │
            ▼
   open trace: 2nd LLM call input
            │
            ▼
   tool result present + right id?
    ├── no ──► fix message appending
    ▼ yes
   result empty / vague?
    ├── yes ─► explicit "not found,
    │          don't retry" output
    ▼ no
   error unclear?
    ├── yes ─► actionable error text
    ▼ no
   prompt: add stop condition
            │
            ▼
   + loop guard + regression test`
},
{ s:7, q:"Build an agent that executes independent tools in parallel.",
  lead:"An **async tool loop**: the model returns several tool calls in one turn, I run them with **asyncio.gather**, each with a **timeout and its own error handling**, and send all results back together.",
  p:[
    "`parallel_tool_calls=True` lets the model request **several tools at once**.",
    "**asyncio.gather** makes total time equal the **slowest call**, not the sum.",
    "**wait_for timeout** per tool, so one slow API can't block everything.",
    "Errors come back **as tool results**, so the model can still answer with partial data.",
    "Each result keeps its **tool_call_id**, so order doesn't matter."
  ],
  c:String.raw`import asyncio, json
from openai import AsyncOpenAI

client = AsyncOpenAI()

async def get_weather(city): ...
async def get_flights(src, dst): ...
async def get_hotels(city): ...

ATOOLS = {"get_weather": get_weather,
          "get_flights": get_flights,
          "get_hotels": get_hotels}

async def run_tool(tc):
    try:
        args = json.loads(tc.function.arguments)
        out = await asyncio.wait_for(
            ATOOLS[tc.function.name](**args), timeout=10)
    except Exception as e:
        out = {"error": str(e)}
    return {"role": "tool", "tool_call_id": tc.id,
            "content": json.dumps(out)}

async def agent(query, max_steps=5):
    msgs = [{"role": "user", "content": query}]
    for _ in range(max_steps):
        r = await client.chat.completions.create(
            model="gpt-4o", messages=msgs, tools=TOOL_SCHEMAS,
            parallel_tool_calls=True)
        msg = r.choices[0].message
        msgs.append(msg)
        if not msg.tool_calls:
            return msg.content
        msgs += await asyncio.gather(*(run_tool(tc) for tc in msg.tool_calls))
    return "Step limit reached"

asyncio.run(agent("Pune to Goa trip: weather, flights, hotels"))`,
  f:String.raw`  "Pune → Goa: weather, flights, hotels"
                 │
                 ▼
          LLM: 3 tool_calls
                 │
     ┌───────────┼───────────┐
     ▼           ▼           ▼
  weather     flights     hotels
  (10s max)   (10s max)   (10s max)
     │           │           │
     └───────────┼───────────┘
                 ▼  asyncio.gather
      3 ToolMessages (by id)
                 │
                 ▼
          LLM: final plan

  total time ≈ slowest call`
},
{ s:7, q:"Deploy an agent with FastAPI, PostgreSQL and a background task queue.",
  lead:"**FastAPI** accepts the request and returns a **run ID** immediately. A **Celery worker** runs the graph, **Postgres** stores run status and checkpoints, and **Redis** is the queue.",
  p:[
    "`POST /runs` → insert a 'queued' row → enqueue → **return 202 with run_id**.",
    "`GET /runs/{id}` → status and result, **scoped to the user**.",
    "Worker: `acks_late=True`, so if a worker crashes the job is **re-delivered**.",
    "On retry, if a checkpoint exists, **invoke(None)** resumes instead of restarting.",
    "**docker-compose**: api, worker, postgres, redis. **Scale workers separately** from the API."
  ],
  c:String.raw`# api.py
app = FastAPI()

@app.post("/runs", status_code=202)
async def start_run(req: RunRequest, user=Depends(auth)):
    run_id = str(uuid4())
    await db.execute(
        "INSERT INTO runs (id, user_id, status, input) "
        "VALUES ($1, $2, 'queued', $3)", run_id, user.id, req.message)
    run_agent.delay(run_id)
    return {"run_id": run_id}

@app.get("/runs/{run_id}")
async def get_run(run_id: str, user=Depends(auth)):
    return await db.fetchrow(
        "SELECT status, result FROM runs WHERE id=$1 AND user_id=$2",
        run_id, user.id)

# worker.py  (graph compiled with PostgresSaver)
celery = Celery("agent", broker=REDIS_URL)

@celery.task(bind=True, max_retries=3, acks_late=True)
def run_agent(self, run_id):
    set_status(run_id, "running")
    cfg = {"configurable": {"thread_id": run_id}}
    started = graph.get_state(cfg).values
    inp = None if started else {"messages": [("user", get_input(run_id))]}
    try:
        out = graph.invoke(inp, cfg)          # None = resume
        set_status(run_id, "done", out["messages"][-1].content)
    except Exception as e:
        if self.request.retries >= self.max_retries:
            set_status(run_id, "failed", str(e))
            raise
        set_status(run_id, "retrying")
        raise self.retry(exc=e, countdown=10)`,
  f:String.raw`  Client
    │ POST /runs
    ▼
  ┌─────────┐  INSERT queued   ┌──────────┐
  │ FastAPI │─────────────────►│ Postgres │
  └────┬────┘                  │  runs    │
       │ 202 {run_id}          │  checkpts│
       │ enqueue               └────▲─────┘
       ▼                            │
  ┌─────────┐                       │
  │  Redis  │                       │
  └────┬────┘                       │
       ▼                            │
  ┌──────────────┐  status/result   │
  │ Celery worker│──────────────────┘
  │ graph.invoke │  checkpoint/step
  └──────────────┘
       │
  Client polls GET /runs/{id}`
}
];

/* ═════════════════════ DECK 2: AI EVALS ═════════════════════ */
