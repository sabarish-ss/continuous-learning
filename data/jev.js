const S8 = [
  "1 · What Jev Is",
  "2 · Why It's Fast & Cheap",
  "3 · Use Cases",
  "4 · Limitations",
  "5 · Hybrid Architecture"
];

const D8 = [
/* ───────────── 1. WHAT JEV IS ───────────── */
{ s:0, q:"What is Jev, and how is it different from models like GPT, Claude or Gemini?",
  lead:"GPT, Claude and Gemini are **language generators**: they predict the next token, append it, and repeat, which is **autoregressive generation** over a huge vocabulary. Jev is what Typesafe calls a **system-1 model**: it takes a **state** (the information to look at) and returns a **typed, schema-shaped answer with probabilities** that software can act on directly. **Fast, structured decisions, not free text.**",
  p:[
    "**Input**: anything, like a modern LLM (text, page state, a document).",
    "**Output**: severely constrained: **a choice, a score, or a probability**.",
    "\"System 1\" = fast, intuitive judgments (from Kahneman), versus slow, step-by-step System 2 reasoning.",
    "The output goes **straight into code** (an if/else, a router), not to a human reader.",
    "Claimed: **~200× faster and ~500× cheaper** than standard LLMs, for the decisions it can make."
  ],
  f:String.raw`  LLM (GPT / Claude / Gemini)
  input ─► token ─► token ─► token ─► ... text
           (each waits for the previous one)

  SYSTEM-1 MODEL (Jev)
  state ─► typed decision + probability
           { choice: "search", p: 0.93 }
                  │
                  ▼
           software acts on it directly`
},
{ s:0, q:"What is autoregressive generation, and why does it make LLMs slow for simple decisions?",
  lead:"**Autoregressive** means each new token depends on all the tokens before it. To produce 10 tokens, the model runs **10 sequential steps**, each choosing from a **vocabulary of ~100K+ tokens**, and each waiting for the last. For a simple decision like \"which tool?\", that's wasted work: you only needed **one pick from 3 options**.",
  p:[
    "Latency grows with the **output length**.",
    "Every step computes a probability distribution over the **whole vocabulary**.",
    "An LLM answering \"search\" may still produce reasoning, formatting and JSON tokens around it.",
    "A system-1 model skips the sequence entirely: **one output, from a small option set**."
  ],
  f:String.raw`  LLM answering "which tool?"
  step 1  → "The"      (from ~100K tokens)
  step 2  → " best"
  step 3  → " tool"
  ...
  step 10 → "search"   10 sequential steps

  SYSTEM-1
  one pass → search (from 3 options)  ✓`
},
{ s:0, q:"What three kinds of output can Jev produce?",
  lead:"Jev only does **three things**. **Choice**: pick one option from a predefined set (which tool: search, email or calendar?). **Score**: rate something on a defined scale (how urgent is this message, 1–5?). **Probability**: how likely it is that something is true (does this retrieved document answer the question?).",
  p:[
    "**Choice** → routing, tool selection, classification, dropdown picks in browser automation.",
    "**Score** → urgency, risk, quality ratings.",
    "**Probability** → relevance checks, true/false judgments, guardrails.",
    "You **define the schema** (the options or the scale) at request time.",
    "Every answer comes with **probabilities**, so you can set thresholds."
  ],
  f:String.raw`  CHOICE       "which tool?"
               [search · email · calendar] → search

  SCORE        "how urgent, 1–5?"
               customer message → 4

  PROBABILITY  "does this doc answer the question?"
               → 0.87 true`
},
{ s:0, q:"How is Jev different from a traditional machine-learning classifier?",
  lead:"A traditional classifier is **trained for one specific decision**: a new label set means new data and retraining. Jev lets you **define a brand-new decision schema at request time, with no retraining**, and it accepts general inputs like an LLM. So: **general-purpose input like an LLM, constrained output like a classifier**.",
  p:[
    "Classifier: fixed labels, needs labelled training data per task.",
    "LLM: any task, but slow, expensive free-text output.",
    "Jev: any task framed as **choice / score / probability**, fast and cheap.",
    "A practical upside: **prototype new decisions instantly**, with no training pipeline."
  ],
  f:String.raw`                 input      output     new task
  ───────────────────────────────────────────────────
  ML classifier    narrow     fixed      retrain
  LLM              anything   free text  just prompt
  Jev (system-1)   anything   typed      new schema,
                              decision   no retraining`
},

/* ───────────── 2. FAST & CHEAP ───────────── */
{ s:1, q:"Why can a system-1 model be so much faster and cheaper than an LLM?",
  lead:"Three reasons. **1 No sequential decoding**: it returns one option, score or probability instead of generating token after token. **2 A tiny output space**: choosing from a handful of options instead of a ~100K-token vocabulary over many steps. **3 Parallel judgments**: many independent decisions can be evaluated **at the same time**, not one after another.",
  p:[
    "LLM cost and latency scale with **output tokens**. A system-1 model produces essentially one decision.",
    "Constraining the problem **massively reduces** what the model has to compute.",
    "Parallelism: score 50 documents for relevance in one batch.",
    "The **200× faster / 500× cheaper** numbers are the vendor's headline claims. **Verify them on your own workload**."
  ],
  f:String.raw`  LLM
  decision 1: t1 → t2 → t3 → ... → t10
  decision 2:                         t1 → t2 → ...
  (sequential tokens, often sequential calls)

  SYSTEM-1
  decision 1 ─┐
  decision 2 ─┼─► evaluated in parallel
  decision 3 ─┘    one typed output each`
},
{ s:1, q:"Should you trust claims like \"200× faster and 500× cheaper\"? How would you verify them?",
  lead:"Treat them as **headline claims for a specific kind of task**, not a general truth. I'd **benchmark on my own decisions**: build a labelled set, run Jev vs my current LLM (and maybe a small LLM), and compare **accuracy, p50/p95 latency and cost per 1,000 decisions**. The speed-up only matters if **accuracy holds** for that decision.",
  p:[
    "The comparison baseline matters: vs a frontier LLM, or vs a small, fast model?",
    "Measure **end-to-end latency**, including network round trips.",
    "Check the **probability calibration**: does 0.9 really mean right 90% of the time?",
    "Look at the **failure cases**: dates, counting and multi-step logic are known weak spots.",
    "Decide **per decision type**, not for the whole system."
  ],
  f:String.raw`  labelled decisions (e.g. 500 routing cases)
            │
   ┌────────┼─────────┐
   ▼        ▼         ▼
  Jev    small LLM  current LLM
   │        │         │
   └────────┼─────────┘
            ▼
  accuracy · p95 latency · $ per 1K
  · calibration · failure types
            │
  switch only where accuracy holds`
},

/* ───────────── 3. USE CASES ───────────── */
{ s:2, q:"What kinds of use cases fit a system-1 model like Jev?",
  lead:"Anything that can be framed as a **bounded decision**: a known, small set of options, a score, or a yes/no probability. Examples from the transcript: **browser automation** (booking a Google Flights ticket in about 8 seconds, where every step is a bounded pick), **predictive spreadsheets** (sentiment and urgency for thousands of reviews in milliseconds), and **email classification**.",
  p:[
    "**Agent routing**: which tool, which model, which workflow next.",
    "**RAG**: is this retrieved chunk relevant? (a probability per chunk)",
    "**Triage**: urgency, priority, risk scores.",
    "**Evals and guardrails**: fast online checks (the AI slop detector).",
    "Common pattern: **high volume + bounded output + latency-sensitive**."
  ],
  f:String.raw`  FITS (bounded)                 DOESN'T FIT
  ─────────────────────────────────────────────
  which tool / model / route     write the reply
  sentiment · urgency (1–5)      draft a document
  relevant? (probability)        plan a project
  pick a dropdown option         write + debug code
  spam or not                    multi-step maths`
},
{ s:2, q:"How would you use Jev for agent routing and orchestration?",
  lead:"An agent constantly makes **bounded decisions**: which tool to call, which model should handle the request, which workflow runs next. The options are **known upfront**, so these are **choice** decisions. Use the system-1 model for routing, and reserve the **expensive LLM** for the steps that need generation or deep reasoning. Fall back to the LLM when the **confidence is low**.",
  p:[
    "Routing calls happen **on every step**, so they're a big share of the cost and latency.",
    "Define the options explicitly: `[\"search\", \"email\", \"calendar\", \"none\"]`.",
    "Use the returned **probability** as a confidence signal: below the threshold → ask the LLM, or ask the user.",
    "Log the decisions and measure **routing accuracy** on a labelled set.",
    "The LLM still does the **actual work** inside each route."
  ],
  c:String.raw`# Illustrative pattern only: check Typesafe's docs for the real SDK and field names
TOOLS = ["search", "email", "calendar", "none"]

def route(user_message, history):
    decision = system1.choose(                      # one fast, typed decision
        state={"message": user_message, "recent": history[-3:]},
        options=TOOLS)
    if decision.probability < 0.75:                 # low confidence
        return llm_router(user_message, TOOLS)      # fall back to the LLM
    return decision.choice

tool = route(msg, history)
result = run_tool(tool, msg) if tool != "none" else None
reply = llm.generate(msg, context=result)           # generation stays with the LLM`,
  f:String.raw`  user message
       │
       ▼
  SYSTEM-1: choose tool
  [search · email · calendar · none]
       │ p ≥ 0.75?
   ┌───┴──────────┐
   ▼ yes          ▼ no
  run the tool   LLM decides
   └──────┬───────┘
          ▼
  LLM writes the reply (unbounded part)`
},
{ s:2, q:"How can a system-1 model be used for AI evals and guardrails?",
  lead:"Evals and guardrails are mostly **bounded judgments**: is it relevant, is it safe, how good is it on a rubric category? A system-1 model can output a **probability or score per category**, fast and cheap enough to run **online on every request**. The transcript's example is the **AI slop detector**: it scores a website on categories like colour and typography for \"AI-generated vs human\", then combines them into one score (for example, anthropic.com scored **26% AI slop**).",
  p:[
    "Break a judge rubric into **separate bounded questions**, one per category.",
    "Aggregate the category probabilities into an overall score.",
    "Cheap enough for **online guardrails**: block or escalate in milliseconds.",
    "Use LLM judges for **nuanced, explanatory** evaluation, and system-1 for **high-volume checks**.",
    "**Calibrate it against human labels**, just like any judge."
  ],
  f:String.raw`  website / response to evaluate
            │
   ┌────────┼─────────┬──────────┐
   ▼        ▼         ▼          ▼
  colour  typography  layout    copy     ← one bounded
  p(AI)   p(AI)       p(AI)     p(AI)       judgment each
   └────────┴─────────┴──────────┘
                │ aggregate
                ▼
         overall: 26% AI slop

  same pattern → online guardrails
  (unsafe? off-policy? → block / escalate)`
},
{ s:2, q:"What is \"Jev engineering\"? How do you break a problem into bounded decisions?",
  lead:"It's the skill of **decomposing a general problem into a series of small, bounded decisions** that a system-1 model can make, leaving only the truly open-ended parts to an LLM. Ask, at each step: **can this be framed as a choice, a score or a probability?** If yes, it's a system-1 step. If it needs **free-form output or multi-step reasoning**, it stays with the LLM.",
  p:[
    "Example (support inbox): spam? (probability) → category? (choice) → urgency? (score) → the reply (LLM).",
    "Example (browser booking): which field? which dropdown value? which date? (all choices).",
    "Keep the option sets **small and unambiguous**.",
    "Make the **state** contain exactly what's needed for the decision.",
    "Measure each decision's accuracy separately."
  ],
  f:String.raw`  big task: "handle this support email"
            │ decompose
            ▼
  spam?            → probability   (system-1)
  category?        → choice        (system-1)
  urgency 1–5?     → score         (system-1)
  needs a human?   → probability   (system-1)
  write the reply  → generation    (LLM)

  question at each step:
  choice / score / probability?  → system-1
  free text / multi-step?        → LLM`
},

/* ───────────── 4. LIMITATIONS ───────────── */
{ s:3, q:"What are Jev's limitations? Why won't it replace LLMs?",
  lead:"Typesafe's own docs say it **struggles with arithmetic, counting, comparing dates, and multi-step reasoning**. More fundamentally, it **can't generate**: no drafts, no code, no plans, no free-form answers. Real agentic work mixes **bounded decisions** with **unbounded operations**, and the unbounded parts still need an LLM.",
  p:[
    "**Coding agent**: Jev can judge \"does this meet the requirement?\", \"which issue is this bug?\", \"how risky is this change?\"",
    "But understanding a codebase, planning, and **writing and debugging code** are unbounded → an LLM.",
    "**Email automation**: Jev classifies spam, but an LLM **writes the reply**.",
    "So it's a **component inside workflows**, not a replacement for them.",
    "The opposite extreme is also wrong: it **does** make many decisions dramatically cheaper."
  ],
  f:String.raw`  CODING AGENT
  ┌─ bounded (system-1 can do) ──────────┐
  │ meets the requirement?  (probability)│
  │ which issue?            (choice)     │
  │ how risky?              (score)      │
  └──────────────────────────────────────┘
  ┌─ unbounded (needs an LLM) ───────────┐
  │ understand the codebase · plan ·     │
  │ write code · debug                   │
  └──────────────────────────────────────┘

  weak spots: arithmetic · counting ·
              dates · multi-step reasoning`
},
{ s:3, q:"What is the difference between bounded and unbounded decisions, and why does it matter?",
  lead:"A **bounded decision** has a **known, small set of possible outputs** (pick one of N, rate 1–5, true/false). An **unbounded operation** has an **open-ended output space** (write an email, generate code, make a plan). It's the dividing line for what system-1 models can do, and it's the first question to ask when deciding where to use one.",
  p:[
    "Bounded: route, classify, score, verify, select.",
    "Unbounded: generate, summarise, plan, reason across many steps, transform free text.",
    "Many \"unbounded\" tasks contain **bounded sub-decisions**: pull those out.",
    "Cost follows the split: bounded steps get cheap and fast, while unbounded steps keep LLM cost.",
    "Watch the grey zone: tasks with **hidden reasoning** (date comparisons, counting) look bounded but fail."
  ],
  f:String.raw`  BOUNDED                    UNBOUNDED
  ─────────────────────────────────────────
  known small output space   open output space
  choice · score · p(true)   text · code · plans
  system-1 model             LLM

  grey zone: looks bounded but needs
  reasoning (dates, counts, maths) → LLM`
},

/* ───────────── 5. HYBRID ARCHITECTURE ───────────── */
{ s:4, q:"Design a hybrid architecture that combines LLMs with a system-1 model.",
  lead:"Let **LLMs handle the big tasks** (generation, planning, deep reasoning) and let the **system-1 model handle the many small semantic decisions** around them (routing, relevance, eval scoring, guardrails). Most calls in an agentic system are small decisions, so moving them to a cheap, fast model **cuts overall cost and latency** without losing quality where it matters.",
  p:[
    "**Front door**: system-1 classifies the intent and urgency, and routes.",
    "**RAG**: system-1 scores each retrieved chunk's relevance. The LLM answers from the top ones.",
    "**Agent loop**: system-1 picks the next tool. The LLM writes the tool arguments and the final answer.",
    "**Quality gate**: system-1 guardrail checks online. An LLM judge does deep offline evals.",
    "**Low confidence** on any system-1 decision → escalate to the LLM or a human."
  ],
  f:String.raw`  request
     │
  [S1] intent + urgency ─► route
     │
  retrieve chunks
     │
  [S1] relevance p(chunk) ─► keep top 5
     │
  [LLM] plan + generate answer
     │
  [S1] guardrail: safe? on-policy?
     │ pass            │ fail / low p
     ▼                 ▼
   reply          escalate (LLM / human)

  S1 = system-1 model (cheap, fast, many calls)
  LLM = few, expensive, open-ended calls`
},
{ s:4, q:"How do you use the probabilities a system-1 model returns?",
  lead:"Probabilities turn decisions into **confidence-aware** decisions. Set **thresholds per decision type**: act automatically above it, **escalate** (to an LLM or a human) below it. First check **calibration**: on a labelled set, do 0.9-confidence answers really come out right about 90% of the time?",
  p:[
    "**High-stakes** decisions → higher thresholds, and more escalation.",
    "**Relevance filtering**: keep chunks with p ≥ 0.6 instead of a fixed top-k.",
    "**Ranking**: sort options by probability, not just the top pick.",
    "Track the **escalation rate**: too high = little saving, too low = risky.",
    "Re-check calibration when your inputs or domain change."
  ],
  c:String.raw`# Calibration check: bucket by confidence, compare with actual accuracy
from collections import defaultdict
buckets = defaultdict(lambda: [0, 0])          # bucket -> [correct, total]

for case in labelled_cases:
    d = system1_decide(case.state, case.options)   # returns choice + probability
    b = round(d.probability, 1)                    # 0.5, 0.6, ... 1.0
    buckets[b][0] += d.choice == case.expected
    buckets[b][1] += 1

for b in sorted(buckets):
    correct, total = buckets[b]
    print(f"confidence {b:.1f}: accuracy {correct/total:.0%} (n={total})")
# well calibrated → accuracy ≈ confidence; pick the threshold from this table`,
  f:String.raw`  decision + probability
            │
     p ≥ threshold?
   ┌────────┴────────┐
   ▼ yes             ▼ no
  act automatically  escalate → LLM / human

  CALIBRATION TABLE
  confidence 0.9 → accuracy 91% ✓
  confidence 0.7 → accuracy 58% ✗ (over-confident)
  → set the threshold where accuracy is acceptable`
},
{ s:4, q:"How would you introduce a system-1 model into an existing LLM application?",
  lead:"Start by **finding the bounded decisions already being made by expensive LLM calls**: routers, classifiers, relevance checks, guardrails. Pick the **highest-volume** one, build a **labelled eval set**, compare accuracy, latency and cost, and switch **only where accuracy holds**, keeping the LLM as a **low-confidence fallback**. Typesafe offers an API key and an **agent skill file** that scans your repository for places Jev could cut cost.",
  p:[
    "Audit your traces: which LLM calls return **one label, a number or yes/no**?",
    "Rank them by **call volume × cost**. That's where the savings are.",
    "**Shadow mode** first: run system-1 in parallel and compare without acting on it.",
    "Roll out gradually, and monitor the accuracy and escalation rate.",
    "Keep LLMs for everything **unbounded**."
  ],
  f:String.raw`  traces → find LLM calls that return
           one label / a number / yes-no
              │
  rank by volume × cost
              │
  labelled eval: system-1 vs LLM
              │
  shadow mode (compare, don't act)
              │
  accuracy holds? ── no ──► keep the LLM
              │ yes
  switch + low-confidence LLM fallback
              │
  monitor accuracy · escalation · $`
}
];

