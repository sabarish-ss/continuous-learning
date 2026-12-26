/* ═════════════════════ DECK 16: DON'T SWITCH TO A CHEAPER MODEL ═════════════════════ */
const S16 = [
  "1 · The Atlas Case & Cost Snowball",
  "2 · Measure + Quality Gate (Evals)",
  "3 · 6 Cost Levers ($216k → $19k)",
  "4 · Latency & TTFT (9s → 2.4s)",
  "5 · Interview Playbook"
];

const G16 = [
{ s:0, q:"The Atlas Example: Why naive model swapping fails",
  lead:"**Atlas** (an e-commerce support agent) costs **$216,000/month** and takes **9 seconds** to show its first word. Swapping to a **10x cheaper model** dropped the bill to `$21k` — **but broke quality (91 → 78)** and stayed slow (**6s TTFT**).",
  p:[
    "**Traffic:** 40,000 conversations/day · 2 user turns · **6 model calls per chat**.",
    "**The Snowball:** LLMs are stateless. Every call re-sends instructions (4k) + docs (3k) + chat history = **~8k input × 6 calls = 48k tokens**.",
    "**Formula:** `Cost = Calls × (Input × Input$ + Output × Output$)`.",
    "**Hidden killer:** Reasoning tokens are billed as **output** (the expensive kind), even when hidden."
  ],
  m:"Never swap to a cheaper model first. Measure + build a gate, then cut waste.",
  f:String.raw`  ATLAS BASELINE (40k chats/day × 30 days)
  ────────────────────────────────────────
  $0.18 / chat   ──►  $216,000 / mo
  9.0s TTFT      ──►  91 / 100 quality

  NAIVE 10x CHEAPER MODEL
  ───────────────────────
  $21,000 / mo   ──►  6.0s TTFT (still slow!)
  78 / 100 qual  ──►  13 in 100 users get WRONG answers ✗`
},
{ s:1, q:"Rule 1 & Rule 2: Log everything + Build the Eval Gate",
  lead:"**You can't cut what you can't see.** Log every model call first. Then build a **quality gate** on ~1,000 real past conversations *before* touching a single prompt or model.",
  p:[
    "**What logging showed:** Half of input tokens were the *exact same* instructions + tool schemas re-sent 6 times. Most retrieved docs were never used.",
    "**Quality Gate:** Check what you can with code; use a judge model (calibrated against humans) for the rest.",
    "**Baseline score:** **91 / 100**. Rule: *no change ships if it drops quality by more than 1 point.*",
    "**Slice by segment:** Never trust just the average — add extra examples for smaller groups (like Spanish speakers)."
  ],
  m:"No eval gate = flying blind. Always slice evals by segment.",
  f:String.raw`  1,000 past chats ──► Code checks + calibrated judge ──► 91/100 baseline
                                                               │
  Any change ──► Re-run evals (sliced by language!) ──► < 90? BLOCKED ✗`
},
{ s:2, q:"The 6 Cost Levers (Compound Savings: ~90% cheaper)",
  lead:"Each lever cuts **30–50%** of what the previous lever left — so the savings **multiply** from **$0.18 → $0.015 per chat** (**$216k → $19k/month**).",
  p:[
    "**1. Prompt Caching ($0.18 → $0.115):** Cache static prefix (instructions + tools) at ~10% price. Trap: put date/username at the *end*, never the top.",
    "**2. Send Less ($0.115 → <$0.08):** Rerank top 4 docs (not 10). Summarize *chatter*, keep *facts* (order ID, amounts) in structured fields.",
    "**3. Fewer Calls + Shorter Output ($0.08 → $0.035):** Run independent tools in parallel (3 calls → 2). Tell model to be direct (`max_tokens` is a safety ceiling, not a length target).",
    "**4. Semantic/Exact Cache + Batch:** Skip for personal/order-specific chats (Maya must never see Leo's balance!). Use Batch API (~50% off) for async jobs like nightly evals.",
    "**5. Smart Routing LAST ($0.035 → $0.015):** Route 60% easy traffic to small model. Keep non-English on the large model after Spanish dropped **90 → 71** at 3% traffic share!"
  ],
  m:"Cache → Trim → Parallelize → Batch/Exact-Cache → Route LAST (sliced by segment).",
  f:String.raw`  $216k/mo ──► Prompt Cache ──► Rerank + Facts ──► Parallel Tools ──► Route 60%
  ($0.18)       ($0.115)          (<$0.08)          ($0.035)          ($0.015)
                                                                      ≈ $19k/mo`
},
{ s:3, q:"Latency & TTFT: 9.0s → 2.4s (Same Model!)",
  lead:"**Cheaper isn't faster.** Atlas wasted **6.6 of 9.0 seconds** on *how* it called the model — serial work, extra calls, fat prompts, and hiding streamed text inside JSON.",
  p:[
    "**Prefill vs Decode:** *Prefill* = reading your prompt (drives **TTFT**). *Decode* = writing tokens one by one (drives total time).",
    "**Parallel pre-work:** Customer lookup + safety check + doc search run together (**1.0s → 0.4s**).",
    "**Stream plain text:** Don't wrap the reply in JSON that blocks display until complete (**saves >2.5s** of perceived wait).",
    "**Lower reasoning effort:** Cuts thinking tokens (faster *and* cheaper).",
    "**Watch P95, not just median:** Median 2.4s can hide a **10s P95 tail**. Add timeouts + capped backup-provider fallback."
  ],
  m:"Trace 1 request → Parallelize → Stream text → Trim/Cache → Watch P95.",
  f:String.raw`  9.0s TTFT ──► Parallel pre-work & tools ──► Stream text (not JSON) ──► 2.4s TTFT
                (saves >3s)                    (shows word 1 at 0.6s)      (P95 tail: fallback)`
}
];

