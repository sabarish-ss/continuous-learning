# Section 1 · Your First AI Agent: Study Sheet

> Source: *Agentic AI on AWS, Section 1* (`agents-first.html`). Every example below comes from that page.
>
> **One line:** RAG lets a model **know more**. An agent lets a model **do things**.

```text
 1 Plain LLM ......... answers from what it memorised
 2 Single prompt ..... one question in, one answer out
 3 Chatbot ........... keeps a conversation going
 4 RAG chat .......... reads your documents before answering
 5 AI agent .......... plans, uses tools, takes action
   steps 1-4 make the model KNOW more · step 5 makes it DO things
```

---

## The whole topic in one flowchart

> Read top to bottom. This is **one request** moving from a plain LLM to a working agent on AWS. Every box points to a section below.

```text
┌─ 1 A REQUEST ARRIVES ──────────────────────────────────────────────
│  e.g. "What should I pack for New York in summer?"
└──────┬─────────────────────────────────────────────────────────────
       ▼
◊ Can a plain LLM answer from what it learned in training?
│   └─ yes ─► STAGE 1: prompt in ─► LLM ─► answer out (one turn, no tools)
│             limits: knowledge cutoff · no private data · no live data · no action
▼ no
◊ Does it only need facts the model never saw (new or private)?
│   └─ yes ─► RAG: retrieve top-k chunks ─► augment the prompt ─► generate
▼ no: it must decide what to look up, use live data, or take action
┌─ 2 BUILD AN AGENT (Strands) ───────────────────────────────────────
│  Agent = model (brain on Amazon Bedrock) + tools + system prompt
│  written in an IDE, with a framework, using the Bedrock API
└──────┬─────────────────────────────────────────────────────────────
       ▼
┌─ 3 THE AGENTIC LOOP ───────────────────────────────────────────────
│  agent sends the conversation so far + tool descriptions to the model
└──────┬─────────────────────────────────────────────────────────────
       ▼
◊ What is the model's stop_reason?
│   ├─ tool_use ─► the agent EXECUTES the requested tool:
│   │               ├─ your own @tool function ........ current_time
│   │               ├─ a prebuilt tool ................ calculator
│   │               ├─ a RAG tool ..................... agentic RAG
│   │               └─ a tool on an MCP server ........ agent-to-tool protocol
│   │             result goes into the history ──► back to 3
│   └─ end_turn ─► leave the loop
▼
┌─ 4 RESULT ─────────────────────────────────────────────────────────
│  final response to the user (terminal today, a web app in Section 6)
│  work owned by another agent is delegated over A2A (agent-to-agent)
└──────┬─────────────────────────────────────────────────────────────
       ▼
┌─ 5 GROW AND SHIP ──────────────────────────────────────────────────
│  stages: augmented LLM → workflow → autonomous → multi-agent
│  more autonomy → more evaluation, security, guardrails, observability
│  deploy: AgentCore Runtime · ECS Fargate · Lambda (Section 6)
└────────────────────────────────────────────────────────────────────
```

**How to read it:**

| Box | What's happening | Why it matters | Section |
|---|---|---|---|
| 1 | A request arrives | Decide first whether a plain LLM can answer at all | §1.0 |
| RAG branch | Fetch the right chunks before answering | Fixes the cutoff, private-data and live-data walls | §1.1 |
| 2 | Model + tools + prompt become an agent | Fixes the "can't take action" wall | §1.2, §1.8 |
| 3 | Ask the model, run tools, feed results back | The loop is what makes it an agent | §1.7 |
| `stop_reason` | `tool_use` keeps looping, `end_turn` ends it | One field controls the whole loop | §1.7 |
| MCP / A2A | Standard plugs for tools and for other agents | No custom glue code for every pair | §1.6 |
| 5 | Systems grow in stages and go to production | Risk grows with every stage | §1.3–1.5 |

---

## 1.0 · Why a plain LLM isn't enough

An **LLM** learns by reading a huge amount of text **once**, during training. After that, its knowledge is **frozen**.

```text
 LLM: knowledge frozen at training time
   │
   ├─ wall 1  Knowledge cutoff ... doesn't know what happened after training ended
   ├─ wall 2  No private data .... never saw your company's files, tickets or policies
   ├─ wall 3  No live data ....... can't check today's weather, prices or stock levels
   └─ wall 4  Can't take action .. writes text only; can't book, send, update or pay

 Door 1: RAG ──────► hand it the right pages ...... fixes walls 1, 2, 3  (it KNOWS more)
 Door 2: AGENTS ───► give it tools and a plan ..... fixes wall 4         (it can DO things)
```

*Analogy from the page:* the class topper locked in an exam hall. Ask about last night's IPL match and they can only guess. Ask them to book a Tatkal ticket on IRCTC and they can only explain *how*. RAG slips the right pages under the door. An agent gives them a phone, a laptop and permission to make calls.

**Flowchart: which fix do you need?**
```text
 The model gives a stale, generic or wrong answer
        ▼
◊ Retrain or fine-tune the model?
│   └─ possible, but slow, costly, and stale again the moment your data changes
▼ use a lighter approach instead
◊ Is the problem missing KNOWLEDGE? (new, private or domain facts)
│   └─ yes ─► RAG: fetch the relevant pieces of YOUR data into the prompt
▼ no
◊ Is the problem missing ABILITY? ("apply leave for Friday", "book the meeting")
    └─ yes ─► AGENT: a goal + tools + a loop to reason, act, look, decide again
```

**From "knowledge retriever" to "actor":** users of a RAG chatbot immediately ask for more:
- "Don't just tell me the leave policy. Apply leave for Friday."
- "Find a free slot with the design team and book the meeting."
- "Update the ticket and tell the customer it's fixed."

**Two questions to keep in mind:** (1) What is the actual difference between a chatbot and an agent? (2) How do we go beyond clever prompts to systems that carry out tasks **reliably**?

---

## 1.1 · RAG: an open book for the model ★

**Retrieval Augmented Generation** = an LLM + an information retrieval system. The name gives the order:

| Letter | Step | What happens |
|---|---|---|
| **R** | Retrieve | Search an external **knowledge base** (database, API, documents) for information related to the question |
| **A** | Augment | Add that information (the *context*) to the question, building one detailed **prompt** |
| **G** | Generate | The LLM writes an answer from the facts in front of it |

*Analogy:* a closed-book exam becomes an **open-book exam**. A librarian brings the three most relevant pages to your desk. You still write the answer.

