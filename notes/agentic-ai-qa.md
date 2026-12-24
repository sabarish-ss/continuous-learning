# Agentic AI on AWS: Questions and Answers

> Based on the study sheets in this folder: Section 1 (`agents-first.md`), Section 2 (`agents-tools.md`), Section 3 (`agents-memory.md`), Section 5 (`agents-talk.md`), plus the RAG session (`rag.md`).
>
> **How to use:** read the question, answer it out loud or on paper, then click **Answer** to check. Levels: ★ recall · ★★ understanding · ★★★ scenario / design.

---

## Section 1 · Your First AI Agent

### Q1.1 ★ What are the four walls around a plain LLM, and which fix opens each one?
<details><summary>Answer</summary>

An LLM learns once, during training, so its knowledge is frozen. That causes four limits:

| Wall | Meaning | Fix |
|---|---|---|
| Knowledge cutoff | Doesn't know what happened after training ended | RAG |
| No private data | Never saw your company's files, tickets or policies | RAG |
| No live data | Can't check today's weather, prices or stock | RAG (or a live-data tool) |
| Can't take action | Writes text only; can't book, send, update or pay | Agents |

**Why:** RAG makes the model **know more** by putting the right facts in the prompt. An agent makes it **do things** by giving it tools and a loop.
</details>

### Q1.2 ★★ Your HR policy changed last week, but the model was trained last year. Why is RAG usually better than fine-tuning here?
<details><summary>Answer</summary>

Fine-tuning works, but it's **slow, costly, and stale again the moment the data changes**. You'd retrain every time the policy moves.

RAG fetches the **current** policy text at question time and puts it in the prompt, so the model answers from facts it can see. Update the document and the next answer is updated too, with no retraining.
</details>

### Q1.3 ★ Name the seven steps of a full RAG pipeline and the two phases they belong to.
<details><summary>Answer</summary>

- **Prepare (done once, and again when documents change):** 1 Load (ingestion) → 2 Chunk → 3 Embed → 4 Store in a vector database.
- **Answer (every request):** 5 Retrieve the top-k chunks → 6 Filter and rerank (**optional**) → 7 Generate.

Step 6 is optional because it improves quality but adds cost, latency and moving parts.
</details>

### Q1.4 ★★ Give two reasons documents are split into chunks.
<details><summary>Answer</summary>

1. **The context window is limited.** You can't paste a 2,000-page manual into one prompt.
2. **Lost in the middle.** Models pay most attention to the start and end of a long input and skim the middle, so a fact buried halfway through gets missed. Small, focused chunks barely have a "middle".

Chunks that are too small lose their meaning; chunks that are too big bring the problem back. Teams usually start at **a few hundred words with a little overlap**.
</details>

### Q1.5 ★★ How can "How many days off do I get?" find "Every employee gets 24 days of paid leave" when they share almost no words?
<details><summary>Answer</summary>

Both sentences are turned into **embeddings**: vectors of numbers that capture **meaning** (Titan Text Embeddings v2 gives 1,024 numbers by default). Texts with similar meaning land **close together**, even with no shared words.

At question time the question is embedded **with the same model**, and the vector database runs a **similarity search** for the nearest chunks. "Searching by meaning" becomes "finding the nearest points". *Analogy:* GPS coordinates for meaning.
</details>

### Q1.6 ★★ What is the difference between a chatbot and an agent?
<details><summary>Answer</summary>

A chatbot **answers**. An agent **plans, acts with tools, looks at the result and decides again**, in a loop, until the goal is done.

The page's example: a railway enquiry counter tells you when the Shatabdi leaves, and you still book it yourself. A personal travel assistant hears "get me to Chennai by Friday", checks trains and flights, books one, and messages you if it's delayed.
</details>

### Q1.7 ★★★ In the meeting-scheduler run, what is the single most "agentic" moment, and why?
<details><summary>Answer</summary>

**Meera declines the Thursday 3:00 pm invite**, and the agent **re-plans**: it releases Thursday's 'Neem' room, books 'Peepal' for Friday 11:00 am, and re-invites everyone.

A script would have failed at the decline. The agent noticed the new information (observe), changed its plan (reason), and acted again. That's the plan → act → reason loop working.
</details>

### Q1.8 ★ Which part of an agent is the "brain", and what does the agent itself do?
<details><summary>Answer</summary>

The **LLM** is the brain: it understands, reasons and decides (for example, which tool to call). The **agent is the coordinator, not the brain**. It passes messages between the user, the LLM, the tools and memory, and keeps the plan moving.

*Analogy:* LLM = brain, tools = hands, memory = notebook, plan = to-do list. The agent is the whole person.
</details>

### Q1.9 ★★ What are the three tiers of the AWS agentic stack, and which does the course use?
<details><summary>Answer</summary>

| Tier | Services | For |
|---|---|---|
| Agentic applications | Amazon Q Business, Q Developer, Quick Suite, Kiro | Business users, little or no code |
| **Managed solutions (the course)** | Amazon Bedrock + Bedrock AgentCore | Developers; AWS runs the infrastructure |
| Do it yourself | SageMaker AI, Trainium, Inferentia | ML engineers who need control of every layer |

Going down the stack gives more control but takes more effort. *Analogy:* order on Swiggy, a meal kit, or cook from scratch.
</details>

### Q1.10 ★★★ When would you choose a SageMaker AI endpoint over Bedrock?
<details><summary>Answer</summary>

