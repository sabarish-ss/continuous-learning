const S3 = [
  "1 · Agency–Control Trade-off",
  "2 · Workflow Patterns",
  "3 · Autonomous Agents",
  "4 · Multi-Agent Systems",
  "5 · Choosing an Architecture"
];

const D3 = [
/* ───────────── 1. AGENCY–CONTROL ───────────── */
{ s:0, q:"What is the agency–control trade-off, and why does it matter in production?",
  lead:"Every AI system design is a choice of **how much autonomy to give the AI versus how much control humans and code keep**. The goal isn't the most autonomous agent. It's **enough agency to do the job**, with **controls matched to the stakes**.",
  p:[
    "Being able to give an agent full autonomy **doesn't mean I should**.",
    "Example: a support agent issuing **refunds without approval**. One bad run costs real money.",
    "Example: an agent **approving or denying health claims** with no oversight. Mistakes hurt people.",
    "**Higher stakes → more control**: human approval, deterministic steps.",
    "**Lower stakes, open-ended tasks → more agency**."
  ],
  f:String.raw`  more CONTROL                        more AGENCY
  ◄─────────────────────────────────────────────►
  Workflows       Autonomous agent     Multi-agent
  code decides    model decides next   agents coordinate
  the steps       step + tools         toward one outcome

  high stakes (refunds, claims)   → move left
  open-ended, discovery tasks     → move right

  goal: enough agency for the job,
        controls matched to the stakes`,
  ef:String.raw`  Support Refund Agent  ──► No human approval? ──► Wrong refunds
                                                   └─► Company loses money
  Health Insurance Claim ──► Auto approve/deny? ──► Serious harm to
                                                    people & company
  GOAL: Give just enough agency + human control for the stakes.`,
  imgs: [{ src: "./images/patterns/26-control-vs-agency-spectrum.jpg", alt: "Control vs Agency spectrum: 4 Workflows, 2 Autonomous agents, 2 Multiagent systems" }]
},
{ s:0, q:"What are the three categories of AI systems on the agency–control spectrum?",
  lead:"**Workflows** (code defines the steps), **autonomous agents** (the model decides the next step and tools), and **multi-agent systems** (several agents coordinate toward one outcome). Agency and complexity go up in that order.",
  p:[
    "Workflows: **4 patterns**: chaining, routing, parallelization, evaluator-optimizer.",
    "Autonomous agents: **2 patterns**: ReAct, plan-and-execute.",
    "Multi-agent: **2 patterns**: hierarchical, peer-to-peer.",
    "More agency = more flexibility, but **less predictability and harder debugging**."
  ],
  f:String.raw`  WORKFLOWS (4)                 ← most control
  ├ prompt chaining
  ├ routing
  ├ parallelization
  └ evaluator-optimizer
            │
            ▼
  AUTONOMOUS AGENTS (2)
  ├ ReAct
  └ plan-and-execute
            │
            ▼
  MULTI-AGENT SYSTEMS (2)       ← most agency
  ├ hierarchical (supervisor)      + complexity
  └ peer-to-peer`,
  ef:String.raw`  Workflow (most control)     ──► Sales proposal · Support routing
  Autonomous (middle)         ──► Production incident · Planning your day
  Multi-agent (most complex)  ──► Codebase research+edit · Market expansion`,
  imgs: [{ src: "./images/patterns/26-control-vs-agency-spectrum.jpg", alt: "Control vs Agency spectrum: 4 Workflows, 2 Autonomous agents, 2 Multiagent systems" }]
},

/* ───────────── 2. WORKFLOW PATTERNS ───────────── */
{ s:1, q:"What is an AI workflow, and when should you use one?",
  lead:"In a workflow, **I define the steps and branches in code**, and the LLM is used **inside specific steps** to interpret, classify or generate. The model judges **within a step**. The **code decides what runs next, when to branch and when to stop**.",
  p:[
    "Use it when the process is **understood well enough to map out** in advance.",
    "Many business processes already have **defined rules and approvals**.",
    "Still \"agentic\": LLMs make judgements, just **within guardrails**.",
    "Easy to **test each step** and find exactly where a failure happened."
  ],
  f:String.raw`  input
    │
    ▼
  [code] step 1 ──► LLM: classify / extract
    │
    ▼
  [code] branch? (rule decides)
    ├── A ──► LLM: generate
    └── B ──► LLM: summarise
    │
    ▼
  [code] stop + return

  code  = orchestration
  LLM   = judgement inside a step`,
  ef:String.raw`  Sales Proposal (code owns steps, LLM works inside each step):
  [Discovery Notes] ─► LLM extract reqs ─► LLM match offerings ─► LLM draft
  (If wrong: pinpoint extraction vs matching vs drafting!)`
},
{ s:1, q:"Why are workflows the right starting point for most production use cases?",
  lead:"Because enterprises care about **reliability, auditability and compliance**. Workflows show **which steps ran, what was decided and where it failed**, and that visibility is often a **compliance requirement**. If a workflow can do the job, I start there.",
  p:[
    "Companies already have **defined processes, rules and approvals**, which map straight onto workflow steps.",
    "**Each step is testable** on its own, so failures are easy to pinpoint.",
    "**Explainability**: you can show an auditor exactly what the system did.",
    "**Predictable cost and latency**.",
    "Don't make the system **more complex than the task requires**."
  ],
  f:String.raw`                 Workflow         Autonomous agent
  ─────────────────────────────────────────────────
  path           fixed in code    decided at runtime
  testing        per step         end-to-end evals
  audit trail    clear            harder
  cost/latency   predictable      variable
  novel cases    no               yes

  can a workflow do it? → start there`,
  ef:String.raw`  Sales Proposal (code owns steps, LLM works inside each step):
  [Discovery Notes] ─► LLM extract reqs ─► LLM match offerings ─► LLM draft
  (If wrong: pinpoint extraction vs matching vs drafting!)`
},
{ s:1, q:"What is prompt chaining? Give an example.",
  lead:"Break a big task into a **fixed sequence of LLM calls**, where each call's output is the next call's input. Each stage has **its own prompt and job**, and I can add **checks (gates) between stages**.",
  p:[
    "Example: **sales proposal**: extract requirements → match to approved offerings → draft.",
    "If the proposal is wrong, I can see **which stage broke**: extraction, matching or drafting.",
    "Smaller prompts per step = **more accurate and easier to test**.",
    "Assumes **every request goes through the same steps**. If they don't, use routing."
  ],
  c:String.raw`def generate_proposal(notes: str) -> str:
    reqs = llm.with_structured_output(Requirements).invoke(
        f"Extract client requirements from these notes:\n{notes}")

    if not reqs.budget or not reqs.needs:              # gate between steps
        raise ValueError("Missing requirements - ask sales for details")

    matches = llm.with_structured_output(OfferingMatch).invoke(
        "Match these needs to our APPROVED offerings only:\n"
        f"{reqs.model_dump_json()}\nCatalogue:\n{CATALOGUE}")

    return llm.invoke(
        f"Draft a proposal for {reqs.client} using:\n"
        f"{matches.model_dump_json()}").content`,
  f:String.raw`      discovery notes
            │
            ▼
  ┌─────────────────────┐
  │ LLM 1: extract      │
  │ requirements        │
  └──────────┬──────────┘
             ▼
     gate: all fields? ─✗─► stop / ask
             │✓
             ▼
  ┌─────────────────────┐
  │ LLM 2: match to     │
  │ approved offerings  │
  └──────────┬──────────┘
             ▼
  ┌─────────────────────┐
  │ LLM 3: draft        │
  │ proposal            │
  └──────────┬──────────┘
             ▼
         proposal`,
  ef:String.raw`  Sales Proposal Generator:
  [Discovery Notes] ─► [Extract reqs] ─► [Match approved offerings] ─► [Draft]
  If output is bad ──► inspect exact stage that broke!`,
  imgs: [{ src: "./images/patterns/01-prompt-chaining-sales-proposal.jpg", alt: "Prompt chaining: discovery notes to proposal" , cap: "“If the proposal goes wrong, you can inspect whether the problem started in extraction, matching, or drafting.”" }]
},
{ s:1, q:"What is the routing pattern? How do you handle uncertain classifications?",
  lead:"An LLM **classifies the request**, and **code picks the matching branch**. The model only decides the category. The code controls which process runs. Always with a **fallback for low-confidence cases**.",
  p:[
    "Use when **the request type decides which business process runs**.",
    "Example: support ticket → **billing / shipping / returns**, each with its own predefined process.",
    "Each route can be **its own chain**.",
    "**Fallback**: uncertain → **human review** or a general path.",
    "Model = classifier, code = controller. **Easy to test and audit.**"
  ],
  c:String.raw`class Route(BaseModel):
    category: Literal["billing", "shipping", "returns", "unknown"]
    confidence: float

HANDLERS = {"billing":  billing_chain,
            "shipping": shipping_chain,
            "returns":  returns_chain}

def handle(ticket: str):
    r = llm.with_structured_output(Route).invoke(
        f"Classify this support ticket:\n{ticket}")
    if r.category == "unknown" or r.confidence < 0.7:
        return escalate_to_human(ticket)          # fallback path
    return HANDLERS[r.category](ticket)           # code picks the branch`,
  f:String.raw`          support ticket
                │
                ▼
   LLM classifies (category only)
                │
        confidence ≥ 0.7?
         ├── no ──► human review (fallback)
         ▼ yes
    ┌───────────┼───────────┐
    ▼           ▼           ▼
 billing     shipping     returns
  chain       chain        chain`,
  ef:String.raw`  Customer Support System:
  [Ticket] ─► LLM picks category ─► code chooses branch:
               ├─ Billing   ─► defined billing process
               ├─ Shipping  ─► defined shipping process
               ├─ Returns   ─► defined returns process
               └─ Uncertain ─► fallback → human escalation`,
  imgs: [{ src: "./images/patterns/02-routing-categorize-branch.jpg", alt: "Routing: AI categorize and code select branch" , cap: "“The model only decides the category and the code controls which path runs — plus a fallback for uncertain requests.”" }]
},
{ s:1, q:"What is the parallelization pattern, and when can't you use it?",
  lead:"Run **independent LLM calls at the same time**, each with its own job, then **aggregate** the results. I trade a slightly more complex execution for **lower latency**.",
  p:[
    "The rule: steps must be **independent**. If one needs another's output, it **must run sequentially**.",
    "Example: **contract review**: financial terms, legal obligations and compliance checks in parallel, each with its own tools.",
    "The **final review waits for all three**.",
    "Total time ≈ **the slowest call**, not the sum."
  ],
  c:String.raw`import asyncio

async def review_contract(text: str):
    financial, legal, compliance = await asyncio.gather(
        llm.ainvoke(f"Analyse the financial terms:\n{text}"),
        llm.ainvoke(f"List the legal obligations:\n{text}"),
        llm.ainvoke(f"Flag compliance issues:\n{text}"))

    return await llm.ainvoke(
        "Combine into one contract review:\n"
        f"FINANCIAL: {financial.content}\n"
        f"LEGAL: {legal.content}\n"
        f"COMPLIANCE: {compliance.content}")`,
  f:String.raw`              contract
                 │
      ┌──────────┼───────────┐
      ▼          ▼           ▼
  financial    legal     compliance   ← at the
    terms   obligations    issues       same time
      │          │           │
      └──────────┼───────────┘
                 ▼
       aggregator: final review

  latency ≈ slowest check, not the sum
  dependent steps? → must be sequential`,
  ef:String.raw`  Contract Review (independent checks run together):
                   ┌─► Analyze financial terms  ─┐
  [Contract] ──────┼─► Identify legal obligs.   ─┼─► [Final Review]
                   └─► Flag compliance issues   ─┘
  (All 3 run at once; only Final Review waits for all 3.)`,
  imgs: [{ src: "./images/patterns/03-parallelization-contract-review.jpg", alt: "Parallelization: contract financial, legal, compliance review" , cap: "“Since these checks are independent, they don't need to wait on each other — only the final review needs all three.”" }]
},
{ s:1, q:"What is the evaluator–optimizer loop, and how is it different from chaining?",
  lead:"One LLM **generates**, another LLM or a rule-based check **evaluates** against clear criteria, and the code **sends it back for revision** until it passes or hits a **retry cap**.",
  p:[
    "Use when output must **meet a specific bar** before it can be used.",
    "Difference from chaining: chaining runs **forward once**. This **loops back** between evaluate and revise.",
    "**Code defines the loop**: what counts as a pass, and how many retries.",
    "Example: research report → check for **unsupported claims** → revise with feedback.",
    "If the evaluator **keeps finding the same problem**, **stop and bring in a human**. Another retry won't fix it."
  ],
  c:String.raw`def write_report(topic: str, max_rounds: int = 3):
    draft = llm.invoke(f"Write a research report on {topic}").content

    for _ in range(max_rounds):
        review = evaluator.with_structured_output(Review).invoke(
            f"List any unsupported claims in this report:\n{draft}")
        if review.passed:
            return draft
        draft = llm.invoke(
            f"Revise the report. Fix these issues:\n{review.issues}\n\n{draft}"
        ).content

    return escalate_to_human(draft, review.issues)   # same issue keeps failing`,
  f:String.raw`     ┌───────────┐
  ┌─►│ generator │  draft
  │  └─────┬─────┘
  │        ▼
  │  ┌───────────┐
  │  │ evaluator │  LLM or rule checks
  │  └─────┬─────┘
  │        │
  │     passes? ── yes ──► use output
  │        │ no
  │  rounds < max? ── no ──► human review
  │        │ yes
  └── feedback

  chaining:  A → B → C (forward once)
  this:      generate ⇄ evaluate (loops)`,
  ef:String.raw`  Research Report Drafting:
  ┌─────────────────────────────────┐
  ▼                                 │ fail (revise, under retry cap)
  [Draft report] ──► [Check unsupported claims]
                          ├─► pass        ─► Publish final report
                          └─► same issue  ─► Stop → Involve human`,
  imgs: [{ src: "./images/patterns/04-evaluator-optimizer-research-report.jpg", alt: "Evaluator-optimizer: research report retry cap and human escalation" , cap: "“If the evaluator keeps finding the same problem, stop and involve a human rather than assuming another retry fixes it.”" }]
},
{ s:1, q:"You're building a system that screens job applications: resume, cover letter and portfolio, combined into one recommendation. Which pattern do you use?",
  lead:"**Parallelization plus an aggregator.** The resume, cover letter and portfolio reviews don't depend on each other, so they run **at the same time**. Then **one final call combines** the three assessments into a recommendation.",
  p:[
    "The three reviews are **independent** → parallelization.",
    "The recommendation **needs all three** → it runs **after** them (aggregator).",
    "Optional: an **evaluator** checks the recommendation for consistency or bias.",
    "Hiring is **high stakes** → a **human makes the final decision** (agency–control)."
  ],
  f:String.raw`             application
                  │
      ┌───────────┼────────────┐
      ▼           ▼            ▼
   resume    cover letter   portfolio
   review       review       review
      │           │            │
      └───────────┼────────────┘
                  ▼
      combine → recommendation
                  │
                  ▼
      (optional) evaluator: bias check
                  │
                  ▼
      human makes the final call`,
  ef:String.raw`  Job Application Screening (Parallel + Validation Loops + Join + Review):
  [Application]
     ├──► [Review resume] ───────► {valid?} ── no (≤2) ─┐
     │       ▲                        │                 │
     │       └── fix / re-parse ◄─────┼─────────────────┘
     │                                └─ yes ───────────┐
     │                                                  │
     ├──► [Review cover letter] ─► {is letter?} ── no ─┐│
     │       ▲                        │                 ││
     │       └── request / re-run ◄───┼─────────────────┘│
     │                                └─ yes ───────────┼┼─► {ALL 3 OK?}
     │                                                  ││       │
     └──► [Review portfolio] ────► {ready?} ── no (≤2) ─┐│       ├─ missing/fail
             ▲                        │                 ││       │    └─► Ask candidate
             └── wait / re-fetch ◄────┼─────────────────┘│       │        or Reject
                                      └─ yes ───────────┴┘       │
                                                                 ▼ all 3 ready
                                                  [Combine → 1 Recommendation]
                                                                 │
                                                                 ▼
                                ┌─► {Bias / evidence check?} ◄───┘
                                │        ├─ fail (≤2) ─► Re-score
                                │        └─ pass      ─► [Human Final Call]`,
  imgs: [{ src: "./images/patterns/05-job-application-screening.jpg", alt: "Screen job applications: resume, cover letter, portfolio in parallel to recommendation" }, { src: "./images/patterns/07-combined-building-blocks.jpg", alt: "Combined workflow building blocks: Router -> parallel Checks -> Evaluator -> Goes out" }]
},
{ s:1, q:"How do you combine the four workflow patterns in a real system?",
  lead:"The four patterns are **building blocks**. A common production shape: a **router** picks the path, **independent checks run in parallel**, a **chain** does the main work, and an **evaluator** checks the result before it goes out.",
  p:[
    "**Router** in front, and each route is a **chain**.",
    "**Parallel checks** inside a route where steps are independent.",
    "**Evaluator** as the final quality gate.",
    "It's still a **workflow**: code controls everything, and LLMs do the judgement inside steps.",
    "These four patterns come from **Anthropic's \"Building effective agents\"** post."
  ],
  f:String.raw`  request
     │
     ▼
  ROUTER ──── category ────┐
     │                     │
     ▼                     ▼
  path A                path B
  CHAIN:                PARALLEL:
  extract               check 1 ┐
   → match              check 2 ├─► merge
   → draft              check 3 ┘
     │                     │
     └──────────┬──────────┘
                ▼
         EVALUATOR loop
                │
                ▼
             output`,
  ef:String.raw`  Support + Contract + Report Combined:
  [Request] ─► Route (Billing / Shipping / Returns)
                    │
                    ├──► Analyze financial terms  ──┐
                    ├──► Identify legal obligs.   ──┼─► [Merge Review]
                    └──► Flag compliance issues   ──┘         │
                                                              ▼
                         ┌───────────────────────────┐        │
                         ▼                           │ fail   │
                         [Draft] ──► [Check claims] ◄┘        │
                                         └─► uncertain/fail ─► Human`,
  imgs: [{ src: "./images/patterns/06-four-workflow-building-blocks.jpg", alt: "Four workflow building blocks: prompt chaining, routing, parallelization, evaluator-optimizer" }, { src: "./images/patterns/07-combined-building-blocks.jpg", alt: "Combined workflow building blocks: Router -> parallel Checks -> Evaluator -> Goes out" }]
},

/* ───────────── 3. AUTONOMOUS AGENTS ───────────── */
{ s:2, q:"What is an autonomous agent, and how does the agent loop work?",
  lead:"An autonomous agent **decides its own next step**: which tool to call, when to continue and when to stop. It runs the **agent loop**: act, observe the result, add it to context, decide again, until the goal is met or a stop rule fires.",
  p:[
    "The path is decided **during the task**, not upfront, so two runs can take **different routes** to the same goal.",
    "Each result goes into **working context**, so the next call knows what happened.",
    "Long tasks: **summarise older context** instead of carrying everything.",
    "Frameworks (LangGraph, OpenAI Agents SDK) give you the loop: **model + instructions + tools**.",
    "**I still own permissions and stopping criteria**: the agent picks actions, I set the boundaries."
  ],
  c:String.raw`def agent(goal, tools, max_steps=15):
    context = [system(INSTRUCTIONS), user(goal)]
    for _ in range(max_steps):
        action = llm.bind_tools(tools).invoke(context)   # model decides
        context.append(action)
        if not action.tool_calls:
            return action.content                        # model says done
        for call in action.tool_calls:
            check_permission(call)                       # I set the boundary
            result = run_tool(call)
            context.append(tool_result(call, result))    # observe
        if too_long(context):
            context = summarise_old_steps(context)
    return "Stopped: step limit reached"`,
  f:String.raw`         goal
           │
           ▼
    ┌─────────────┐
 ┌─►│ LLM decides │  next action
 │  └──────┬──────┘
 │         │
 │    done? ── yes ──► answer
 │         │ no
 │         ▼
 │   act (tool call)
 │   within permissions
 │         │
 │         ▼
 │   observe result
 │   add to context
 │   (summarise if long)
 │         │
 │   step < max? ── no ──► stop safely
 │         │ yes
 └─────────┘`,
  ef:String.raw`  Production Incident Investigation (agent loop):
  [Alert] ─► Check logs ─► Spot unusual error ─► Check recent deploys
                ▲                                       │
                └────── add clue to working context ◄───┘
                                                        └─► Root cause found`,
  imgs: [{ src: "./images/patterns/08-autonomous-agent-decisions.jpg", alt: "Autonomous agent chooses action, tools, and when to stop" }, { src: "./images/patterns/09-autonomous-agent-non-deterministic-runs.jpg", alt: "Different runs take different paths to a similar outcome" , cap: "“The actual sequence of actions may differ from one run to another, even when the goal looks very similar.”" }, { src: "./images/patterns/10-agent-loop-basics.jpg", alt: "The agent loop: takes an action, sees the result, decides what is next" }, { src: "./images/patterns/11-agent-loop-working-context.jpg", alt: "Working context accumulates Result 1, Result 2, Latest result" }, { src: "./images/patterns/12-agent-loop-stopping-criteria.jpg", alt: "Agent loop exits on Task complete or Stopping criteria" }, { src: "./images/patterns/13-agent-loop-context-filling.jpg", alt: "Working context filling up across steps 1 to 5" }, { src: "./images/patterns/14-agent-loop-context-summarization.jpg", alt: "Older results summarized into working context to save space" , cap: "“For longer tasks, the system summarizes older context instead of carrying over everything forever.”" }, { src: "./images/patterns/15-agent-framework-loop.jpg", alt: "You define model/instructions/tools; LangGraph or Agents SDK runs the loop" }, { src: "./images/patterns/16-you-decide-vs-model-chooses.jpg", alt: "You decide permissions and stopping criteria; the model chooses its next action" , cap: "“You still decide the permissions and stopping criteria, even though the model chooses its next action.”" }]
},
{ s:2, q:"What is the ReAct pattern? Give an example.",
  lead:"**ReAct = Reason + Act.** The model **writes its reasoning** about what to do next, **takes an action** (a tool call or lookup), **observes the result**, and repeats. It works best when **each observation decides the next step**.",
  p:[
    "From a **2022 paper by Princeton and Google**.",
    "Example: **incident investigation**: check logs → spot an unusual error → check recent deploys → follow the next clue.",
    "No detailed plan needed upfront: **the evidence leads**.",
    "Weakness: on **long tasks** it reacts only to the latest result and can **lose track** of the overall goal."
  ],
  c:String.raw`Thought: Error rate spiked at 14:05. Check the logs first.
Action: search_logs(service="checkout", since="14:00")
Observation: 500s from payment-client: "TLS handshake timeout"

Thought: Payment calls failing. Did anything deploy around 14:00?
Action: list_deployments(since="13:30")
Observation: payment-client v2.3 deployed at 14:02 (new TLS config)

Thought: Timing matches the spike. Check the config diff.
Action: get_diff(service="payment-client", version="v2.3")
Observation: min TLS raised to 1.3; payment gateway supports only 1.2

Final Answer: Root cause is the v2.3 TLS change. Roll back payment-client.`,
  f:String.raw`        task
          │
          ▼
    ┌──────────┐
 ┌─►│ Thought  │  "what next?"
 │  └────┬─────┘
 │       ▼
 │  ┌──────────┐
 │  │ Action   │  tool call
 │  └────┬─────┘
 │       ▼
 │  ┌─────────────┐
 │  │ Observation │  result
 │  └────┬────────┘
 │       │
 │   solved? ── yes ──► Final Answer
 │       │ no
 └───────┘`,
  ef:String.raw`  Investigating a Production Incident (ReAct):
  [Alert] ─► Think & Check logs ─► Observe unusual error
          ─► Think & Check recent deploys ─► Follow next clue
  (Each clue decides the next step; no upfront plan needed.)`,
  imgs: [{ src: "./images/patterns/19-pattern-5-react-banner.jpg", alt: "Pattern 5 of 8: ReAct" }, { src: "./images/patterns/20-react-reason-act-loop.jpg", alt: "ReAct loop: Model reasons, Acts via tool call/lookup/retrieval, repeats" }, { src: "./images/patterns/21-react-paper-google-princeton.jpg", alt: "ReAct 2022 paper: Synergizing Reasoning and Acting in Language Models" }, { src: "./images/patterns/22-react-prod-incident-clues.jpg", alt: "ReAct production incident: checks logs, unusual error, recent deployments, next clue" }, { src: "./images/patterns/23-react-prod-incident-result.jpg", alt: "ReAct production incident full clue chain to Result" }]
},
{ s:2, q:"What is the plan-and-execute pattern, and why is it needed for long tasks?",
  lead:"The agent **first writes a plan** (a to-do list) for the larger task, then **works through the steps**, tracking what's done and **updating the plan** as it learns. The plan is the **anchor** that stops it losing track.",
  p:[
    "Built for **long, multi-step tasks with dependencies**.",
    "The plan lives in **state**: done / pending / blocked.",
    "**Replan** when a step fails or reveals something new.",
    "Like planning your day with a to-do list, versus just reacting to whatever comes up.",
    "Coding agents (Claude Code, Codex) do this: **build a to-do list, then execute**."
  ],
  c:String.raw`class Plan(BaseModel):
    steps: list[str]

def plan_and_execute(goal, max_steps=20):
    plan = planner.with_structured_output(Plan).invoke(
        f"Break this goal into ordered steps:\n{goal}").steps
    done = []
    for _ in range(max_steps):
        if not plan:
            break
        step = plan.pop(0)
        result = executor_agent.invoke(            # can be a ReAct agent
            f"Goal: {goal}\nDone so far: {done}\nNow do: {step}")
        done.append((step, result))
        plan = replanner.with_structured_output(Plan).invoke(
            f"Goal: {goal}\nDone: {done}\nRemaining: {plan}\n"
            "Update the remaining steps (empty list if finished).").steps
    return summarise(goal, done)`,
  f:String.raw`          goal
            │
            ▼
     ┌─────────────┐
     │   PLANNER   │  → to-do list
     └──────┬──────┘
            ▼
   [ ] step 1  [ ] step 2  [ ] step 3
            │
            ▼
     ┌─────────────┐
  ┌─►│  EXECUTE    │  next step
  │  │ (ReAct ok)  │
  │  └──────┬──────┘
  │         ▼
  │   mark [x] done
  │         │
  │         ▼
  │  ┌─────────────┐
  │  │  REPLAN     │  new info / failure
  │  └──────┬──────┘
  │         │
  │   steps left? ── no ──► final result
  └─────────┘ yes`,
  ef:String.raw`  Planning Your Whole Day / Claude Code & Codex:
  [Large Task] ─► Build To-Do List (tracks done vs remaining)
                     └─► Step 1 ✓ ─► Step 2 (update plan if needed) ─► Step 3`,
  imgs: [{ src: "./images/patterns/24-plan-execute-checklist.jpg", alt: "Plan checklist tracking completed steps, current step, and updated plan" , cap: "“The plan becomes part of what the agent tracks so it sees what's completed and what still needs attention.”" }]
},
{ s:2, q:"ReAct vs plan-and-execute: when do you use each, and can they work together?",
  lead:"**ReAct** reasons step by step, which suits **short, discovery-driven tasks**. **Plan-and-execute** plans first, which suits **long tasks with dependencies**. In practice they **combine**: plan the big task, then use ReAct inside each step.",
  p:[
    "ReAct: **decides on the fly**. Example: debugging an incident.",
    "Plan-and-execute: **plans upfront**. Example: building a feature or writing a long report.",
    "Combined: the **planner sets the steps**, and a **ReAct executor** handles each one.",
    "Planning can be added **inside the same agent loop** when the task needs more structure."
  ],
  f:String.raw`                ReAct              Plan-and-Execute
  ─────────────────────────────────────────────────────
  planning      on the fly         upfront, then updated
  best for      short, discovery   long, multi-step,
                tasks              dependencies
  example       incident debug     build a feature,
                                   research report
  risk          loses track on     plan goes stale if
                long tasks         not updated
  human analog  react step by step plan your day

  COMBINED
  plan the big task ──► ReAct executes each step`,
  ef:String.raw`  Short Clue Hunt (ReAct)   ──► Prod incident: logs → error → deploys
  Long Multi-Step (Plan)    ──► Whole day / Claude Code to-do list
  Combined                  ──► Plan-Exec builds list; ReAct runs each step`,
  imgs: [{ src: "./images/patterns/17-planning-fly-vs-before.jpg", alt: "Autonomous agent: planning on the fly vs planning before acting" }, { src: "./images/patterns/18-react-vs-plan-execute.jpg", alt: "ReAct vs Plan and Execute" }, { src: "./images/patterns/25-plan-execute-with-react.jpg", alt: "Plan and Execute combined with ReAct inside each step" , cap: "“An agent can plan a larger task and use ReAct to execute each individual step.”" }]
},

/* ───────────── 4. MULTI-AGENT SYSTEMS ───────────── */
{ s:3, q:"What is the difference between multiple agents and a multi-agent system?",
  lead:"**Multiple agents** are just several agents running, possibly on unrelated tasks. A **multi-agent system** is agents working **toward one shared outcome** with **coordinated, connected work**, where one agent's output affects what another does next.",
  p:[
    "5 agents on 5 unrelated tasks = multiple agents, **not** a multi-agent system.",
    "They **don't have to talk directly**: a supervisor delegating parts of one task still counts.",
    "The test: **shared outcome + connected information flow**.",
    "Example: agent A researches a codebase → agent B implements the change using those findings.",
    "Building multiple agents is easy. **Building a multi-agent system is much harder.**"
  ],
  f:String.raw`  MULTIPLE AGENTS  (not a system)
  agent 1 → task A
  agent 2 → task B       no shared goal,
  agent 3 → task C       no connection

  MULTI-AGENT SYSTEM
                shared outcome
                      ▲
          ┌───────────┴────────────┐
  research agent ──findings──► coding agent
  (reads codebase)             (implements change)`,
  ef:String.raw`  NOT a multi-agent system:
    5–6 agents running 5 unrelated tasks (no shared goal)

  IS a multi-agent system:
    Agent 1 (research codebase) ──findings──► Agent 2 (implement change)
    (Connected work → shared outcome!)`,
  imgs: [{ src: "./images/patterns/27-multiple-agents-neq-multiagent-system.jpg", alt: "Multiple agents is not equal to a multiagent system" , cap: "“What matters is whether the agents work toward a shared outcome and their work is connected.”" }, { src: "./images/patterns/28-multiple-agents-unrelated.jpg", alt: "Multiple agents working independently on unrelated tasks" }, { src: "./images/patterns/29-multiagent-shared-outcome.jpg", alt: "Multiagent system coordinated toward a shared outcome" }]
},
{ s:3, q:"When should you use a multi-agent system instead of a single agent?",
  lead:"Only when I can **prove a single agent can't do it**, either empirically through evals, or operationally because I need parallel work. Good reasons: **specialised agents, separate context, or lots of independent work.**",
  p:[
    "**Specialisation**: different tools, prompts and permissions.",
    "**Separate context**: each part needs its own large context.",
    "**Independent work** that can run in parallel.",
    "Anthropic and others warn against going multi-agent **prematurely**: the coordination costs a lot.",
    "Default order: **workflow → single agent → multi-agent**."
  ],
  f:String.raw`   tried a single agent?
      ├── no ──► try it first
      ▼ yes
   fails on evals, or needs parallel work?
      ├── no ──► stay single agent
      ▼ yes
   needs specialists / separate context /
   lots of independent work?
      ├── no ──► fix tools or prompt instead
      ▼ yes
   MULTI-AGENT  (hierarchical first)`,
  ef:String.raw`  Codebase Change (connected, specialized context):
  [Agent 1: Research codebase] ──focused findings──► [Agent 2: Implement fix]
  Rule: Prove single agent fails empirically OR need parallelism first.`,
  imgs: [{ src: "./images/patterns/30-codebase-research-implement.jpg", alt: "Connected multiagent example: Research agent passes Findings to Implement agent" }, { src: "./images/patterns/31-multiagent-reasons.jpg", alt: "Reasons for multiagent: specialized agents, separate context, lots of independent work" }, { src: "./images/patterns/32-multiagent-only-if-single-fails.jpg", alt: "Only use multiagent when a single agent fails operationally or empirically" , cap: "“Do not reach for a multi-agent system until you prove a single agent cannot do the work.”" }, { src: "./images/patterns/43-single-agent-empirically-operationally.jpg", alt: "Single agent fails empirically (evals) or operationally (needs parallelization)" }]
},
{ s:3, q:"How does the hierarchical (supervisor / sub-agent) pattern work, and why use it?",
  lead:"A **supervisor (orchestrator) agent** owns the task, **delegates scoped pieces to sub-agents**, and decides what to do with what they return. Each sub-agent has **its own instructions, tools and context**, and returns only a **focused finding**.",
  p:[
    "Like a **manager and their reports**: the main agent stays the driver.",
    "Main reasons: **keep the main agent's context clean** + **parallelism**.",
    "Best for **exploration-heavy** delegated work: search, research, code investigation.",
    "A sub-agent can read 50 files and return **one paragraph**, not the whole investigation.",
    "Used by coding agents (Claude Code, Codex) when they **spin up sub-agents**."
  ],
  c:String.raw`# framework-agnostic sketch
SUBAGENTS = {
    "researcher": Agent(instructions=RESEARCH_PROMPT,
                        tools=[search_code, read_file]),
    "reviewer":   Agent(instructions=REVIEW_PROMPT,
                        tools=[read_file, run_tests]),
}

@tool
def delegate(agent: str, task: str) -> str:
    """Hand a scoped task to a sub-agent. Returns a short summary."""
    result = SUBAGENTS[agent].run(task)          # fresh, isolated context
    return summarise(result, max_words=150)      # only the finding comes back

supervisor = Agent(instructions=SUPERVISOR_PROMPT,
                   tools=[delegate, edit_file])
supervisor.run("Fix the flaky checkout test")`,
  f:String.raw`              task
                │
                ▼
        ┌──────────────┐
        │  SUPERVISOR  │  owns the task
        └──┬───────┬───┘
   delegate│       │delegate
           ▼       ▼
   ┌──────────┐ ┌──────────┐
   │ sub-agent│ │ sub-agent│  own tools,
   │ research │ │ review   │  own context
   └────┬─────┘ └────┬─────┘
        │ short      │ short
        │ finding    │ finding
        └─────┬──────┘
              ▼
     SUPERVISOR decides next
     (its context stays clean)`,
  ef:String.raw`  Manager + Reports (Claude Code / Codex sub-agents):
                    [Main Orchestrator Agent]
                      │     clean context!    │
         ┌────────────┼────────────┬──────────┘
         ▼            ▼            ▼
    [Research      [Review       [Investigate
     codebase]      code]         bug]
         └────────────┴─ findings ─┴─► Main agent drives next step`,
  imgs: [{ src: "./images/patterns/34-supervisor-subagents.jpg", alt: "Supervisor agent delegating tasks to three subagents" }, { src: "./images/patterns/35-subagent-isolation-findings.jpg", alt: "Subagent with own instructions, tools, and context returning Findings to Main agent" }, { src: "./images/patterns/36-clean-context-parallel-subagents.jpg", alt: "Main agent keeps clean context while subagents run in parallel" , cap: "“Keeps the main agent's context clean and brings back focused findings without filling it with the whole search.”" }]
},
{ s:3, q:"How does the peer-to-peer multi-agent pattern work? When is it worth it?",
  lead:"No supervisor. **All agents are peers**, each with its own tools and context, and they **communicate directly**: exchanging findings, challenging each other, and adjusting their research as evidence comes in.",
  p:[
    "Useful for **exploratory tasks** where **debate and diverse perspectives** improve the answer.",
    "Example: **market expansion**: demand, competitor and regulation agents across dozens of countries.",
    "Demand finds a promising market → the competitor agent sees a dominant rival → the regulation agent flags costly restrictions → they **debate and adjust**.",
    "Each agent keeps a **distinct perspective** from its own data, instead of one agent averaging it all out.",
    "Downside: **very high cost and complexity** from all the back-and-forth. **Rarely used in production.**"
  ],
  f:String.raw`         ┌──────────┐
         │  DEMAND  │
         └──────────┘
          ▲        ▲
          │        │
          ▼        ▼
  ┌────────────┐  ┌────────────┐
  │ COMPETITOR │◄►│ REGULATION │
  └────────────┘  └────────────┘

  no supervisor · peers share findings,
  challenge each other, adjust research
                │
                ▼
     converged recommendation`,
  ef:String.raw`  Global Company — New Market Expansion (flat peers debating):
    [Demand Agent]  ◄──────► [Competition Agent]
    (promising mkt)           (major rival dominates)
           ▲                          ▲
           └─────► [Regulations] ◄────┘
                   (entry restrictions/cost)
    All 3 debate & adjust research across dozens of countries.`,
  imgs: [{ src: "./images/patterns/37-peer-to-peer-results-feedback.jpg", alt: "Peer-to-peer agents with own tools and context exchanging results and feedback" }, { src: "./images/patterns/38-peer-market-expansion-debate.jpg", alt: "Market expansion debate: Customer demand vs Competitors vs Local regulations" }, { src: "./images/patterns/39-peer-other-markets.jpg", alt: "Demand research, Competition, and Regulations agents exploring other markets" }, { src: "./images/patterns/40-peer-findings-investigate-next.jpg", alt: "Peer findings shared directly to decide what to investigate next" }, { src: "./images/patterns/41-peer-debate-diverse-perspective.jpg", alt: "Debate and diverse perspective across peer agents" }, { src: "./images/patterns/42-peer-complexity-cost.jpg", alt: "Peer-to-peer multiagent trade-off: very high complexity and cost" , cap: "“Adds incredible complexity and cost because of all the back and forth — reach for this only when debate is required.”" }]
},
{ s:3, q:"Hierarchical vs peer-to-peer: which do production systems actually use, and why?",
  lead:"**Hierarchical** has one driver delegating scoped work, so it's **easy to trace and control**. **Peer-to-peer** lets agents debate freely, but it's **costly and hard to trace**. Production systems, even advanced coding agents, use **scoped sub-agents**, not peer-to-peer.",
  p:[
    "Hierarchical keeps **coordination easy to understand and trace**, even when individual agents are unpredictable.",
    "Peer-to-peer gives **richer debate**, at much higher cost.",
    "Even **Claude Code and Codex use scoped sub-agents**, not peer-to-peer.",
    "My default: **hierarchical**. Peer-to-peer only if the use case truly needs debate."
  ],
  f:String.raw`                 Hierarchical        Peer-to-peer
  ─────────────────────────────────────────────────────
  control        one supervisor      none, flat
  communication  via supervisor      direct, any-to-any
  main context   stays clean         lots of back-and-forth
  traceability   easy                hard
  cost           moderate            high
  best for       research, search,   debate, exploration,
                 coding sub-tasks    diverse perspectives
  in production  common              rare`,
  ef:String.raw`  Claude Code / Codex (PROD)   ──► Hierarchical sub-agents (easy to trace)
  Market Expansion Research    ──► Peer-to-peer debate (rare, high cost)`,
  imgs: [{ src: "./images/patterns/45-claude-codex-hierarchical-delegation.jpg", alt: "Claude Code and Codex use hierarchical delegation with scoped subagents for easier tracing" , cap: "“Even Claude Code and Codex use scoped sub-agents — hierarchical delegation is much easier to understand and trace.”" }]
},
{ s:3, q:"What are the main risks of multi-agent systems, and how do you mitigate them?",
  lead:"Context gets **scattered**, coordination gets **hard**, **errors ripple** between agents, details **disappear in summaries**, and nobody has unlimited context to just broadcast everything.",
  p:[
    "**Scattered context**: no single agent sees the full picture.",
    "**Error propagation**: one agent's mistake becomes another's input.",
    "**Lossy handoffs**: important details vanish when one agent summarises for another.",
    "**Limited context**: you can't broadcast everything to everyone.",
    "Mitigations: **design what each agent sees and returns**, use **structured handoffs**, **validate at each boundary**, and **trace end to end**."
  ],
  f:String.raw`  agent A ──summary──► agent B ──summary──► agent C
     │                    │                    │
  sees part 1          sees part 2          sees part 3

  ✗ small error ───► becomes input ───► wrong output
  ✗ key detail dropped in a summary
  ✗ nobody sees the full picture

  mitigate:
  structured handoffs · validate each boundary
  scoped context · end-to-end tracing`,
  ef:String.raw`  Market Expansion / Codebase Handoff Risk:
  [Agent A] ─summary─► [Agent B] (drops key detail? error ripples!)
  Fix: Scope what each sub-agent sees & returns (don't broadcast all).`,
  imgs: [{ src: "./images/patterns/44-multiagent-risks-scattered-errors.jpg", alt: "Multiagent risks: context scattered, coordination harder, errors ripple" }]
},

/* ───────────── 5. CHOOSING AN ARCHITECTURE ───────────── */
{ s:4, q:"How do you decide which AI architecture to build for a use case?",
  lead:"**Workflow** if I can map the decisions in advance. **Autonomous agent** if each action's result decides the next step. **Multi-agent** only when a single agent **empirically or operationally fails**. Then I tune agency vs control by the stakes.",
  p:[
    "**Workflow first**: most production use cases fit, and they're auditable.",
    "**Autonomous agent** when the path can't be mapped upfront.",
    "**Multi-agent last**: prove the need with evals or operational limits.",
    "At every level, apply the **agency–control trade-off**: where do humans approve, and what stays deterministic?",
    "Don't add complexity: AI is **already non-deterministic**."
  ],
  f:String.raw`        new use case
             │
             ▼
  can I map steps & branches in advance?
   ├── yes ──► WORKFLOW
   │           chain · route · parallel · evaluator
   ▼ no
  does the next step depend on what's found?
   ├── yes ──► AUTONOMOUS AGENT
   │           short → ReAct · long → plan-and-execute
   ▼
  single agent fails (evals) or needs
  parallel specialists?
   ├── yes ──► MULTI-AGENT
   │           hierarchical first · P2P rarely
   ▼
  high stakes? ──► add human approval`,
  ef:String.raw`  Map steps ahead?   ──► Sales proposal / Support route / Contract review
  Clue drives next?  ──► Production incident (ReAct) / Whole day (Plan-Exec)
  Single agent fails?──► Codebase sub-agents (Hier) / Market debate (Peer)`,
  imgs: [{ src: "./images/patterns/46-decision-build-workflow.jpg", alt: "Build a workflow whenever you can map out the decisions well in advance" }, { src: "./images/patterns/47-decision-build-autonomous-clue.jpg", alt: "Build autonomous systems when the result of one action determines the next" }, { src: "./images/patterns/48-decision-build-autonomous-freedom.jpg", alt: "Build autonomous systems: give agent autonomy to make decisions on its own" }, { src: "./images/patterns/49-decision-build-multiagent.jpg", alt: "Build a multiagent system only when a single agent operationally or empirically fails" , cap: "“Build a multi-agent system only when a single agent operationally or empirically fails.”" }, { src: "./images/patterns/50-agency-control-tradeoff-summary.jpg", alt: "The agency control tradeoff: humans in the loop and deterministic controls vs autonomy" , cap: "“Just because you can give an agent complete autonomy doesn't mean that you should.”" }]
},
{ s:4, q:"Summarise the 8 AI agent design patterns and when to use each.",
  lead:"Eight patterns in three groups, ordered from **most control to most agency**: four workflows, two autonomous-agent patterns, two multi-agent patterns.",
  p:[
    "Patterns **combine**: plan-and-execute with ReAct steps, a router in front of chains.",
    "**Start at the top of the list** and move down only when you need to.",
    "The one idea to keep: the **agency–control trade-off**."
  ],
  f:String.raw`  #  Pattern               Use when
  ───────────────────────────────────────────────────
  WORKFLOWS  (code controls the flow)
  1  Prompt chaining       fixed stages, checks between
  2  Routing               request type picks the path
  3  Parallelization       independent steps, cut latency
  4  Evaluator-optimizer   output must pass a bar

  AUTONOMOUS AGENTS  (model picks the next step)
  5  ReAct                 short, discovery-driven tasks
  6  Plan-and-execute      long tasks with dependencies

  MULTI-AGENT  (agents share one outcome)
  7  Hierarchical          delegate scoped sub-tasks
  8  Peer-to-peer          debate, diverse perspectives`,
  ef:String.raw`  1 Chain        ─► Sales proposal (notes → match → draft)
  2 Route        ─► Support ticket (billing / shipping / returns / human)
  3 Parallel     ─► Contract review (all 3 run AT ONCE):
                    ┌─► Financial terms   ─┐
                    ├─► Legal obligations ─┼─► Final review
                    └─► Compliance issues ─┘
  4 Eval-Opt     ─► Research report (draft → check unsupported claims)
  5 ReAct        ─► Prod incident (logs → error → recent deploys)
  6 Plan-Execute ─► Whole day to-do list / Claude Code large task
  7 Hierarchical ─► Manager / Codex sub-agents (research, review, bug)
  8 Peer-to-Peer ─► Market expansion debate (demand ↔ rival ↔ rules)`
}
];