**Worked example from the page** (a model whose training ended before October 2024):
```text
 User: "Who won the 2024 Nobel Prize in Physics?"
   │
   ├─► 1 RETRIEVE  search a news database
   │               top match: "The 2024 Nobel Prize in Physics was awarded to
   │               John J. Hopfield and Geoffrey Hinton…"
   ▼
   2 AUGMENT   one detailed prompt
               Context : Hopfield and Hinton were awarded the 2024 Physics prize…
               Question: Who won the 2024…?
   │
   ▼
   3 GENERATE  the LLM reads, then writes:
               "John J. Hopfield and Geoffrey Hinton, for foundational work
                that enables machine learning with neural networks."
```
Without retrieval, the plain LLM says it has no reliable information. That's honest at best, and a confident wrong guess at worst. Swap the news database for HR policies and the same 3 steps answer "how many leave days do I get?".

### The full RAG pipeline: 7 steps, 2 phases
```text
 PREPARE YOUR KNOWLEDGE (once, and again whenever documents change)
   1 Load ..... PDFs, wikis, web pages, database rows      (this is "ingestion")
      ▼
   2 Chunk .... split into small, focused pieces
      ▼
   3 Embed .... each chunk becomes a vector of numbers
      ▼
   4 Store .... chunk + vector saved in a vector database
                   ▲
                   │ similarity search returns the closest chunks
                   ▼
 ANSWER A QUESTION (every request)
   Question: "How many leave days do I get?"
      ▼
   5 Retrieve ........... embed the question, find the top-k nearest chunks
      ▼
   6 Filter and rerank .. OPTIONAL: keep only the most useful chunks
      ▼
   7 Generate ........... the LLM answers from the chunks + the question
```

| Step | Key point | From the page |
|---|---|---|
| 1 Load | Garbage in, garbage out: an outdated document gives outdated answers | Called **ingestion** |
| 2 Chunk | (a) every LLM has a **context window** limit; (b) **lost-in-the-middle**: models skim the middle of long inputs | You can't paste a 2,000-page manual into one prompt. *Analogy:* revision flashcards |
| 3 Embed | An **embedding** is a list of numbers (a **vector**) that captures *meaning*. Similar meaning means nearby vectors, even with no shared words | Titan Text Embeddings v2 (`amazon.titan-embed-text-v2:0`), **1,024 numbers by default**. *Analogy:* GPS coordinates for meaning (Koramangala and HSR Layout) |
| 4 Store | A **vector database** finds the stored vectors closest to a query vector (**similarity search**) | *Analogy:* a library shelved by meaning |
| 5 Retrieve | Embed the **question** with the **same** model, return the **top k** (3, 5, 10) | k = how many chunks you want |
| 6 Rerank / filter | **Rerank** = a slower, more careful second scoring. **Filter** = drop irrelevant or disallowed chunks (old versions, another department). Optional because it adds cost, latency and moving parts | *Analogy:* resume screen shortlists 50, interviews pick 3 |
| 7 Generate | The LLM answers from the chunks + question, ideally citing which chunk each fact came from | |

**Lost in the middle:**
```text
 chance the model uses a fact
   high │ ●                                            ●
        │    ●                                      ●
        │        ●                              ●
        │             ●                    ●
    low │                   ●    ●    ●
        └───────────────────────────────────────────────────
          start                middle                   end
          remembered       often overlooked       remembered
```
**Chunk size:** if chunks are too small, each one loses its meaning ("…carry forward to the next…"). If they're too big, you're back to one long block. Most teams start around **a few hundred words**, often with a **little overlap** between neighbouring chunks, and tune from there.

**Meaning as distance:** "How many days off do I get?" lands near "Every employee gets 24 days of paid leave". "Salary credited late" lands near "payroll delay". A question like "Will rain stop the match?" sits **between** the weather and cricket groups, because meaning isn't one topic.

| Vector store | What it is | Good fit when |
|---|---|---|
| Amazon OpenSearch Service | Managed search and analytics with vector search | You want a managed AWS service that scales to large collections |
| Pinecone | Fully managed, hosted vector database | You want a dedicated vector service with nothing to operate |
| FAISS | Open-source similarity-search library, inside your app | Experiments, notebooks, smaller in-memory indexes |
| Chroma | Lightweight open-source vector database | Quick local development and prototypes |
| PostgreSQL + pgvector | Extension adding vector columns to Postgres | You already run Postgres (Amazon RDS or Aurora) |

There's no single best choice. It depends on how much data you have, how fast answers must be, and what your architecture already uses.