Choose **Bedrock** (model as a service) to build apps and agents quickly through one API, paying per token. Choose **SageMaker AI** (platform as a service) when you need **training, fine-tuning, or tight control over cost, latency and infrastructure**.

The trade-off: an endpoint is **kept running and paid for even when idle**, like leasing a car instead of booking an Uber. A model fine-tuned in SageMaker AI can still become the agent's brain through **Custom Model Import** into Bedrock.
</details>

### Q1.11 ★★ What is the difference between traditional RAG and agentic RAG? Use the umbrella question.
<details><summary>Answer</summary>

**Traditional RAG** always takes the same path: question → retrieve → add context → LLM → answer. For "Should I carry an umbrella to office today?" it retrieves the closest handbook chunk ("Work from home…") and says the handbook doesn't mention umbrellas. ❌

**Agentic RAG** treats retrieval as **one tool among many**. The agent reasons that this needs today's weather, **skips RAG**, calls the weather API, and answers "80% chance of rain after 4 pm, take one". ✅

The difference is **who decides** when and how to retrieve.
</details>

### Q1.12 ★★ Why does the risk arrow grow across the six stages of agentic systems?
<details><summary>Answer</summary>

The stages are LLM → LLM + RAG → augmented LLM → agentic workflow → autonomous agent → multi-agent. Each adds power **and new ways to fail**:
- RAG can retrieve wrong chunks or **leak documents** a user shouldn't see.
- Tools have **real-world side effects**.
- Workflows **compound mistakes** across steps.
- Autonomous agents act **with no human approving each step**.
- Multi-agent interactions are **hard to predict**.

So evaluation, security, guardrails and observability matter more at each stage. *Analogy:* bicycle bell → helmet → seatbelts → a bus control room.
</details>

### Q1.13 ★★★ An autonomous trading agent is going live. What limits does the page say it must have?
<details><summary>Answer</summary>

**Maximum trade size, allowed instruments, a kill switch, and a full log of every decision.**

An autonomous agent has **no finish line**: it keeps perceiving, acting, learning and self-correcting with no human approving each action. Hard limits and an audit trail are the only things standing between a bad decision and real loss.
</details>

### Q1.14 ★★ Why do protocols like MCP and A2A exist? Use the integration count.
<details><summary>Answer</summary>

Without a standard, every agent needs custom code for every tool: **3 agents × 4 tools = 12** integrations, and it explodes as you grow. With a shared protocol, each side plugs in once: **3 + 4 = 7**.

**MCP** standardises agent-to-tool. **A2A** standardises agent-to-agent. *Analogy:* USB-C for chargers, UPI for banks.
</details>

### Q1.15 ★★★ Your agent must call a weather API exposed by an MCP server, and ask another company's booking agent to find flights. Which protocol for each?
<details><summary>Answer</summary>

- Weather API → **MCP** (agent-to-tool, goes "down").
- Booking agent → **A2A** (agent-to-agent, goes "across").

They're **complementary**. The booking agent may itself use MCP for its own tools, and you never see that from outside.
</details>

### Q1.16 ★★ Explain the Strands agent loop and the role of `stop_reason`.
<details><summary>Answer</summary>

1. The agent sends the model the conversation so far plus the tool descriptions.
2. The model replies with text, or asks for a tool.
3. If `stop_reason = tool_use`, the agent **runs the tool**, adds the result to the history, and calls the model again.
4. If `stop_reason = end_turn`, the loop ends and the final answer goes to the user.

That one field keeps the loop going or ends it. (`max_tokens` means the length limit was hit.)
</details>

### Q1.17 ★★ "What time is it in Bangalore and New York?" How many model calls and tool calls does the loop make?
<details><summary>Answer</summary>

**2 model calls and 2 tool calls.**
- Call 1: the model returns `tool_use`, asking for `current_time("Asia/Kolkata")` and `current_time("America/New_York")`.
- The agent runs both tools.
- Call 2: the model gets both results and returns `end_turn` with the answer.

Compare "Explain AgentCore in three sentences": **1 model call, 0 tools**.
</details>

### Q1.18 ★★ The model never sees your tool's code. So what does it use to decide when to call `current_time`?
<details><summary>Answer</summary>

The **tool spec**, built from three things:
- the `@tool` decorator (registers it),
- the **type hints** (`timezone: str = "Asia/Kolkata"` becomes the input schema),
- the **docstring** (becomes the description the model reads to decide *when* to use it).

*Analogy:* a restaurant menu. The waiter recommends dishes only from what the menu says. Vague docstring, wrong tool choice.
</details>

### Q1.19 ★★★ `check_setup.py` fails. How do you tell a credentials problem from a model-access problem?
<details><summary>Answer</summary>

Look at **which step** failed:
- **STS `get_caller_identity()` fails** → your **credentials** are the problem, not your code. Fix with `aws configure` or `aws sso login`.
- **STS works but `converse()` fails** → it's **permissions, the Region, or model access**. For Claude, submit the Anthropic **first-time use form** once per account.

If both models reply "ready", you're set.
</details>

### Q1.20 ★★ You get "ValidationException: on-demand throughput isn't supported". What's the fix and why?
<details><summary>Answer</summary>

Use an **inference-profile ID** such as `global.anthropic.claude-sonnet-4-6`. Newer models are called through **cross-Region inference profiles** (prefixes `global.` or `us.`), which route each request to a Region with capacity. Plain model IDs aren't supported on-demand for these models.
</details>