const D16 = [
{ s:4, q:"How would you cut our LLM costs by 70%+ without hurting quality?",
  lead:"**No single trick gets 70% — the combination does.** Measure first, lock quality with a segmented eval gate, then pull levers in order.",
  p:[
    "1. **Log & measure** cost per feature and per call.",
    "2. **Build eval gate** (~1,000 real cases) and **slice by segment** (e.g., language).",
    "3. **Prompt cache** static prefix + tool list (never change tools per step).",
    "4. **Trim context** (rerank top 4, keep structured facts out of summaries).",
    "5. **Parallelize tools** & shorten outputs.",
    "6. **Route easy traffic** to a cheaper model **last**."
  ],
  f:String.raw`  Measure ──► Eval Gate ──► Cache ──► Trim ──► Parallel ──► Route LAST`
},
{ s:4, q:"Our chat feels slow. How do you cut Time to First Token (TTFT)?",
  lead:"**Trace one request step by step.** Most latency comes from *how* you call the model, not the model itself.",
  p:[
    "1. **Parallelize** independent lookups, safety checks, and tool calls.",
    "2. **Cut unnecessary calls** (every removed step deletes a whole snowball).",
    "3. **Stream plain text** (send structured JSON separately so UI doesn't block).",
    "4. **Shorten & cache prompt** (cuts prefill time) and lower reasoning effort.",
    "5. **Watch P95** and add a capped timeout + backup-provider fallback."
  ],
  f:String.raw`  Trace ──► Parallelize ──► Stream Text ──► Trim/Cache ──► P95 Fallback`
},
{ s:4, q:"Follow-ups: Distillation, Semantic Cache & What NOT to do first",
  lead:"Know the crisp 1-line answers to the 3 classic follow-ups:",
  p:[
    "**Why not fine-tune a small model?** Do **distillation** *after* the cheap fixes stabilize easy traffic, not before.",
    "**Risk of semantic cache?** Loose threshold returns wrong answers for similar questions, or leaks personal data (Maya sees Leo's balance). Always scope per user & sample-check.",
    "**What would you NOT do first?** Swap the model without an eval gate."
  ],
  f:String.raw`  Cheap fixes ──► Route traffic ──► THEN distill small model`
}
];