**Flowchart: will the RAG answer be grounded?** (the page's employee-handbook playground)
```text
 Question: "What is the meal allowance on a work trip to Mumbai?"
        ▼
 Retrieve: rank all 8 handbook chunks by similarity, keep the top k
        ▼
◊ Did the chunk holding the answer ([5] Travel allowance) make it into the top k?
│   ├─ yes ─► GROUNDED: "Mumbai is a metro city, so your daily meal allowance
│   │          is Rs 1,500. [5]"
│   └─ no ──► "I couldn't find that in the handbook."
│              fix: raise k, or toggle reranking and compare
▼
◊ Does nothing in the handbook match the question well?
    └─ yes ─► a good RAG app answers "I couldn't find that" instead of guessing
```
The playground scores chunks by **shared words**, a toy version of embeddings. Real embedding models match **meaning**, so they would also link "days off" with "paid leave".

> Hold on to RAG: agents often use RAG as **one of their tools**, calling it only when they need facts.

---

## 1.2 · What is an AI agent? ★

An **AI agent** uses an LLM to **reason, plan and carry out tasks** for people or systems. Agents are autonomous: they make decisions, adapt to new information and act **without a human spelling out every step**. Their power comes from thinking **iteratively**: try something, look at the result, adjust, and keep going until the goal is reached.

| | Chatbot | Agent |
|---|---|---|
| Page's analogy | Railway enquiry counter: "When does the Shatabdi leave?" You still queue, book and check the PNR yourself | Personal travel assistant: "Get me to Chennai by Friday morning." It checks trains and flights, books the best one, and messages you if it's delayed |
| Output | An answer | Actions plus an answer |

**The smart travel planner (agentic RAG in action):**
```text
 User goal: "What should I pack for New York in summer?"
        ▼
 AI AGENT (travel planner) decides what to look up
        ├─► 1 Past weather (RAG) .......... typical NY July: highs ~29 °C, lows ~21 °C
        ├─► 2 Live forecast (weather API) . hot afternoons, cooler breezy evenings
        └─► 3 Your preferences (memory) ... likes to pack light, hates being cold
        ▼
 4 DECIDE (reasoning): "Pack light, but bring a light jacket for the cooler evenings."
```
The answer is personal because the **agent decided what to look up**. Nobody scripted it.

### Plan, act, reason
| Ability | Meaning |
|---|---|
| **Planning** | Break a high-level goal into tasks that can actually be done |
| **Acting** | Use tools and information (such as knowledge bases) to do those tasks |
| **Reasoning** | Look at each result and update the plan, again and again, until the goal is reached |

```text
   1 PLAN ───────► 2 ACT ───────► 3 REASON
   break the       use tools      check results,
   goal into       and            adjust the plan
   tasks           knowledge           │
     ▲                                 │
     └──── repeat until the goal is ───┘
           reached (a chatbot stops after one answer)
```

**Flowchart: the page's meeting-scheduler run**
```text
 Goal: "Set up a 45-minute design review with Priya, Arjun and Meera this week."
   PLAN     6 tasks: check calendars · find slot · book room · invite · follow up · update
   ACT      calendar API for all three
   OBSERVE  all free Thu 3:00-4:00 pm and Fri 11:00 am-12:00 pm
   PLAN     choose Thursday 3:00 pm, the earliest common slot
   ACT      book the 'Neem' room, Thu 3:00-3:45 pm · send invites
   OBSERVE  Meera declined: "Client call on Thursday afternoon."
        ▼
◊ Does the plan still work?
│   └─ no ─► RE-PLAN: add "release Thursday's room" and "re-book Fri 11:00 am, re-invite"
▼
   ACT      cancel 'Neem' · book 'Peepal', Fri 11:00-11:45 am · send the updated invite
   OBSERVE  Priya, Arjun and Meera all accepted
   DONE     agenda link added to the meeting, goal achieved
```
The key moment is the **re-plan**. A script would have failed at the decline. The agent noticed it and adjusted.

### The parts of an agent
```text
 AGENT: the coordinator, not the brain
   │
   ├── User prompt ........ asks / answers ...... what the person asks for
   ├── LLM, the brain ..... consults / decides .. understands, reasons, decides
   ├── Execution plan ..... plans the steps ..... plan, reason, orchestrate
   ├── Tools .............. calls / results ..... act on the outside world
   └── Memory ............. reads / writes ...... short-term and long-term
```

| Part | What it does | Examples | Covered in |
|---|---|---|---|
| Tools | External functions or APIs to reach beyond its own knowledge and act | Search, database, calculator, code interpreter, weather API, a RAG pipeline | Section 2 |
| Memory | Stores past interactions, short- and long-term | This conversation; "this user prefers vegetarian food" | Section 3 |
| Planning | Works out the order of actions and which tool to use when. Strategy, not random actions | "First check calendars, then book the room, then send invites" | Sections 1, 4 |
| LLM | Core intelligence: understands the request, drafts responses, picks the next action. The relationship runs both ways | Claude Sonnet 4.6 / Claude Haiku 4.5 on Bedrock | Section 1 |

*Analogy:* an agent is a person at work. The **LLM is the brain**, the **tools are the hands**, **memory is the notebook** and the **plan is the to-do list**.

---

## 1.3 · The AWS agentic stack

```text
 faster to start
   ▲
   │  TIER 1  AGENTIC APPLICATIONS (ready to use) ....... business users, little or no code
   │          Amazon Q Business · Amazon Q Developer · Amazon Quick Suite · Kiro
   │
   │  TIER 2  MANAGED SOLUTIONS (this course) ........... developers; AWS runs the infra
   │          Amazon Bedrock:  Foundation models · Guardrails · Agents · Knowledge Bases
   │                           Custom Model Import · Evaluations
   │          Amazon Bedrock AgentCore:  Runtime · Memory · Gateway · Identity
   │                           Observability · Policy · Evaluations
   │
   │  TIER 3  DO IT YOURSELF (build, train, deploy, scale) .. ML engineers, researchers
   │          Amazon SageMaker AI · AWS Trainium · AWS Inferentia
   ▼
 more control, more effort
```
*Analogy:* dinner three ways. **Order on Swiggy** (apps), **a meal kit** (managed, which is this course), or **cook from scratch** (DIY).

**Flowchart: which tier fits you?** (the page's three personas)
```text
◊ "I run HR. I want AI to summarise policies today, no coding."
│   └─ yes ─► TIER 1: a ready-made app such as Amazon Quick Suite (little control)
▼ no
◊ "I'm an ML engineer. I must fine-tune a model and control the hosting."
│   └─ yes ─► TIER 3: SageMaker AI (Trainium / Inferentia chips if needed);
│             bring the model back into Bedrock with Custom Model Import
▼ no
  "I'm a developer. I want to ship a custom agent fast."
      └─► TIER 2: Bedrock for the model and guardrails, Strands for the agent,
          AgentCore to run it in production
```
Tier 1 names change often: **Amazon Q Developer is being retired in favour of Kiro**. The course skips tier 1.

| Bedrock feature | Plain words | In this course |
|---|---|---|
| Foundation models | Ready-to-call Claude, Nova, Titan…, paid per use | Every section |
| Guardrails | Block harmful or off-topic input/output | Section 7 |
| Agents | Managed multi-step agents | We use Strands in code instead |
| Custom Model Import | Bring your own customised model into Bedrock | Concept only |
| Knowledge Bases | **Managed RAG** over company data | Concept only |
| Model and RAG evaluation | Measures how good a model / knowledge base / RAG setup is | Section 7 |

**AgentCore** = deploy and operate agents securely, **any framework, any model**: Runtime (serverless, Sec 6) · Memory (Sec 3) · Gateway (APIs become tools, Sec 6) · Observability, Evaluations, Policy (Sec 7) · Identity (who the agent is, what it may access for a user).

**One API, many models:**
```text
 Your agent: BedrockModel(model_id=…)          switch model = change one string
        │ API call                              (that's what BEDROCK_MODEL_ID does)
        ▼
 Amazon Bedrock: one API for every provider (Converse for chat models)
        ├─► Anthropic Claude
        ├─► Amazon Nova
        ├─► Amazon Titan (embeddings)
        ├─► Meta Llama
        ├─► Mistral AI, and more
        └─► Your fine-tuned model ◄── Custom Model Import ◄── SageMaker AI
                                                              (fine-tune on your data)
```
*Analogy:* Bedrock is like **UPI**: any app can reach any bank through one standard.

**Flowchart: Bedrock or SageMaker AI?**
```text
◊ Building gen-AI apps and agents quickly, through one API, paying per use?
│   └─ yes ─► Amazon Bedrock: model as a service (MaaS)
│             like booking an Uber: pay per trip (per token), never service the car
▼ no
◊ Need training, fine-tuning, or tight control of cost, latency and infrastructure?
    └─ yes ─► Amazon SageMaker AI: platform as a service (PaaS)
              like leasing a car: an endpoint you keep running, paid for even when parked
 Most builders live in Bedrock; a SageMaker-tuned model can still be the agent's brain.
```

---

## 1.4 · How an agent is built on AWS

```text
 1 YOUR IDE: VS Code · SageMaker Studio · Kiro
      │ you write
      ▼
 2 YOUR AGENTIC APP, built with a framework: Strands Agents · LangChain / LangGraph
      │
      ├── API call ─────────► 3 MODEL PROVIDERS (the brain): Bedrock · SageMaker AI
      ├── STDIO or HTTP(S) ─► 4 TOOLS, APIs, MEMORY, OTHER AGENTS: fetch, act, collaborate
      └── results ──────────► 5 CLIENT APP / UI: where the end user talks to the agent

 build and test locally ──► deploy to production (Section 6: AgentCore Runtime,
                            ECS Fargate, Lambda)
```
- **STDIO** = a colleague at the next desk: the tool runs on the **same machine** and the two talk through standard input/output.
- **HTTP(S)** = phoning another office: the tool runs **elsewhere**, over the network.

**`hello_agent.py` mapped to the steps:**
```python
from strands import Agent                                   # step 2: the framework
from strands.models.bedrock import BedrockModel

MODEL_ID = os.getenv("BEDROCK_MODEL_ID", "global.anthropic.claude-sonnet-4-6")
REGION = os.getenv("AWS_REGION", os.getenv("AWS_DEFAULT_REGION", "us-east-1"))

model = BedrockModel(model_id=MODEL_ID, region_name=REGION) # step 3: the brain (API call)
agent = Agent(model=model)                                  # step 2: model (+ tools) = agent

response = agent("Hello! Tell me a fun fact about AI agents.")
print(response)                                             # step 5: the "UI" is your terminal
```
Step 4 (tools) arrives in the notebook.

---

## 1.5 · From one LLM to a team of agents ★

```text
 Stage                          risk     what's new
 1 LLM ........................ █░░░░░░░░░  one question, one answer, no tools
 2 LLM + RAG .................. ███░░░░░░░  your up-to-date documents in every prompt
 3 Augmented LLM .............. ████░░░░░░  calls tools and uses memory
 4 Agentic workflow ........... ██████░░░░  plans several steps, a tool for each
 5 Autonomous agent ........... ████████░░  long-term goals, little human input
 6 Multi-agent collaboration .. ██████████  specialised agents coordinating
   ──────────────────────────────────────────────────────────────►
   evaluation, security, guardrails and observability matter MORE at every step
```
*Analogy:* a bicycle needs a bell; a scooter a helmet; a car seatbelts and airbags; a bus fleet a control room. More power, more ways to fail.

| Stage | Example from the page | Where in the course | What can go wrong |
|---|---|---|---|
| 1 LLM | Ask Claude on Bedrock to summarise an article | `setup/check_setup.py` calls `converse()` directly | A wrong or made-up answer |
| 2 LLM + RAG | HR chatbot answering from the policy handbook | RAG ideas here; retrieval memory in Sec 3 | Wrong chunks mean wrong answers; retrieval can **leak documents** a user shouldn't see |
| 3 Augmented LLM | Look up live weather; draft an email and send it | Notebook steps 4–5: `current_time`, `calculator` | Tools change the real world, so bad decisions have **side effects** |
| 4 Agentic workflow | Check flights, compare prices, ask preference, book | Sec 2, Sec 4 (graph) | Mistakes **compound** across steps; you need tracing |
| 5 Autonomous agent | Market-watching agent trading within strict risk limits | AgentCore Runtime (Sec 6), policy/guardrails (Sec 7) | No human approves each action: hard limits, policies, **kill switch** |
| 6 Multi-agent | Researcher, writer and editor agents on one report | Sec 4 (supervisor, swarm, graph), Sec 5 (A2A) | Interactions are hard to predict: evaluation and observability across agents |

**Stage 1 on AWS:** models on **Bedrock = model as a service**, models hosted on **SageMaker AI = platform as a service**. In code, `check_setup.py` is a pure stage-1 call: one `converse()` message, **no agent, no tools**.

### Traditional RAG vs agentic RAG: who decides?
```text
 TRADITIONAL RAG: one fixed path, every time
   question ─► retrieve docs ─► add as context ─► LLM ─► answer

 AGENTIC RAG: the agent decides
   question ─► AGENT reasons: "what do I need?"
                 ├─ maybe ─► RAG tool
                 ├─ maybe ─► weather API
                 └─ maybe ─► calculator
               results ─► think again (loop) ─► answer or act
```

| Question (page's demo) | Traditional RAG | Agentic RAG |
|---|---|---|
| "What is our leave policy?" | Retrieves the HR chunks: "24 days; up to 8 carry forward." ✅ | Reasons it's a policy question, calls the RAG tool. Same answer ✅ |
| "Should I carry an umbrella to office today?" | Retrieves "Work from home…": "The handbook doesn't mention umbrellas." ❌ | Skips RAG, calls the weather API: "80% chance of rain after 4 pm, take one." ✅ |
| "18% GST on Rs 84,999, and can I claim it on a work trip?" | Gets the meals-only chunk and does the maths in its head: "roughly Rs 15,300; unclear." ❌ | Calculator gives 15,299.82 (total 1,00,298.82). RAG says the allowance covers meals only, so it's **not claimable** ✅ |

### Stage 3: the augmented LLM
```text
 In ─► LLM ─► Out
        │
        ├─ query / results ─── Retrieval .. WHERE to find information
        ├─ call / response ─── Tools ...... HOW to act on it
        └─ read / write ────── Memory ..... HOW to keep track of progress
```
Example: an LLM that searches the internet before answering, or writes an email **and calls an email API to send it**.

### Stage 4 vs stage 5: one has a finish line
```text
 AGENTIC WORKFLOW (a task with a finish line)
   user goal ─► planning ─┬─► sub-task 1 (tool call) ─┐
                 ▲        ├─► sub-task 2 (tool call) ─┼─► synthesise results
                 │        └─► sub-task 3 (tool call) ─┘          │
                 └─────────── memory and reflection ─────────────┤
                                                                 ▼
                                                           goal achieved

 AUTONOMOUS AGENT (no finish line: it keeps looping)
   initial objective
        ▼
   PERCEIVE ──► ACT ──────► LEARN ────────► SELF-CORRECT
   monitor      tools and   from            adapt the
   data         APIs        feedback        plan
      ▲                                          │
      └──────────────────────────────────────────┘
```
- Workflow example: check availability via a flight API, compare prices, ask your preferences, call a booking API.
- Autonomous example: monitor market trends, research opportunities, execute trades by predefined strategies and risk limits.
- *Analogies:* wedding planner with a checklist (workflow) vs a self-driving car (autonomous).
- ⚠️ **Autonomy needs limits:** maximum trade size, allowed instruments, a **kill switch**, and a full log of every decision.

### Stage 6: multi-agent collaboration
```text
 Shared goal: a well-researched report
   Researcher agent ──findings──► Writer agent ──draft──► Editor agent
   finds and checks facts         writes the draft        reviews and polishes
                                        ▲                       │
                                        └─────── feedback ──────┘
```
The messages between agents are where coordination happens. **Agent protocols standardise those messages.**

**Flowchart: which stage is this system?**
```text
 A system you are looking at
        ▼
◊ Do several specialised agents coordinate towards one goal? ──── yes ─► STAGE 6
▼ no
◊ Does it pursue long-term objectives with no finish line? ────── yes ─► STAGE 5
▼ no
◊ Does it plan a SEQUENCE of steps with a tool for each? ──────── yes ─► STAGE 4
▼ no
◊ Can the LLM call tools or use memory? ───────────────────────── yes ─► STAGE 3
▼ no
◊ Is retrieved context added to the prompt? ───────────────────── yes ─► STAGE 2
▼ no
  STAGE 1: a plain LLM, prompt in, answer out
```

---

## 1.6 · Agent protocols: MCP and A2A ★

A **protocol** is an agreed set of rules for a conversation between systems.

```text
 WITHOUT A STANDARD: every agent needs custom code for every tool
   Agent A ──► Weather API · Flights DB · Payments · Files
   Agent B ──► Weather API · Flights DB · Payments · Files
   Agent C ──► Weather API · Flights DB · Payments · Files
   3 × 4 = 12 custom integrations, and it explodes as you grow

 WITH A SHARED PROTOCOL: each side plugs in once
   Agent A ──┐               ┌──► Weather API
   Agent B ──┼──► PROTOCOL ──┼──► Flights DB
   Agent C ──┘               ├──► Payments
                             └──► Files
   3 + 4 = 7 plug-ins, each built once
```
*Analogy:* USB-C ended the drawer of chargers; UPI let any app talk to any bank. **MCP = that idea for agents and tools. A2A = that idea for agents and other agents.**

### Model Context Protocol (MCP): agent-to-tool
- Promise: **write once, use anywhere**. Build an MCP server for your database once, and any MCP-aware app can use it.
- Introduced by **Anthropic in late 2024**, now governed by the **Agentic AI Foundation under the Linux Foundation**.
- **Client-server** design: expose data and actions through lightweight **MCP servers**. AI apps connect to them as **MCP clients**.

```text
 MCP HOST: Claude Desktop, an IDE, or your own agent
 │   holds the AI app and ONE MCP client per server (one-to-one)
 │
 ├── client 1 ◄── MCP ──► SERVER: flights ──► DATA: flights database
 ├── client 2 ◄── MCP ──► SERVER: hotels ───► DATA: hotel files
 └── client 3 ◄── MCP ──► SERVER: weather ──► DATA: weather web API
     inside the host      small programs,     local databases and file systems,
                          one system each     or external web APIs
```

| Part | What it is | USB-C version |
|---|---|---|
| **Host** | The program that needs data through MCP: Claude Desktop, an IDE, your agent | Your laptop |
| **Client** | Connector inside the host, **1:1 with one server** | One USB-C port |
| **Server** | Lightweight program exposing **tools** (actions), **resources** (data to read) and **prompts** (reusable templates) | The device you plug in |
| **Data sources** | Local DBs / file systems, or external systems over web APIs | The files on the drive |

**MCP in action: "Book a 5-day trip to Europe in January. We like warm weather."**
```text
 1 REQUEST ── the user's message goes to the MCP host (e.g. running on AWS Lambda)
      ▼
 2 UNDERSTAND ── host asks the LLM (Bedrock or SageMaker AI); it reasons:
                 "warm in January = southern Europe or the Canary Islands;
                  I need weather, then flights, then hotels"
      ▼
 3 CALL SERVERS ── each client sends a standard tools/call request
                   (on first connecting, it asked "which tools?" with tools/list)
      ▼
 4 FETCH DATA ── flights server → database · hotels server → files ·
                 weather server → web API; each returns the same MCP shape
      ▼
 5 ANSWER ── host gives all results to the LLM: "Go to Tenerife, around 21 °C in
             January. Fly on 12 Jan via Madrid; 5 nights at a beachfront hotel."
```
The host **never talks to a database directly**. It only speaks MCP to servers.

```json
{ "jsonrpc": "2.0", "id": 7, "method": "tools/call",
  "params": { "name": "search_flights",
              "arguments": { "origin": "Bengaluru", "destination": "Tenerife", "date": "2027-01-12" } } }
```
**On AWS:** MCP servers and clients run on **Amazon EKS or AWS Lambda**, with the LLM on Bedrock or SageMaker AI. There is also an **Amazon Bedrock AgentCore MCP server**. You'll build MCP in Section 5 (`mcp-basics`) and AgentCore Gateway in Section 6.

### Agent-to-Agent protocol (A2A): agent-to-agent
- Introduced by **Google in 2025**, also hosted by the **Agentic AI Foundation**.
- Lets agents **discover each other and work together**, even if built with different frameworks by different companies.
- Why: reuse agents others built, **without knowing how they work inside**.

```text
                     ┌──► Flight agent ..... built by an airline, in Strands
 TRAVEL AGENT ── A2A ┼──► Hotel agent ...... built by a hotel chain's vendor
 (orchestrator)      ├──► Activity agent ... built with LangGraph
                     └──► Guide agent ...... built by a local tours startup
```
**Players:** the **user**, a **client agent** (Agent A, acts for the user) and **remote agents** (Agent B, C, which do the work). Remote agents publish an **Agent Card**: a JSON "visiting card plus menu", usually at `/.well-known/agent-card.json`.

```json
{ "name": "Flights Agent", "url": "http://localhost:9002/", "version": "1.0.0",
  "capabilities": { "streaming": true },
  "skills": [{ "id": "search_flights", "description": "Find available flights between two cities.",
               "tags": ["travel", "flights"] }] }
```

**Flowchart: how the client agent picks a remote agent** (the page's A2A demo)
```text
 Task: "Find a 4-star hotel in Lisbon for 5 nights"
        ▼
 Client agent reads every Agent Card's skills
        ├─ Flights Agent .. skill search_flights .. tags flights, travel ... no match
        ├─ Hotel Agent .... skill find_hotels ..... tags hotels, stay ...... MATCH
        └─ Weather Agent .. skill get_climate ..... tags weather, climate .. no match
        ▼
 Send the task over A2A:  submitted ─► working ─► completed
        ▼
 Reply: "Top pick: a riverside 4-star in Alfama, Rs 9,800 a night."
 The client never saw how that agent works inside. It only read its card.
```

**Flowchart: MCP or A2A?**
```text
◊ Is the other side a TOOL, API or data resource?
│   └─ yes ─► MCP: agent-to-tool, goes "DOWN" (e.g. call a weather API tool)
▼ no
◊ Is the other side another AGENT that will do the task its own way?
    └─ yes ─► A2A: agent-to-agent, goes "ACROSS" (e.g. ask a booking agent for flights)
 They are complementary, not competing. Real systems use both.
```
```text
 TRAVEL AGENT (yours)
   ├── MCP ──► Weather API (MCP server) ........ down: agent uses a tool
   ├── MCP ──► Payments (MCP server) ........... down: agent uses a tool
   ├── A2A ──► FLIGHTS AGENT (someone else's) .. across: agent asks an agent
   │             └── MCP ──► Flights DB ........ hidden from you
   └── A2A ──► HOTEL AGENT (someone else's) .... across: agent asks an agent
```
*Analogy:* using your laptop, the CRM and the printer is MCP. Emailing finance to process an invoice is A2A. **A2A runs on AgentCore Runtime.** You'll build A2A travel agents in Section 5.

---

## 1.7 · Strands Agents and the agent loop ★

**Strands Agents** = an open-source **SDK from AWS** that's **model-driven**. You give it the goal and the tools, and the LLM plans, reasons and picks tools itself.

```text
 WORKFLOW-DRIVEN: you script every branch
   question
      ▼
   ◊ weather? ── yes ─► weather API
      ▼ no
   ◊ time? ───── yes ─► time API
      ▼ no
   give up ................ every new case = more if/else code

 MODEL-DRIVEN (Strands): goal + tools
   any question, in plain language
      ▼
   AGENT: the model decides what to use
      ├─► current_time
      ├─► calculator
      └─► weather ......... new ability = add a tool, not a branch
```
*Analogy:* turn-by-turn directions for a new driver (stuck if a road closes) vs telling an experienced cab driver "Kempegowda airport, fastest route".

| Why Strands | Meaning | Where |
|---|---|---|
| Agents in a few lines | A prompt plus some tools is an agent | Section 1 |
| Easy tool integration | Any Python function becomes a tool; prebuilt and external tools too | Sections 1, 2 |
| Model-agnostic | Bedrock, Anthropic and more | `BedrockModel` in every lab |
| Multi-agent workflows | Several agents collaborate | Section 4 |
| Safety and monitoring | Hooks for guardrails, prompt security, performance | Section 7 |

### The agent loop (the most important picture)
```text
 PROMPT: "Write a short story about a robot who wants to be a painter."
   │ invoke the agent (the orchestrator)
   ▼
  ┌─► AGENT invokes the MODEL (LLM on Bedrock): conversation so far + tool descriptions
  │      ▼
  │   MODEL responds: text, or a request to use a tool
  │      ▼
  │   ◊ stop_reason?
  │   ├─ tool_use ─► AGENT executes the tool (image API, search, current_time, …)
  │   │                ▼
  │   │              the result is added to the conversation history
  │   │                │
  └───┼────────────────┘   go round again
      │
      └─ end_turn ─► AGENT returns the final response ─► RESULT to the user
```

| Step | What happens |
|---|---|
| 1 Invoke | The prompt goes to the agent, the central orchestrator |
| 2 Enter the loop | Thinking and acting repeat inside the loop |
| 3–4 Invoke model, get response | The agent sends the prompt + history; the model generates |
| 5 Reasoning | "To write a story I need a character, a setting, a plot and an ending" |
| 6 Tool selection | A plain story needs no tool. "…and include an image of the robot's first painting" would pick an image API |
| 7–8 Execute, return | The agent runs the tool; the result comes back |
| 9 Go round again | Call the model again with the updated context |
| 10–11 Final response, result | The agent collects everything and hands the story to the user |

| `stop_reason` | Means | Agent does |
|---|---|---|
| `tool_use` | "I need a tool. Run it and come back to me" | Executes the tool and loops |
| `end_turn` | "I'm done, here's my answer" | Ends the loop |
| `max_tokens` | Hit the length limit | (from the glossary) |

**The loop simulator's runs:**

| Prompt | Model calls | Tool calls | What the model asked for |
|---|---|---|---|
| "Explain Amazon Bedrock AgentCore in three sentences." | 1 | 0 | Nothing: `end_turn` straight away |
| "What time is it right now in Bangalore and in New York?" | 2 | 2 | `current_time("Asia/Kolkata")` + `current_time("America/New_York")` |
| "What is 18% GST on Rs 84,999? Give me the final price too." | 2 | 2 | `calculator("84999 * 0.18")` + `calculator("84999 * 1.18")`; ignores `current_time` |
| "Write a short story about a robot who wants to be a painter." | 1 | 0 | No tool needed |

**Strands in one sentence:** a **model**, **tools** and a **prompt**, plus the **agentic feedback loop**.

---

## 1.8 · Lab: your Hello World agent

| File | Purpose |
|---|---|
| `01_hello_agent.ipynb` | **Start here.** Model choice, one-line agent, own tool, prebuilt tool, system prompt |
| `hello_agent.py` | Smallest Strands agent, as a script |
| `hello_langgraph_agent.py` | Same idea in LangChain/LangGraph: ReAct agent with one tool |
| `requirements.txt` | Libraries for this section |
| `setup/check_setup.py` | Pre-flight: credentials, Region, model access |
| `setup/iam-policy-course.json` | IAM policy for every lab (**sandbox only**) |

**What you need:**
1. Python **3.10+** (3.11 or 3.12 recommended)
2. A **sandbox** AWS account (never production), Region **us-east-1**
3. AWS CLI v2, Git, Jupyter (Windows: run shell scripts from WSL or Git Bash)
4. Bedrock model access: **on by default**. ⚠️ Anthropic models need a **one-time "first time use" form** per account (or organisation). First-ever use also needs AWS Marketplace subscribe permissions and a valid payment method.
5. IAM permissions
6. A dev environment: your laptop (Option A) or SageMaker Studio (Option B)

| Model | ID in the code | Used for |
|---|---|---|
| Claude Sonnet 4.6 (default) | `global.anthropic.claude-sonnet-4-6` | Strong reasoning and tool use |
| Claude Haiku 4.5 | `global.anthropic.claude-haiku-4-5-20251001-v1:0` | Faster, cheaper: memory, evaluation judge, Lambda |
| Titan Text Embeddings v2 | `amazon.titan-embed-text-v2:0` | Embeddings for agent memory (Section 3) |

The `global.` prefix is a **cross-Region inference profile**: Bedrock routes each request to the Region that can serve it best, from any supported source Region, including India. Switch models with `export BEDROCK_MODEL_ID=…`.

```text
 One agent call, end to end
 Your code (laptop or Studio)
    ▼
 Credentials: SSO, keys, or role ........ "who are you, and are you allowed?"
    ▼
 Bedrock runtime in us-east-1
    ▼
 global. inference profile .............. routes the call to a Region with capacity
    ▼
 Claude Sonnet 4.6
    ▼
 the answer streams back to your code, token by token
 If anything fails, it's almost always the credentials/permissions or the Region.
```

**IAM:** `bedrock:InvokeModel` + `bedrock:InvokeModelWithResponseStream` (needed now) · `sagemaker:InvokeEndpoint` (only for SageMaker-hosted models) · `s3:GetObject` / `s3:PutObject` · `bedrock-agentcore:*` (Sections 3, 6, 7). *Analogy:* an office access card: credentials prove who you are, the policy decides which doors open.

| | Option A: laptop | Option B: SageMaker Studio |
|---|---|---|
| Credentials | `aws configure`, AWS SSO, or env vars | Automatic, from the execution role |
| IAM | Your user / role / SSO permission set | The execution role |
| Packages | `pip install` in a virtual environment | `%pip install` in the notebook |
| Compute | Your machine | JupyterLab space, **`ml.m5.large`+**, **≥ 20 GB** storage |

**Option A setup:**
```sh
aws configure        # or: aws configure sso && aws sso login --profile my-profile && export AWS_PROFILE=my-profile
python3 -m venv .venv && source .venv/bin/activate
pip install --upgrade pip boto3
export AWS_REGION=us-east-1
export AWS_DEFAULT_REGION=us-east-1
python setup/check_setup.py
```
**Option B path:** SageMaker AI console → **Domains** → your domain → **User profiles** → **Launch** → **Studio** → JupyterLab space (`ml.m5.large`, 20 GB) → **Run space** → **Open JupyterLab** → upload/unzip the code → run the install cell → **restart the kernel**.

**Flowchart: reading `check_setup.py`**
```text
 python setup/check_setup.py
        ▼
◊ Is Python older than 3.10?
│   └─ yes ─► warns: Python 3.10+ is required (3.11 or 3.12 recommended)
▼
◊ Does STS get_caller_identity() work?  ("who am I?")
│   └─ no ─► STOP: your CREDENTIALS are the problem, not your code
│             fix: aws configure, or aws sso login --profile my-profile
▼ yes  (prints Account, Caller, Region)
◊ Does runtime.converse(...) reply for each model? (capped at 10 tokens)
│   ├─ yes ─► prints the model ID with "ready" ✅
│   └─ no ──► problem is PERMISSIONS, the REGION, or MODEL ACCESS
│              (for Claude: submit the Anthropic first-time use form)
▼
 "If both models replied, you're ready for Section 1."
```

### Build it, step by step
**Step 1. Install:** `%pip install -q -r requirements.txt`, then restart the kernel. Pins: `strands-agents>=1.60.0,<2.0.0`, `strands-agents-tools>=0.8.9,<0.9.0`, `langchain>=1.4.0`, `langchain-aws>=1.8.0`, `langgraph>=1.2.0`, `boto3>=1.40.0`. Ranges mean "new enough, but not a breaking major version".

**Step 2. Choose the model:** `MODEL_ID = os.getenv("BEDROCK_MODEL_ID", "global.anthropic.claude-sonnet-4-6")`. An environment variable is a settings knob **outside** the code.

**Step 3. First agent:**
```text
 AGENT = MODEL (required) + TOOLS (optional) + SYSTEM PROMPT (optional)
         step 3             steps 4 and 5      step 6
```
```python
agent = Agent(model=model)
response = agent("Explain Amazon Bedrock AgentCore in three sentences.")
print("Stop reason:", response.stop_reason)               # end_turn: the loop ran once
print("Tokens used:", response.metrics.accumulated_usage) # e.g. 21 in + 112 out = 133
```
- **Streaming:** words appear live as they're generated.
- **Tokens** are what you pay for: input + output.
- `hello_agent.py` prints the answer **twice**: first streamed live, then `print(response)`. The dashes separate them.

**Step 4. Your own tool:**
```python
@tool
def current_time(timezone: str = "Asia/Kolkata") -> str:
    """Get the current date and time in a given IANA timezone.

    Args:
        timezone: IANA timezone name, for example "Asia/Kolkata" or "America/New_York".
    """
    return datetime.now(ZoneInfo(timezone)).strftime("%A, %d %B %Y %I:%M %p %Z")

agent = Agent(model=model, tools=[current_time])
agent("What time is it right now in Bangalore and in New York?")
```

| Part | Becomes |
|---|---|
| `@tool` decorator | Registers the function as a tool the agent can offer |
| Type hints `timezone: str = "Asia/Kolkata"` | The **input schema**: one optional string with a default |
| Docstring | The **description** the model reads to decide **when** to call it |

The model **never sees your code**. It only sees the name, the description and the schema. *Analogy:* a restaurant menu: the waiter recommends a dish only from what the menu says.

**Step 5. Prebuilt tool:**
```python
from strands_tools import calculator
agent = Agent(model=model, tools=[calculator, current_time])
agent("What is 18% GST on a laptop that costs Rs 84,999? Give me the final price too.")
```
GST = 84,999 × 0.18 = **₹15,299.82**; final price = **₹1,00,298.82**. The agent has two tools but **uses only the one it needs**. LLMs are unreliable at arithmetic in their head.

**Step 6. System prompt:** sets the role, tone and rules for **every turn** ("patient tutor… one real-world analogy… under 120 words"). *Analogy:* the day-one briefing for a new employee.

### The same idea in LangGraph
`hello_langgraph_agent.py` uses LangChain's `create_agent` (runs on the LangGraph runtime and **replaces `langgraph.prebuilt.create_react_agent`**) to build a **ReAct** agent: reason, act, observe, repeat.
```text
 human: Please greet Alice and Bob.
 ai:    I'll greet both Alice and Bob for you!   ← asks for greet("Alice"), greet("Bob")
 tool:  Hello, Alice! Welcome to the world of AI agents.
 tool:  Hello, Bob! Welcome to the world of AI agents.
 ai:    I've greeted both Alice and Bob!
```

| Idea | Strands | LangChain / LangGraph |
|---|---|---|
| Model | `BedrockModel(model_id=…)` | `init_chat_model(…, model_provider="bedrock_converse")` |
| Tool | `@tool` from `strands` | `@tool` from `langchain.tools` |
| Agent | `Agent(model, tools, system_prompt)` | `create_agent(model, tools, system_prompt)` |
| Run | `agent("…")` | `agent.invoke({"messages": […]})` |

| | Strands | LangChain | LangGraph |
|---|---|---|---|
| Approach | Agent-first: model + tools + prompt | Building blocks: prompts, parsers, loaders | Stateful graph orchestration |
| Boilerplate | Minimal | Moderate | More setup, more control |
| State | Built in (+ AgentCore Memory) | Manual | Built in, with checkpointers |
| Best for | Fast, AWS-native agents | RAG pipelines, integrations | Loops, branches, human-in-the-loop |

| If you need… | Choose |
|---|---|
| An agent fast on AWS | Strands |
| A simple LLM chain, no agent loop | LangChain |
| Complex orchestration or multi-agent | LangGraph, or Strands graph/swarm |
| State that persists across sessions | Either, with AgentCore Memory |
| Production on AWS | Either, on AgentCore Runtime |

*Analogy:* Strands = an automatic car · LangChain = a box of Lego · LangGraph = designing a metro map.

### When something goes wrong
| Error | Fix |
|---|---|
| `AccessDeniedException` calling Bedrock | Check IAM and `AWS_REGION`; for Claude, submit the Anthropic first-time use form |
| `ValidationException … model identifier is invalid` / "on-demand throughput isn't supported" | Use an inference-profile ID (`global.` or `us.`) |
| `ResourceNotFoundException … Legacy model` | Model retired. Set `BEDROCK_MODEL_ID` to a current one |
| `ThrottlingException` | Too many requests. Wait and retry; use Haiku for bulk runs |
| "token has expired" | SSO session ended. Run `aws sso login --profile my-profile` |
| `ModuleNotFoundError` in a notebook | Run the `%pip install` cell, then restart the kernel |

**Cost:** this section creates **no AWS resources**. You pay only per model call (a few cents). Nothing to clean up.

---

## Flashcards (cover the Answer columns)

| Question | Answer | Question | Answer |
|---|---|---|---|
| 4 walls of a plain LLM? | Cutoff · no private data · no live data · can't act | 2 fixes without retraining? | RAG (knows more) · agents (does things) |
| Why not fine-tune? | Slow, costly, stale again when data changes | R-A-G? | Retrieve · Augment · Generate |
| RAG's 2 phases? | Prepare once (1–4) · answer every request (5–7) | 7 RAG steps? | Load, chunk, embed, store, retrieve, rerank, generate |
| Which RAG step is optional? | 6, filter and rerank | Ingestion? | Loading documents into the system |
| 2 reasons to chunk? | Context window limit · lost-in-the-middle | Usual chunk size? | A few hundred words, a little overlap |
| Embedding? | Vector of numbers capturing meaning | Titan v2 default dimensions? | 1,024 |
| Similarity search? | Find stored vectors closest to the query vector | Top k? | How many closest chunks to return |
| Reranking? | Slower, more careful second scoring | FAISS is good for? | Experiments, notebooks, small in-memory indexes |
| pgvector fits when? | You already run Postgres (RDS / Aurora) | Agent's 3 abilities? | Plan · act · reason, in a loop |
| Agent parts? | Prompt · LLM · plan · tools · memory | Which part is the brain? | The LLM (the agent coordinates) |
| Agentic RAG? | Retrieval is one tool the agent chooses | Traditional RAG flaw? | Always retrieves, even when it can't help |
| 3 AWS tiers? | Apps · managed (Bedrock, AgentCore) · DIY (SageMaker AI) | This course's tier? | Managed solutions |
| Bedrock = ? | Model as a service, one API, pay per token | SageMaker AI endpoint = ? | Platform as a service, you keep it running |
| Bring a tuned model to Bedrock? | Custom Model Import | Managed RAG in Bedrock? | Knowledge Bases |
| STDIO vs HTTP(S)? | Same machine vs over the network | 6 stages? | LLM, +RAG, augmented, workflow, autonomous, multi-agent |
| Augmented LLM's 3 pillars? | Retrieval · tools · memory | Workflow vs autonomous? | Has a finish line vs keeps looping |
| Autonomy limits? | Max trade size, allowed instruments, kill switch, log | Integrations without a standard (3×4)? | 12; with a protocol 3+4 = 7 |
| MCP connects? | Agent to tools (down) | A2A connects? | Agent to agent (across) |
| MCP's 4 parts? | Host · client · server · data sources | Client-to-server ratio? | One-to-one |
| An MCP server offers? | Tools · resources · prompts | MCP call method? | `tools/call` (discover with `tools/list`) |
| MCP origin and owner? | Anthropic 2024 → Agentic AI Foundation | A2A origin? | Google 2025, also in the Agentic AI Foundation |
| Agent Card path? | `/.well-known/agent-card.json` | A2A task states? | submitted → working → completed |
| Strands approach? | Model-driven: goal + tools, model decides | `tool_use` means? | Run the tool and come back |
| `end_turn` means? | Done: the loop ends | Tool: what does the model read? | Name, docstring (description), type hints (schema) |
| `global.` prefix? | Cross-Region inference profile | First Claude `AccessDeniedException`? | Submit the Anthropic first-time use form |
| STS fails in check_setup? | Credentials problem | converse fails, STS OK? | Permissions, Region or model access |
| Why print twice in hello_agent.py? | Streamed live + `print(response)` | GST on Rs 84,999 at 18%? | ₹15,299.82 → ₹1,00,298.82 |
| LangGraph replacement for create_react_agent? | `create_agent` from `langchain.agents` | Section 1 clean-up? | None: no resources created |

---

## Self-test (the page's 10)

1. Leave policy changed last week, model trained last year. Fix without retraining? → **RAG: retrieve the current policy into the prompt**
2. Why chunk documents? → **Limited context window + lost-in-the-middle**
3. Top k = 3 means? → **Return the 3 most similar chunks**
4. The agent's "brain"? → **The LLM**
5. Which AWS tier does the course use? → **Managed solutions: Bedrock + AgentCore**
6. Weather API on an MCP server + another company's booking agent? → **MCP for the API, A2A for the agent**
7. `stop_reason = tool_use`, what next? → **The agent runs the tool and sends the result back to the model**
8. What does the model read to decide whether to call a `@tool`? → **The docstring and type hints**
9. Agentic workflow vs autonomous agent? → **A workflow finishes at its goal; an autonomous agent keeps looping with self-correction**
10. "On-demand throughput isn't supported"? → **Use an inference-profile ID such as `global.anthropic.claude-sonnet-4-6`**