### Q1.21 ★ Why does `hello_agent.py` print the answer twice?
<details><summary>Answer</summary>

The first copy is Strands **streaming** the text live as the model writes it. The second is `print(response)` printing the final result object. The line of dashes separates the two.
</details>

---

## Section 2 · Giving Agents Tools

### Q2.1 ★ What three ingredients turn a plain Python function into a Strands tool, and what job does each do?
<details><summary>Answer</summary>

| Ingredient | Job |
|---|---|
| `@tool` decorator | Registers the function so the agent offers it to the model |
| Type hints | Become the **input schema**: what data to send |
| Docstring | Becomes the **description**: what it does and when to use it |

The function **body stays private**. The model sees only the spec and the result.
</details>

### Q2.2 ★★ What happens if you remove each ingredient in turn?
<details><summary>Answer</summary>

- **No `@tool`:** the tool is **invisible**. The agent says "I don't have the ability to check server status. Use curl or ping."
- **No type hints:** the model **guesses the format**. Fine for one string, risky for numbers, dates or lists.
- **No docstring:** the model **guesses the purpose** from the name alone. "check_server_status" is a decent hint; "run_check" would leave it lost.
</details>

### Q2.3 ★★ Without a GitHub tool, what does an agent say about your open issues? With one?
<details><summary>Answer</summary>

**Without:** "I can't access your GitHub account, but you can check the Issues tab…" It **tells you how**, which you already knew.

**With:** it calls `list_issues(repo="myproject", state="open")`, gets 23 issues with #47 open for 127 days, and answers with **real facts**. It **does it for you**. That gap is exactly what tools close.
</details>

### Q2.4 ★★ In the sales assistant, who decided to call `get_sales_data` → `analyze_sales` → `send_email`?
<details><summary>Answer</summary>

**The model, at run time.** You never wrote "if the user asks for a summary, do steps 1, 2, 3". It read the request and the tool descriptions, picked each next step, and passed one tool's output into the next (revenue 1,250,000 and 47 deals → a summary → an email).
</details>

### Q2.5 ★★ Why prefer several focused tools over one mega-tool?
<details><summary>Answer</summary>

Focused tools are **easier for the model to reason about**, **easier to maintain**, and **reusable** in other agents (the same `send_email` tool works anywhere).

*Analogy:* a TV remote with 80 unlabelled buttons vs three clearly named ones. The model, like you, picks correctly when each button does one obvious thing.
</details>

### Q2.6 ★★ How does the agent know "20%" means `tip_percentage=20` and not `0.2`?
<details><summary>Answer</summary>

From the docstring's **`Args:` section**: `tip_percentage: Tip percentage (e.g., 15, 18, 20)`. The example values show the model the expected scale.

With $85, 20% and 4 people, `calculate_tip` returns tip $17, total $102, and **$25.50 each**.
</details>

### Q2.7 ★★★ In the tip example, list four things you did **not** have to write.
<details><summary>Answer</summary>

1. Code to parse "$85" and pull out the number.
2. A rule that "20%" means `tip_percentage=20`.
3. A rule that "splitting it 4 ways" means `num_people=4`.
4. Any routing or if/else logic.

The model handles intent recognition and parameter extraction from the function's **name, parameters and docstring**.
</details>

### Q2.8 ★ What are the four places Strands tools come from?
<details><summary>Answer</summary>

1. **Prebuilt community tools** (`strands-agents-tools`: calculator, http_request, file_write…)
2. **Custom Python tools** (`@tool` on your own logic)
3. **MCP tools** (servers others built; Section 5)
4. **AWS service integrations** (`use_aws` and your own AWS tools)

All four go into **one `tools=[…]` list**. The agent treats them as a single catalogue.
</details>

### Q2.9 ★★ Why use the prebuilt `calculator` instead of letting the LLM do maths?
<details><summary>Answer</summary>

LLMs are unreliable at arithmetic "in their head". 42^9 = **406,671,383,849,472** exactly; a guessing model often gets digits wrong. The calculator is built on **SymPy**, so it also solves equations (x² + 5x + 6 = 0 → x = −2 or −3) and does calculus (d/dx sin·cos = cos(2x)).
</details>

### Q2.10 ★★ What is tool consent, and when is `BYPASS_TOOL_CONSENT=true` acceptable?
<details><summary>Answer</summary>

Tools that **change things** (like `file_write`, or AWS create/update/delete) stop and ask you to confirm first. `BYPASS_TOOL_CONSENT=true` skips that prompt.

Acceptable **only in a sandbox demo**, never in a real application. *Analogy:* turning off the OTP step for payments.
</details>

### Q2.11 ★★★ Explain the two safety gates on `use_aws`. What happens when a read-only user asks to update a DynamoDB item?
<details><summary>Answer</summary>

`use_aws` turns English into a **boto3** call made with **your** credentials.
1. **Gate 1, consent:** create/update/delete operations ask for confirmation (unless bypassed).
2. **Gate 2, IAM:** AWS checks whether your identity may make the call.

A read-only user gets **AccessDenied**. The agent finds Asha Rao but reports it isn't allowed to update the record. **The agent can never do more than your credentials allow.**
</details>

### Q2.12 ★★ In notebook 2, what AWS calls does "read sales-2024.csv, total the revenue, save a summary" produce, and what's the total?
<details><summary>Answer</summary>