const G8 = [
{ s:0, q:"Jev in one picture: decide, don't generate",
  lead:"LLMs **generate text token by token**. Jev, a **system-1 model** from Typesafe, takes a **state** and returns a **typed decision + probability** that code can act on. Input: anything. Output: tightly constrained.",
  p:[
    "LLMs (GPT, Claude, Gemini) = autoregressive: each token waits for the previous one.",
    "Jev = one structured answer, straight into your software.",
    "\"System 1\" = fast, intuitive judgment (versus slow System-2 reasoning).",
    "Claimed ~200× faster, ~500× cheaper, **for the decisions it can make**."
  ],
  m:"**LLM = a writer. Jev = a referee.** The writer writes, the referee makes fast calls.",
  f:String.raw`  LLM   input → t → t → t → ... → text
  JEV   state → { choice, probability }
                      │
                code acts on it`
},
{ s:0, q:"The three outputs: choice, score, probability",
  lead:"Jev does exactly **three things**: **choice** (pick one of N options), **score** (rate on a scale, e.g. urgency 1–5), and **probability** (how likely is it true, e.g. does this doc answer the question?). You **define the options or scale** each time, with **no retraining**, unlike a classic ML classifier.",
  p:[
    "Choice → routing, tool picks, dropdowns, categories.",
    "Score → urgency, risk, quality.",
    "Probability → relevance, true/false checks, guardrails.",
    "General input like an LLM + constrained output like a classifier."
  ],
  m:"**C-S-P = Choose · Score · Probability.** \"**C**an **S**he **P**ick?\"",
  f:String.raw`  CHOICE       [search · email · calendar] → search
  SCORE        urgency 1–5 → 4
  PROBABILITY  answers the question? → 0.87`
},
{ s:1, q:"Why it's fast and cheap",
  lead:"**No token-by-token generation**, a **tiny output space** (a few options, not a ~100K-token vocabulary), and **parallel judgments**. 10 LLM tokens = 10 sequential steps. Jev = one decision.",
  p:[
    "LLM cost and latency grow with the output length.",
    "Constraining the problem shrinks the work massively.",
    "Many independent decisions can run at once.",
    "The headline numbers are vendor claims, so **benchmark on your own decisions**."
  ],
  m:"**Small menu, quick order.** Fewer choices = faster decisions.",
  f:String.raw`  LLM   t1 → t2 → ... → t10   (sequential)
  JEV   d1 ┐
        d2 ┼─ parallel, one output each
        d3 ┘`
},
{ s:2, q:"Where it shines",
  lead:"Use it for **bounded, high-volume, latency-sensitive decisions**: **browser automation** (a Google Flights booking in ~8 s, every step a pick), **predictive spreadsheets** (sentiment and urgency per review in milliseconds), **email classification**, **agent routing**, **RAG relevance**, and **evals and guardrails** (the AI slop detector).",
  p:[
    "Routing = a choice from known tools, models or workflows.",
    "Evals = split the rubric into categories → a probability each → aggregate (anthropic.com: 26% slop).",
    "Guardrails = fast enough to run online on every request.",
    "**Jev engineering** = decomposing a task into bounded decisions."
  ],
  m:"**If you could build it as a dropdown, Jev can probably decide it.**",
  f:String.raw`  support email
  spam?      → probability
  category?  → choice
  urgency?   → score
  reply      → LLM (not Jev)`
},
{ s:3, q:"Where it fails",
  lead:"By its own docs: **arithmetic, counting, comparing dates, multi-step reasoning**. And it **can't generate** at all. A coding agent's bounded checks (meets the requirement? risk level?) fit Jev, but **understanding the code, planning, writing and debugging** need an LLM.",
  p:[
    "**Bounded** = a known small output space → Jev.",
    "**Unbounded** = text, code, plans → LLM.",
    "Grey zone: it looks bounded but hides reasoning (dates, counts) → LLM.",
    "It's a **component**, not a replacement. But a very cheap one."
  ],
  m:"**Jev picks, it doesn't think long and it doesn't write.**",
  f:String.raw`  bounded    choose · score · verify   → Jev
  unbounded  write · plan · code      → LLM
  grey zone  dates · counts · maths   → LLM`
},
{ s:4, q:"The hybrid future: LLM brains, system-1 reflexes",
  lead:"**LLMs** handle generation, planning and deep reasoning. **System-1 models** handle the many small decisions around them: routing, relevance, eval scores, guardrails. Most calls in an agent are small decisions, so this hybrid **cuts cost and latency** where it doesn't hurt quality.",
  p:[
    "Use the **probabilities**: act above the threshold, escalate below it.",
    "**Calibrate**: 0.9 should mean right about 90% of the time.",
    "Adopt it safely: audit traces → pick high-volume bounded calls → eval → shadow mode → switch with an LLM fallback.",
    "Getting started: typesafe.ai API key + the agent skill file that finds candidate spots in your repo."
  ],
  m:"**LLM = the brain, Jev = the reflexes.** Reflexes for fast calls, the brain for real thinking.",
  f:String.raw`  [S1] route → retrieve → [S1] relevance
        → [LLM] answer → [S1] guardrail
        → low confidence? escalate
  S1 = many cheap calls · LLM = few deep calls`
}
];

/* ═════════════════════ DECK 9: MCP & AGENT PROTOCOLS ═════════════════════ */