/* ═════════════════════ DECK 4: AI SYSTEM DESIGN (5 LAYERS) ═════════════════════ */
const G3 = [
{ s:0, q:"The agency–control dial",
  lead:"Every AI design is a dial: **how much the AI decides** vs **how much humans and code control**. The goal isn't maximum autonomy. It's **enough agency to do the job, with control matched to the stakes**.",
  p:[
    "A refund bot without approval → **costly mistakes**.",
    "A health-claims agent without oversight → **harm to people**.",
    "High stakes → **more control** (approvals, deterministic steps).",
    "Low stakes, open-ended → **more agency**."
  ],
  m:"**Can ≠ should.** Just because an agent CAN act alone doesn't mean it SHOULD.",
  f:String.raw`  CONTROL ◄────────────────► AGENCY
  workflows    agents    multi-agent

  high stakes → slide left
  open-ended  → slide right`,
  ef:String.raw`  Support Refund Agent  ──► No human approval? ──► Wrong refunds
                                                   └─► Company loses money
  Health Insurance Claim ──► Auto approve/deny? ──► Serious harm to
                                                    people & company
  GOAL: Give just enough agency + human control for the stakes.`,
  imgs: [{ src: "./images/patterns/26-control-vs-agency-spectrum.jpg", alt: "Control vs Agency spectrum: 4 Workflows, 2 Autonomous agents, 2 Multiagent systems" }]
},
{ s:0, q:"The map: 3 categories, 8 patterns",
  lead:"**Workflows** (code decides the steps): chaining, routing, parallelization, evaluator-optimizer. **Autonomous agents** (the model decides the next step): ReAct, plan-and-execute. **Multi-agent** (agents share a goal): hierarchical, peer-to-peer.",
  p:[
    "Agency goes up as you go down the list.",
    "So do **cost, unpredictability and debugging pain**.",
    "Most production systems live at the **top**."
  ],
  m:"**4-2-2**: 4 workflow patterns, 2 agent patterns, 2 multi-agent patterns.",
  f:String.raw`  WORKFLOWS (4)    chain · route ·
                   parallel · evaluator
        │
  AGENTS (2)       ReAct · plan-and-execute
        │
  MULTI-AGENT (2)  hierarchical · peer-to-peer

  ↓ more agency, more complexity`,
  ef:String.raw`  Workflow (most control)     ──► Sales proposal · Support routing
  Autonomous (middle)         ──► Production incident · Planning your day
  Multi-agent (most complex)  ──► Codebase research+edit · Market expansion`,
  imgs: [{ src: "./images/patterns/26-control-vs-agency-spectrum.jpg", alt: "Control vs Agency spectrum: 4 Workflows, 2 Autonomous agents, 2 Multiagent systems" }]
},
{ s:1, q:"Workflows: code is the boss",
  lead:"In a workflow, **code defines the steps and branches**, and the LLM makes judgements **inside a step** (classify, extract, write). Use it when you can **map the process in advance**, which covers most business processes.",
  p:[
    "Companies already have **rules and approvals**, which map straight onto steps.",
    "**Testable** step by step → easy to find failures.",
    "**Auditable**: you can show exactly what ran → compliance.",
    "**Predictable** cost and latency.",
    "Rule: if a workflow can do it, **start there**."
  ],
  m:"**Code decides the path, the LLM decides inside the step.**",
  f:String.raw`  [code] step 1 → LLM classify
  [code] branch by rule
     ├─ A → LLM write
     └─ B → LLM summarise
  [code] stop`,
  ef:String.raw`  Sales Proposal (code owns steps, LLM works inside each step):
  [Discovery Notes] ─► LLM extract reqs ─► LLM match offerings ─► LLM draft
  (If wrong: pinpoint extraction vs matching vs drafting!)`,
  imgs: [{ src: "./images/patterns/06-four-workflow-building-blocks.jpg", alt: "Four workflow building blocks: prompt chaining, routing, parallelization, evaluator-optimizer" }, { src: "./images/patterns/07-combined-building-blocks.jpg", alt: "Combined workflow building blocks: Router -> parallel Checks -> Evaluator -> Goes out" }]
},
{ s:1, q:"Chaining and routing",
  lead:"**Prompt chaining** = an **assembly line**: call 1's output feeds call 2, with checks in between (extract → match → draft a proposal). **Routing** = a **receptionist**: the LLM picks the category, and code sends it down the right path, with a **fallback** when unsure.",
  p:[
    "Chaining: each step has **its own small prompt** → easy to see which step broke.",
    "Chaining assumes **every request takes the same path**.",
    "Routing: billing / shipping / returns, and each route can be its own chain.",
    "Low confidence → **human review**."
  ],
  m:"**Chain = assembly line. Route = receptionist.**",
  f:String.raw`  CHAIN
  notes → extract → [check] → match → draft

  ROUTE
  ticket → LLM: category?
    ├ billing  → chain A
    ├ shipping → chain B
    └ unsure   → human`,
  ef:String.raw`  1) Sales Proposal (CHAIN):
     Discovery notes ─► Extract reqs ─► Match approved offerings ─► Draft
  2) Customer Support (ROUTE):
     Ticket ─► LLM classifies:
               ├─ Billing   ─► billing process / chain
               ├─ Shipping  ─► shipping process / chain
               ├─ Returns   ─► returns process / chain
               └─ Uncertain ─► human escalation`,
  imgs: [{ src: "./images/patterns/01-prompt-chaining-sales-proposal.jpg", alt: "Prompt chaining: discovery notes to proposal" , cap: "“If the proposal goes wrong, you can inspect whether the problem started in extraction, matching, or drafting.”" }, { src: "./images/patterns/02-routing-categorize-branch.jpg", alt: "Routing: AI categorize and code select branch" , cap: "“The model only decides the category and the code controls which path runs — plus a fallback for uncertain requests.”" }]
},
{ s:1, q:"Parallelization and the evaluator–optimizer loop",
  lead:"**Parallelization** = **split the work**: run independent LLM calls at once, then merge (financial, legal and compliance checks on a contract). **Evaluator–optimizer** = **writer + editor**: generate → evaluate → revise until it passes, with a **retry cap**.",
  p:[
    "Parallel only works if the steps are **independent**.",
    "Total time ≈ **the slowest call**, not the sum.",
    "The evaluator can be an **LLM or rule checks**.",
    "Chaining runs **forward once**. The evaluator loop **goes back**.",
    "The same issue keeps failing → **stop and call a human**."
  ],
  m:"**Parallel = split the bill. Evaluator = an editor sending drafts back.**",
  f:String.raw`  PARALLEL             EVALUATOR LOOP
  ┌─ check A ─┐        write ──► evaluate
  ├─ check B ─┼─► merge   ▲          │ fail
  └─ check C ─┘           └─ revise ─┘
                       pass → output
                       cap hit → human`,
  ef:String.raw`  1) Contract Review (PARALLEL — all 3 run at the same time):
                    ┌─► Analyze financial terms  ─┐
     [Contract] ────┼─► Identify legal obligs.   ─┼─► [Final Review]
                    └─► Flag compliance issues   ─┘

  2) Research Report (EVALUATOR-OPTIMIZER):
     ┌──────────────────────────────┐
     ▼                              │ fail (revise, cap retries)
     [Draft report] ──► [Check unsupported claims]
                             ├─► pass        ─► Final report
                             └─► same issue  ─► Stop → Human`,
  imgs: [{ src: "./images/patterns/03-parallelization-contract-review.jpg", alt: "Parallelization: contract financial, legal, compliance review" , cap: "“Since these checks are independent, they don't need to wait on each other — only the final review needs all three.”" }, { src: "./images/patterns/04-evaluator-optimizer-research-report.jpg", alt: "Evaluator-optimizer: research report retry cap and human escalation" , cap: "“If the evaluator keeps finding the same problem, stop and involve a human rather than assuming another retry fixes it.”" }]
},
{ s:1, q:"Mix the blocks (job-screening example)",
  lead:"The patterns combine like Lego. **Job screening**: the resume, cover letter and portfolio reviews run in **parallel**, **one call combines** them, an **evaluator** checks for bias, and a **human makes the final call**.",
  p:[
    "A common shape: **router → chain or parallel → evaluator**.",
    "It's still a workflow: code controls everything.",
    "High stakes (hiring) → **a human decides**.",
    "These 4 patterns come from **Anthropic's \"Building effective agents\"**."
  ],
  m:"**Route → Run (chain or parallel) → Review (evaluator) → Human if risky.**",
  f:String.raw`   resume   cover   portfolio   (parallel)
      └───────┼───────┘
              ▼
       combine → recommendation
              ▼
       evaluator: bias check
              ▼
       human decides`,
  ef:String.raw`  Job Application Screening (Parallel + Validation Loops + Join + Review):
  [Application]
     ├──► [Review resume] ───────► {valid?} ── no (≤2) ─┐
     │       ▲                        │                 │
     │       └── fix / re-parse ◄─────┼─────────────────┘
     │                                └─ yes ───────────┐
     │                                                  │
     ├──► [Review cover letter] ─► {is letter?} ── no ─┐│
     │       ▲                        │                 ││
     │       └── request / re-run ◄───┼─────────────────┘│
     │                                └─ yes ───────────┼┼─► {ALL 3 OK?}
     │                                                  ││       │
     └──► [Review portfolio] ────► {ready?} ── no (≤2) ─┐│       ├─ missing/fail
             ▲                        │                 ││       │    └─► Ask candidate
             └── wait / re-fetch ◄────┼─────────────────┘│       │        or Reject
                                      └─ yes ───────────┴┘       │
                                                                 ▼ all 3 ready
                                                  [Combine → 1 Recommendation]
                                                                 │
                                                                 ▼
                                ┌─► {Bias / evidence check?} ◄───┘
                                │        ├─ fail (≤2) ─► Re-score
                                │        └─ pass      ─► [Human Final Call]`,
  imgs: [{ src: "./images/patterns/05-job-application-screening.jpg", alt: "Screen job applications: resume, cover letter, portfolio in parallel to recommendation" }, { src: "./images/patterns/07-combined-building-blocks.jpg", alt: "Combined workflow building blocks: Router -> parallel Checks -> Evaluator -> Goes out" }]
},
{ s:2, q:"Autonomous agents: the agent loop",
  lead:"An autonomous agent **chooses its own next step**: act → observe → add to context → decide again, until done or a stop rule fires. The path is decided **during** the task, so two runs can differ. **You still own permissions and stop rules.**",
  p:[
    "Use it when **the next step depends on what you discover**.",
    "Each result goes into **working context**.",
    "Long tasks → **summarise the old context**.",
    "Frameworks (LangGraph, OpenAI Agents SDK) provide the loop."
  ],
  m:"**Act → Observe → Think → repeat.** The agent picks the moves, you build the walls.",
  f:String.raw`  goal → LLM decides ──► done? → answer
           ▲       │ no
           │       ▼
        observe ◄─ act (tool, within permissions)

  stop rule: max steps / timeout`,
  ef:String.raw`  Production Incident Investigation (agent loop):
  [Alert] ─► Check logs ─► Spot unusual error ─► Check recent deploys
                ▲                                       │
                └────── add clue to working context ◄───┘
                                                        └─► Root cause found`,
  imgs: [{ src: "./images/patterns/08-autonomous-agent-decisions.jpg", alt: "Autonomous agent chooses action, tools, and when to stop" }, { src: "./images/patterns/09-autonomous-agent-non-deterministic-runs.jpg", alt: "Different runs take different paths to a similar outcome" , cap: "“The actual sequence of actions may differ from one run to another, even when the goal looks very similar.”" }, { src: "./images/patterns/10-agent-loop-basics.jpg", alt: "The agent loop: takes an action, sees the result, decides what is next" }, { src: "./images/patterns/11-agent-loop-working-context.jpg", alt: "Working context accumulates Result 1, Result 2, Latest result" }, { src: "./images/patterns/12-agent-loop-stopping-criteria.jpg", alt: "Agent loop exits on Task complete or Stopping criteria" }, { src: "./images/patterns/13-agent-loop-context-filling.jpg", alt: "Working context filling up across steps 1 to 5" }, { src: "./images/patterns/14-agent-loop-context-summarization.jpg", alt: "Older results summarized into working context to save space" , cap: "“For longer tasks, the system summarizes older context instead of carrying over everything forever.”" }, { src: "./images/patterns/15-agent-framework-loop.jpg", alt: "You define model/instructions/tools; LangGraph or Agents SDK runs the loop" }, { src: "./images/patterns/16-you-decide-vs-model-chooses.jpg", alt: "You decide permissions and stopping criteria; the model chooses its next action" , cap: "“You still decide the permissions and stopping criteria, even though the model chooses its next action.”" }]
},
{ s:2, q:"ReAct vs plan-and-execute",
  lead:"**ReAct** = a **detective following clues**: think → act → observe → repeat (debugging an incident). **Plan-and-execute** = a **to-do list**: plan the steps first, execute, update the plan (long tasks). **Combine them**: plan the big task, then ReAct each step.",
  p:[
    "ReAct: great for **short, discovery** tasks, but it can **lose track** on long ones.",
    "Plan-and-execute: an anchor for **long, dependent** tasks.",
    "Claude Code and Codex make a **to-do list first**.",
    "Replan when a step fails or reveals new info."
  ],
  m:"**ReAct = detective. Plan-and-execute = to-do list.** For a big task: list first, then the detective works inside each item.",
  f:String.raw`  REACT               PLAN-AND-EXECUTE
  think → act         plan: [ ]1 [ ]2 [ ]3
    ▲       │           │
    └ observe ┘         ▼
                      do 1 (ReAct) → [x]
                      replan → do 2 ...`,
  ef:String.raw`  Short Clue Hunt (ReAct)   ──► Prod incident: logs → error → deploys
  Long Multi-Step (Plan)    ──► Whole day / Claude Code to-do list
  Combined                  ──► Plan-Exec builds list; ReAct runs each step`,
  imgs: [{ src: "./images/patterns/17-planning-fly-vs-before.jpg", alt: "Autonomous agent: planning on the fly vs planning before acting" }, { src: "./images/patterns/18-react-vs-plan-execute.jpg", alt: "ReAct vs Plan and Execute" }, { src: "./images/patterns/19-pattern-5-react-banner.jpg", alt: "Pattern 5 of 8: ReAct" }, { src: "./images/patterns/20-react-reason-act-loop.jpg", alt: "ReAct loop: Model reasons, Acts via tool call/lookup/retrieval, repeats" }, { src: "./images/patterns/21-react-paper-google-princeton.jpg", alt: "ReAct 2022 paper: Synergizing Reasoning and Acting in Language Models" }, { src: "./images/patterns/22-react-prod-incident-clues.jpg", alt: "ReAct production incident: checks logs, unusual error, recent deployments, next clue" }, { src: "./images/patterns/23-react-prod-incident-result.jpg", alt: "ReAct production incident full clue chain to Result" }]
},
{ s:3, q:"Multiple agents ≠ a multi-agent system",
  lead:"**Multiple agents** = several agents doing **unrelated** tasks. A **multi-agent system** = agents working toward **one shared outcome**, where one agent's output **affects** another's work. Use one **only when a single agent provably fails**.",
  p:[
    "Research agent → findings → coding agent = **a system**.",
    "5 agents on 5 unrelated jobs = **not a system**.",
    "Good reasons: **specialists, separate contexts, parallel work**.",
    "Anthropic warns: **don't go multi-agent prematurely**."
  ],
  m:"**Shared goal + connected work = a system.** Otherwise it's just a crowd.",
  f:String.raw`  NOT a system         SYSTEM
  A → task 1           research ─findings─► coder
  B → task 2                └─── shared goal ───┘
  C → task 3`,
  ef:String.raw`  NOT a multi-agent system:
    5–6 agents running 5 unrelated tasks (no shared goal)

  IS a multi-agent system:
    Agent 1 (research codebase) ──findings──► Agent 2 (implement change)
    (Connected work → shared outcome!)`,
  imgs: [{ src: "./images/patterns/27-multiple-agents-neq-multiagent-system.jpg", alt: "Multiple agents is not equal to a multiagent system" , cap: "“What matters is whether the agents work toward a shared outcome and their work is connected.”" }, { src: "./images/patterns/28-multiple-agents-unrelated.jpg", alt: "Multiple agents working independently on unrelated tasks" }, { src: "./images/patterns/29-multiagent-shared-outcome.jpg", alt: "Multiagent system coordinated toward a shared outcome" }]
},
{ s:3, q:"Hierarchical vs peer-to-peer",
  lead:"**Hierarchical** = **a manager with reports**: a supervisor delegates scoped tasks to sub-agents, each with its own tools and context, and they return short findings. **Peer-to-peer** = **a debate panel**: no boss, agents talk directly. It's rich, but **costly and hard to trace**.",
  p:[
    "Hierarchical keeps the **main context clean** + gives **parallelism**.",
    "Great for **research, search, code investigation**.",
    "Peer-to-peer: exploratory debate (market expansion: demand vs competitors vs regulation).",
    "Production systems (Claude Code, Codex) use **scoped sub-agents**, not peer-to-peer.",
    "Risks: scattered context, errors that ripple, details lost in summaries."
  ],
  m:"**A manager with reports (common) vs a debate panel (rare).**",
  f:String.raw`  HIERARCHICAL          PEER-TO-PEER
     supervisor           A ◄──► B
     ┌───┴───┐             ▲     ▲
   sub-A   sub-B           └─ C ─┘
  (short findings)       (no boss, costly)`,
  ef:String.raw`  Claude Code / Codex (PROD)   ──► Hierarchical sub-agents (easy to trace)
  Market Expansion Research    ──► Peer-to-peer debate (rare, high cost)`,
  imgs: [{ src: "./images/patterns/45-claude-codex-hierarchical-delegation.jpg", alt: "Claude Code and Codex use hierarchical delegation with scoped subagents for easier tracing" , cap: "“Even Claude Code and Codex use scoped sub-agents — hierarchical delegation is much easier to understand and trace.”" }],
  imgs: [{ src: "./images/patterns/33-multiagent-spectrum-highlighted.jpg", alt: "Control vs Agency spectrum highlighting Multiagent systems" }, { src: "./images/patterns/34-supervisor-subagents.jpg", alt: "Supervisor agent delegating tasks to three subagents" }, { src: "./images/patterns/35-subagent-isolation-findings.jpg", alt: "Subagent with own instructions, tools, and context returning Findings to Main agent" }, { src: "./images/patterns/36-clean-context-parallel-subagents.jpg", alt: "Main agent keeps clean context while subagents run in parallel" , cap: "“Keeps the main agent's context clean and brings back focused findings without filling it with the whole search.”" }, { src: "./images/patterns/37-peer-to-peer-results-feedback.jpg", alt: "Peer-to-peer agents with own tools and context exchanging results and feedback" }, { src: "./images/patterns/38-peer-market-expansion-debate.jpg", alt: "Market expansion debate: Customer demand vs Competitors vs Local regulations" }, { src: "./images/patterns/39-peer-other-markets.jpg", alt: "Demand research, Competition, and Regulations agents exploring other markets" }, { src: "./images/patterns/40-peer-findings-investigate-next.jpg", alt: "Peer findings shared directly to decide what to investigate next" }, { src: "./images/patterns/41-peer-debate-diverse-perspective.jpg", alt: "Debate and diverse perspective across peer agents" }, { src: "./images/patterns/42-peer-complexity-cost.jpg", alt: "Peer-to-peer multiagent trade-off: very high complexity and cost" , cap: "“Adds incredible complexity and cost because of all the back and forth — reach for this only when debate is required.”" }]
},
{ s:4, q:"Choosing: the one-minute decision",
  lead:"**Can you map the steps?** → workflow. **Does the next step depend on what's found?** → autonomous agent (short → ReAct, long → plan-and-execute). **Does a single agent provably fail?** → multi-agent, hierarchical first. Then add **human approval** where the stakes are high.",
  p:[
    "Start **simple**: AI is already non-deterministic.",
    "Every bit of complexity must be **earned with evidence** (evals or an operational need).",
    "The one idea to keep: **the agency–control trade-off**."
  ],
  m:"**Map it → workflow. Discover it → agent. Prove it fails → multi-agent.**",
  f:String.raw`  map the steps in advance? ── yes ─► WORKFLOW
         │ no
  next step depends on findings? ──► AGENT
         │
  single agent fails (evals)? ──► MULTI-AGENT
         │
  high stakes? ──► add human approval`,
  ef:String.raw`  Map steps ahead?   ──► Sales proposal / Support route / Contract review
  Clue drives next?  ──► Production incident (ReAct) / Whole day (Plan-Exec)
  Single agent fails?──► Codebase sub-agents (Hier) / Market debate (Peer)`,
  imgs: [{ src: "./images/patterns/46-decision-build-workflow.jpg", alt: "Build a workflow whenever you can map out the decisions well in advance" }, { src: "./images/patterns/47-decision-build-autonomous-clue.jpg", alt: "Build autonomous systems when the result of one action determines the next" }, { src: "./images/patterns/48-decision-build-autonomous-freedom.jpg", alt: "Build autonomous systems: give agent autonomy to make decisions on its own" }, { src: "./images/patterns/49-decision-build-multiagent.jpg", alt: "Build a multiagent system only when a single agent operationally or empirically fails" , cap: "“Build a multi-agent system only when a single agent operationally or empirically fails.”" }, { src: "./images/patterns/50-agency-control-tradeoff-summary.jpg", alt: "The agency control tradeoff: humans in the loop and deterministic controls vs autonomy" , cap: "“Just because you can give an agent complete autonomy doesn't mean that you should.”" }]
}
];

/* ── G4: AI System Design, 5 Layers (aish3.md) ── */