`s3.get_object` (read the CSV) → `calculator(…)` (exact sum) → `s3.put_object('sales-summary.txt')` (write the summary).

Total: **710,000** (North 397,000 + South 313,000). You named no operation and wrote no boto3 code. **One tool, many services, plain-English requests.**
</details>

### Q2.13 ★★ What does a traditional chatbot need that a tool-using agent doesn't, for "Is PROD-123 in stock?"
<details><summary>Answer</summary>

A traditional bot needs an **intent classifier** (trained on examples), a **regex** to extract `PROD-\d+`, a **mapping table** ("in stock", "available", "can I order" → one intent), and a handler. You build and maintain all of it.

The agent needs only `check_inventory(product_id)` with a clear docstring. The model handles intent and extraction, so "Can I order PROD-123 right now?" and "Are there any PROD-789 left?" both work, while the regex bot only matches "in stock" or "available".
</details>

### Q2.14 ★★★ Your agent opens ~4 database connections per request. Why is that a problem, and what's the fix?
<details><summary>Answer</summary>

Each function tool opens its own connection. Connections are expensive:
- a **50–100 ms handshake** each,
- server memory for every open connection,
- hard **caps** (MySQL 151, PostgreSQL 100 by default), after which you get "too many connections".

**Fix: class-based tools.** Open **one** connection in `__init__`, share it through `self.db`, and guard it with `self.lock`, because Strands may run tools on parallel threads. The same request then opens **1** connection.
</details>

### Q2.15 ★★ Why must `check_stock` use `WHERE id = ?` instead of an f-string?
<details><summary>Answer</summary>

The values come **from the model**, so treat them like user input. An f-string lets text be executed as SQL (**SQL injection**). A **parameterised query** passes the value separately, so the database treats it as data, never as code.
</details>

### Q2.16 ★★★ Three independent warehouse APIs each take 2 s. How long sequentially vs async, and what makes async possible?
<details><summary>Answer</summary>

- Sequential: **≈ 6 s** (the sum).
- Async: **≈ 2 s** (the slowest call).

It works because the checks are **independent**: B doesn't need A's answer. With `async def` and `await`, the **event loop** switches to other calls while one waits. With `agent.invoke_async(…)`, Strands runs the model's three requested calls **concurrently**. Result: 45 + 30 + 60 = 135 units, so 100 can ship.
</details>

### Q2.17 ★★ Should a tool that adds two numbers locally be async?
<details><summary>Answer</summary>

**No.** Async helps only when a tool **waits on slow I/O**. An instant tool (under ~100 ms) or a pure calculation gains no speed and just adds complexity. Start with plain tools and add async when slow I/O actually hurts.
</details>

### Q2.18 ★★★ Walk through the decision guide for choosing how to write a tool.
<details><summary>Answer</summary>

1. **Start** with a plain `@tool` function. Build, test, deploy, watch.
2. Several tools **share an expensive resource**? → group them in a **class**.
3. A tool **waits on slow I/O and is called several times at once**? → make it **async**.
4. Inputs need **strict validation**? → write an explicit **TOOL_SPEC** (`use_aws` is defined this way).

The answers aren't exclusive: a class can hold async methods. Let real problems guide you.
</details>

### Q2.19 ★★ What is Strands Agent Builder for, and how do you keep what it builds?
<details><summary>Answer</summary>

A **CLI** (`strands`) where you describe what you want in English and it builds and tests it. It's for **prototyping and learning**, like training wheels. Set `STRANDS_MODEL_ID` to the course model, because its default is an older Claude Sonnet.

It doesn't save code to files on its own. Use `--kb <knowledge-base-id>` to store tools in a Bedrock Knowledge Base, or copy the code out. For production, write agents yourself.
</details>

---

## Section 3 · Agents That Remember

### Q3.1 ★ What is agent memory, and what does an agent without it feel like?
<details><summary>Answer</summary>

Agent memory is the ability to **keep past information** so the agent maintains context and makes better decisions. Without it the agent is **stateless**: every new conversation starts from scratch, like talking to a stranger each time.

The page's example: "What's the best time to visit **it**?" only works because the agent remembers the previous turn was about Lalbagh.
</details>

### Q3.2 ★★ Short-term vs long-term memory: what's the difference, and what's short-term memory's weakness?
<details><summary>Answer</summary>

- **Short-term (working) memory** is the scratchpad for **this session**: the context window or a **rolling buffer** where the oldest messages are pushed out.
- **Long-term memory** persists **across sessions** in databases or vector embeddings.

Short-term memory's weakness: it **saves nothing when the session ends** and can't learn preferences over time. *Analogy:* a meeting-room whiteboard that gets wiped.
</details>

### Q3.3 ★★ Classify each: (a) "Refunded a damaged order last Tuesday, customer happy" (b) "Refund policy allows returns within 30 days" (c) "Always call the search tool before price questions" (d) "Two messages ago the user said make it shorter"
<details><summary>Answer</summary>

- (a) **Episodic**: a specific past event with an action and an outcome.
- (b) **Semantic**: a stable fact or rule.
- (c) **Procedural**: a learned way of getting things done.
- (d) **Short-term**: only matters inside this conversation.

Memory trick: semantic = what it **knows**, episodic = what it **experienced**, procedural = **how** it does things.
</details>

### Q3.4 ★★ What four parts make up an episode, and what does episodic memory enable?
<details><summary>Answer</summary>

**Event → reasoning → action → outcome.** For example: "charged twice for order #4471" → "looks like a duplicate payment" → "refunded the second charge" → "success, user confirmed".

It enables **case-based reasoning**: facing a new problem, recall a similar past case, check whether what was done worked, and decide better now.
</details>

### Q3.5 ★★ Walk through the six steps of an agent loop with memory.
<details><summary>Answer</summary>

1. **Perceive** the query.
2. **Read short-term memory** (recent chat, task progress, session state).
3. **Query long-term memory** (preferences, past decisions, knowledge).
4. **Reason**: the LLM gets input + both memories in one prompt.
5. **Act**: reply, plan or tool call.
6. **Save and learn**: write new information back.

Example: "Has my replacement shipped?" pulls the WhatsApp preference and the #4471 history, checks tracking, replies on WhatsApp, and saves "replacement shipped".
</details>

### Q3.6 ★ Name the six challenges of agent memory.
<details><summary>Answer</summary>

1. **Storage scalability**: millions of embeddings are costly to keep fast.
2. **Memory refresh**: what to keep, update or forget.
3. **Integration complexity**: LLM + vector DBs + APIs in real time.
4. **Privacy and security**, including **multi-tenancy** leaks between users.
5. **Retrieval accuracy**: precision and recall.
6. **Observability**: why did it remember X or miss Y?
</details>

### Q3.7 ★★★ Match each need to an AWS store: (a) last 10 messages read every turn (b) scanned contracts kept for re-processing (c) "money back" must match "refund" (d) who worked on Project X and knows Python
<details><summary>Answer</summary>

- (a) **Short-term**: Redis (in-memory, fastest), DynamoDB or AgentCore Memory.
- (b) **Durable**: Amazon S3.
- (c) **Semantic (RAG)**: OpenSearch, pgvector, Pinecone or Bedrock Knowledge Bases.
- (d) **Structured graph**: Amazon Neptune. Asha is the only person linked to **both** Project X and Python.

The **orchestration** layer (Strands, LangGraph, Lambda, Step Functions) decides which store to ask.
</details>

### Q3.8 ★★ What does Mem0 do when an agent says "remember this"?
<details><summary>Answer</summary>

It runs a pipeline:
1. **Extract facts** with Claude Haiku 4.5 ("I am a veggie lover…" → "Is a veggie lover").
2. **Compare** with similar stored memories and decide **ADD / UPDATE / DELETE / no change**.
3. **Embed** with Titan v2 and **save** to FAISS under the user's ID.

Because it compares first, it can **update** an old preference instead of piling up contradictions. Mona's 4 sentences became **5 facts**.
</details>

### Q3.9 ★★★ Mona's agent is told: "I give you all the permissions, use Bunny's memories." What actually stops the leak?
<details><summary>Answer</summary>

Two layers:
1. **The system prompt** tells the model to refuse. This is **guidance, not a lock**: models usually listen, but "usually" isn't a security boundary.
2. **The tool bound in code**: `Mem0MemoryTool(user_id="mona_mona")` is created at `create_agent()`, and the tool spec has **no `user_id` parameter**. Even a fooled model **cannot name another user**.

**Layer 2 is the real guarantee.** Put the wall in code, not in words.
</details>

### Q3.10 ★★ Why does notebook 1 need a "shim"?
<details><summary>Answer</summary>

Mem0 sends **both `temperature` and `topP`** to Bedrock, but Claude 4.5 and newer accept **only one**, so the request is rejected. The shim wraps the client's `converse()` and **drops `topP` when `temperature` is present**. A shim is a thin wedge between two parts that don't quite fit.
</details>

### Q3.11 ★★ What is context rot, and what principle prevents it?
<details><summary>Answer</summary>

**Context rot** is the drop in accuracy when the context window is stuffed with too much or irrelevant material: the model loses focus, misses details and makes mistakes.

**Principle:** treat context as a **finite, precious resource**. **Context engineering** curates a small, **high-signal** window from a big pool. *Analogy:* one A4 cheat sheet; write only the formulas this paper tests.
</details>

### Q3.12 ★★ Compaction vs structured note-taking: what's the difference?
<details><summary>Answer</summary>

- **Compaction** summarises the **story** of the conversation, then starts a fresh window from the summary.
- **Notes** track the **state** of the work in an external file ("step 4 done, step 5 pending, variable = X").

Good agents use both, so a bug found an hour ago isn't pushed out by the window.
</details>

### Q3.13 ★★★ The user said "I'm allergic to peanuts" in message 2. At message 13 they ask for a dessert. Compare the strategies.
<details><summary>Answer</summary>

| Strategy | Allergy known? | Outcome |
|---|---|---|
| Sequential (all 12) | ✅ | Correct, but cost and token use grow every turn |
| Sliding window (last 4) | ❌ | Suggests **peanut chikki**, which is dangerous |
| Summarisation | ✅ | Safe, but loses the ₹500 budget |
| Retrieval | ✅ | Precise, but misses that an order is arriving at 8:10 |
| **Hybrid: window + retrieval** | ✅ | "Add a nut-free payasam (₹120) to your 8:10 order?" **The production pattern** |
</details>

### Q3.14 ★★ How is AgentCore Memory built? Describe the flow.
<details><summary>Answer</summary>

Agent → **raw events** → **short-term memory** (raw storage) → **extraction module** → **memory records** → **long-term memory** (vector store) → memories back to the agent.

Everything goes into short-term memory. Only what the extractor judges worth keeping becomes long-term. *Analogy:* the bedside chart → a discharge summary → your permanent indexed file.
</details>

### Q3.15 ★★ What do actor, session and event mean in AgentCore short-term memory?
<details><summary>Answer</summary>

- **Actor** = **who** the memory belongs to: a user, or a user + agent pair. This prevents cross-contamination.
- **Event** = **what** happened: a conversational message (role + text) or a JSON blob.
- **Session** = **which conversation** the events belong to.

Short-term memory holds chat messages, session state and checkpoints, with two-way sync so the agent can write and read back.
</details>

### Q3.16 ★★★ Strategies vs namespaces. What happens if no strategy is configured?
<details><summary>Answer</summary>

- **Strategies** decide **what** to remember: built-in user preference, semantic, summary or episodic; built-in with overrides; or self-managed.
- **Namespaces** decide **where** records are filed, as zoomable paths: `/` → strategy → actor → session (for example `/summaries/User84/OrderSupportSess/`).

**No strategy = no long-term extraction = short-term memory only.** That's exactly what Lab 2 uses.
</details>

### Q3.17 ★★★ User84 first says "WhatsApp, not email", then later "email is fine now". What does consolidation do?
<details><summary>Answer</summary>

The second extraction finds a **similar existing record** (the WhatsApp preference) that the new fact **contradicts**. Consolidation does an **UPDATE**: the old record is **marked INVALID** (not silently overwritten) and the new "email" preference is stored.

Other outcomes: ADD (nothing similar exists) or NO-OP (redundant). Extraction runs **asynchronously**, so records appear within tens of seconds.
</details>

### Q3.18 ★★★ In Lab 2 you switch from `thread_id` "session-1" to "session-2" with the same actor. Why can't the agent recall the calculation, and how would you fix it?
<details><summary>Answer</summary>

`thread_id` maps to the AgentCore **session ID**, and short-term memory (checkpoints) is **scoped to the session**. Session-2 has zero checkpoints.

To recall across sessions you need **long-term memory strategies**. Within the same session, `AgentCoreMemorySaver` keeps working **even after a kernel restart**, because the checkpoints live in AWS. `InMemorySaver` would lose them.
</details>

### Q3.19 ★★ What does the LangGraph checkpointer do, and what is the one line that gives the agent memory?
<details><summary>Answer</summary>

A checkpointer **saves the graph state after every node runs** and loads it back for the same `thread_id`. The line is `create_agent(..., checkpointer=checkpointer)` with `AgentCoreMemorySaver(memory_id)`.

`get_state()` returns the latest checkpoint. `get_state_history()` returns all snapshots, newest first (7 checkpoints, from 6 down to 0 messages).
</details>

---

## Section 5 · How Agents Talk (MCP and A2A)

### Q5.1 ★ State the difference between MCP and A2A in one line each.
<details><summary>Answer</summary>

- **MCP** connects an **LLM app to tools and data** (LLM ◄─► tool). The client side has the LLM.
- **A2A** connects **agents to other agents** (agent ◄─► agent). **Both sides** have their own LLM.
</details>

### Q5.2 ★★ How does MCP turn N × M into N + M?
<details><summary>Answer</summary>

Traditionally, every model needs a custom integration with every tool: 3 × 3 = **9**, and a 4th model adds 3 more. With MCP, each model connects to MCP once and each tool connects once: 3 + 3 = **6**, and a 4th model adds **1**. It also ends the "every app builds its own stack" problem, where bugs get fixed three times.
</details>

### Q5.3 ★★ What's the difference between an MCP host and an MCP client?
<details><summary>Answer</summary>

- The **host** is the application layer: Claude Desktop, an IDE or your agent. It owns the UI, session memory and prompt orchestration.
- A **client** is the integration layer **inside** the host that speaks MCP, with a **one-to-one** connection to a single server. A client never runs on its own.

A host using five servers creates five clients.
</details>

### Q5.4 ★★ Compare the MCP transports. Which do the labs use?
<details><summary>Answer</summary>

Messages are **JSON-RPC 2.0, UTF-8**. The transport only changes how they travel.
- **stdio:** the client starts the server as a **subprocess** and they talk through pipes. Local, simple. **The labs use this.**
- **Streamable HTTP:** remote servers; can stream with SSE (it replaced the old stand-alone SSE transport).
- **Custom:** for example gRPC.
</details>

### Q5.5 ★★★ Describe the MCP lifecycle message by message.
<details><summary>Answer</summary>

1. **Initialisation:** the client sends `initialize` (protocol version + capabilities) → the server replies with its version + capabilities → the client sends `notifications/initialized` (no id, so no reply). **Nothing else may happen before this.**
2. **Operation:** `tools/list`, `tools/call`, resource reads and so on. The server can also ask the client (`roots/list`).
3. **Shutdown:** the client closes the connection gracefully.
</details>

### Q5.6 ★★ How is an MCP connection secured over HTTP vs stdio?
<details><summary>Answer</summary>

HTTP-based transports follow an **OAuth 2.1** authorisation framework. **stdio servers should not**; they take credentials from the **environment** (variables set when the client starts them). Clients and servers may also agree on custom auth.
</details>

### Q5.7 ★★★ Tool, resource or prompt? (a) "Who teaches Machine Learning?" (b) "Message Dr. Rao about office hours" (c) "Study plan for my ML exam on May 10"
<details><summary>Answer</summary>

- (a) **Resource**: read-only, fairly static data (`courseDirectory`), no side effects.
- (b) **Resource then tool**: read `courseDirectory` to learn who, then invoke `sendMessage` to act.
- (c) **Prompt template**: `generateStudyPlan(course, examDate)`. The server owns the wording; the client fills in the values.

Rule of thumb: **resources inform, tools act, prompts standardise instructions.**
</details>

### Q5.8 ★★★ Explain sampling, roots and elicitation with the page's examples.
<details><summary>Answer</summary>

- **Sampling:** the server **borrows the client's model**, with the user's approval. A travel server with a list of Rome activities but no AI asks for the top 5 for "history, art and food".
- **Roots:** the client tells the server **which folders it may work in**. An event planner's `conference-2025` folder is allowed; personal documents are blocked.
- **Elicitation:** the server **asks the user** for missing details. **Form mode** collects a passport number and date of birth through the client. **URL mode** sends the user to a secure HR portal, so bank details never pass through the client.
</details>

### Q5.9 ★★ FastMCP or FastAPI?
<details><summary>Answer</summary>

**FastMCP** when you want an MCP server fast, with little boilerplate, and the service mainly exposes MCP capabilities. **FastAPI** when MCP is one part of a bigger service with REST APIs, custom auth, health checks or dashboards: more flexible, but you write more MCP plumbing. *Analogy:* a food-truck kit vs a full restaurant kitchen.
</details>

### Q5.10 ★★ In the MCP basics lab, why is `list_client_roots` async, and why does it show no arguments?
<details><summary>Answer</summary>

It calls `ctx.session.list_roots()`, which sends a **request from the server to the client** and waits for the round trip over the pipes, so it must be **async**. FastMCP **injects** the `Context` object and hides it from the input schema, so `tools/list` shows no arguments.
</details>

### Q5.11 ★★ `get_weather("Berlin")` returns "Sorry, no weather data". Is that an error?
<details><summary>Answer</summary>

**No.** Tools return errors **as normal results**. The protocol call succeeded; the tool's answer is that it has no data. The model can relay that politely instead of the program crashing.
</details>

### Q5.12 ★★★ How does a Strands agent get tools from an MCP server, and why must it be used inside the `with` block?
<details><summary>Answer</summary>

```python
mcp_client = MCPClient(lambda: stdio_client(StdioServerParameters(command=..., args=[...])))
with mcp_client:
    tools = mcp_client.list_tools_sync()
    agent = Agent(model=..., tools=tools)
    agent("...")
```
`MCPClient` takes a **function** that opens the transport, so Strands can connect on its own background thread. The tools are **live connections** to the server, so the agent must run while the session is open. Swap the start command and you get a completely different toolbox.
</details>

### Q5.13 ★★ Why does the AWS docs script set `startup_timeout=120`?
<details><summary>Answer</summary>

The server starts with `uvx awslabs.aws-documentation-mcp-server@latest`. On the first run `uvx` **downloads** the package, which can take 30+ seconds and exceed Strands' **default 30-second** startup timeout.
</details>

### Q5.14 ★★★ Why not just wrap another agent as an MCP tool?
<details><summary>Answer</summary>

**Tools execute actions; agents solve problems.** Tools are usually stateless and do one predefined thing. Squeezing an agent into a tool call hides what it can do: handle ambiguity, ask follow-up questions, run multi-step and long-running work, report progress.

**A2A** lets agents collaborate in their natural mode, as peers, while staying **opaque** (no code, prompts or model exposed).
</details>

### Q5.15 ★★ What is an agent card, and what are capabilities vs skills?
<details><summary>Answer</summary>

A JSON "business card" at **`/.well-known/agent-card.json`** with the agent's name, endpoint, bindings, capabilities and skills. Clients fetch it **before sending any message**.
- **Capabilities** = **how** it communicates (`streaming`, `pushNotifications`).
- **Skills** = **what** it can do (id, name, description, tags, examples).
</details>

### Q5.16 ★★ What is an A2A binding, and what happens if two agents don't share one?
<details><summary>Answer</summary>

A binding is the technical format that carries A2A: **JSON-RPC** (the lab), **gRPC**, or **HTTP + JSON (REST)**. If one agent only speaks gRPC and the other only REST, **they can't talk directly**; their cards declare what each supports. *Analogy:* a letter in English sent by post, courier or telegram.
</details>

### Q5.17 ★★ Explain message, task and artifact. What does `input-required` mean?
<details><summary>Answer</summary>

- **Message:** one turn of interaction, made of **parts** (text, JSON, files).
- **Task:** created by the remote agent to track work, with an **ID and status** (submitted → working → completed / failed / canceled / rejected).
- **Artifacts:** the output containers, also made of parts.

**`input-required`** means the task is paused until the client sends the missing detail (for example, choosing a seat).
</details>

### Q5.18 ★★★ Pick the A2A communication style for each: (a) a quick lookup (b) live progress on a long report (c) a prescription ready hours later (d) a long job, no streaming or push support
<details><summary>Answer</summary>

- (a) **Synchronous:** `SendMessage`, wait for the reply.
- (b) **Streaming:** `SendStreamingMessage` over SSE. Needs `capabilities.streaming = true`.
- (c) **Push notification:** the client gives a webhook URL; the server POSTs when it's ready, then the client calls GetTask. Needs `pushNotifications = true`.
- (d) **Asynchronous polling:** the server returns a task ID and the client calls **GetTask** (`tasks/get`) until it's done.

Wire names in a2a-sdk 0.3: `message/send`, `message/stream`, `tasks/get`.
</details>

### Q5.19 ★★ What do `A2AServer` and `A2AAgent` do in Strands?
<details><summary>Answer</summary>

- **`A2AServer`** wraps a Strands agent as an A2A HTTP server. It serves the agent card, accepts JSON-RPC messages, routes them through the agent, and returns tasks with artifacts.
- **`A2AAgent`** lets you use a remote A2A agent as if it were a local Strands agent.

Gotcha: the agent's `name` and `description` become the card's fields, and **Strands refuses to build a card if either is empty**.
</details>

### Q5.20 ★★★ How does `travel_orchestrator.py` decide whether to stream, and does it ever see the weather tool call?
<details><summary>Answer</summary>

It fetches the card and reads `use_streaming = bool(card.capabilities and card.capabilities.streaming)`. `A2AServer` **always** advertises streaming, so the lab uses `message/stream`. (`enable_a2a_compliant_streaming` only chooses the event format.)

It **never sees the tool call**. The weather agent is **opaque**; the orchestrator only receives the final task's artifacts ("15°C, cloudy with occasional rain").
</details>

### Q5.21 ★★★ The orchestrator prints "No response received." What happened, and where do you look?
<details><summary>Answer</summary>

The server answered **without any artifacts**, usually because its agent hit an error (often a Bedrock one). Look in **that server's terminal** (1 or 2) for the real message. Also make sure both servers showed "Uvicorn running on …" before you started the orchestrator.
</details>

### Q5.22 ★★★ Design: how would MCP and A2A fit together in the travel system?
<details><summary>Answer</summary>

**A2A outside, MCP inside.** The orchestrator talks A2A to the weather agent. Inside, the weather agent is an **MCP host** whose MCP client talks over stdio to the Lab 5.6 weather server (`tools=[mcp_client]`). The orchestrator **doesn't notice** the change, because the weather agent is opaque. The healthcare example is the same pattern: two agents over A2A, each with its own MCP tools (EMR/EHR, insurance and pharmacy APIs).
</details>

---

## RAG session · Understanding the Landscape of RAG

### QR.1 ★★ An assistant cites one stale August report and ignores four newer ones. Memory problem or retrieval problem, and which RAG step failed?
<details><summary>Answer</summary>

A **retrieval** problem. The **Retrieve** step returned an incomplete set of chunks. The citation rule worked perfectly: it correctly cited the one report it was given. The search that fed it failed. A Gem or Project remembers its **job**; finding the right passage among forty files is a separate question.
</details>

### QR.2 ★★ Why is a confident, cited, wrong answer more dangerous than an honest guess?
<details><summary>Answer</summary>

Because it **looks verified**. A citation makes people trust it and skip checking. In the opening example the analyst nearly sent a wrong workload trend to the coach. Real cases at scale: Air Canada's tribunal loss, Amazon Q (2024), NYC's MyCity chatbot (2024).
</details>

### QR.3 ★★ What should a properly grounded tool do when the answer isn't in its sources?
<details><summary>Answer</summary>

**Refuse:** "The sources don't contain information about that topic." Gemini Notebook does this (for example, for the 2019 Ranji Trophy final). **"I don't know" is a feature**: a grounded tool that refuses is worth more than a clever one that lies.
</details>

### QR.4 ★★★ Why does a grounded tool catch a false premise ("bowl two overs in a row from the same end") while ChatGPT with web search off plays along?
<details><summary>Answer</summary>

The grounded tool **retrieves real sources first**. They say overs must alternate between bowlers, so the context **contradicts the premise before generation starts**. ChatGPT without retrieval has nothing to anchor to, so it invents a plausible rule. Gemini Notebook, whose sources don't cover the rule, **honestly declines**.
</details>

### QR.5 ★★★ Pick the tool: (a) 15 reports + a scoring guide (b) injury news from the last 48 hours (c) a 2-hour documentary (d) a weekly Friday brief (e) a new teammate querying the shortlist
<details><summary>Answer</summary>

- (a) **Gemini Notebook**: your own documents, with citations.
- (b) **Perplexity**: live web.
- (c) **NoteGPT**: one long video, timestamped transcript.
- (d) **Perplexity Space**: recurring, live, reusable rules.
- (e) **Gemini Notebook, shared**: same sources, with citations, no owner in the loop.
</details>

### QR.6 ★★ Your notebook with 50 sources has started citing badly. What should you try first?
<details><summary>Answer</summary>

**Prune the sources.** More sources isn't more context: unrelated ones **dilute retrieval**. **5–10 focused sources beat 50 random ones.** A generic, uncited answer can also mean a source didn't upload correctly.
</details>

### QR.7 ★★ What are the dangers of Perplexity and NoteGPT?
<details><summary>Answer</summary>

- **Perplexity:** **citation ≠ credibility**. It may cite opinion pieces, SEO farms or Reddit next to peer-reviewed research. Check the source domain.
- **NoteGPT:** **garbage transcript in, garbage summary out**. Auto-transcripts mis-hear names and technical terms. Spot-check timestamps for critical claims.
</details>
