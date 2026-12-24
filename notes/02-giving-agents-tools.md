# Section 2 · Giving Agents Tools: Study Sheet

> Source: *Agentic AI on AWS, Section 2* (`agents-tools.html`). Every example below comes from that page.
>
> **One line:** without tools an agent **tells you how**; with tools it **does it for you**.

```text
 1 One function → a tool ........ @tool + type hints + docstring
 2 Many tools, one agent ........ the model picks the order and wires the data
 3 The prebuilt toolbox ......... strands-agents-tools: install once, import a tool
 4 AWS with use_aws ............. plain English → boto3 calls to S3, DynamoDB, Lambda
 5 Custom tools ................. your own API, database or business logic
 6 Class-based and async tools .. shared resources, and slow calls in parallel
```

---

## The whole topic in one flowchart

> Read top to bottom. This is **one request** to a tool-using agent, from the English sentence to the real-world action and back. Every box points to a section below.

```text
┌─ 1 A REQUEST ARRIVES ──────────────────────────────────────────────
│  "Pull last quarter's sales data and email a summary to the team"
└──────┬─────────────────────────────────────────────────────────────
       ▼
┌─ 2 THE AGENT OFFERS ITS TOOLS TO THE MODEL ────────────────────────
│  for each tool the model sees ONLY: name · description · input schema
│  (built from @tool + docstring + type hints; the function body stays private)
└──────┬─────────────────────────────────────────────────────────────
       ▼
◊ Does the model need a tool for the next step?
│   └─ no ─► writes the final answer ─► 5
▼ yes: it picks a tool and fills the arguments from loose English
       ("20% tip, split 4 ways" → tip_percentage=20, num_people=4)
       ▼
◊ Where does the tool come from?   (all four live in one tools=[…] list)
│   ├─ your own @tool function ...... custom logic, internal APIs, databases
│   ├─ strands-agents-tools ......... calculator, http_request, file_write, …
│   ├─ an MCP server ................ standard tools from others (Section 5)
│   └─ use_aws ...................... English → boto3 call to any AWS service
▼
◊ Safety gates before anything changes
│   ├─ changes files or AWS? ─► TOOL CONSENT asks you first
│   │                            (skipped only with BYPASS_TOOL_CONSENT=true)
│   └─ AWS call? ─────────────► IAM decides; the agent can never exceed your credentials
▼
┌─ 3 THE AGENT RUNS THE TOOL ────────────────────────────────────────
│  tools sharing an expensive resource? → class-based tools, one connection
│  several slow, independent calls?    → async tools, run concurrently
└──────┬─────────────────────────────────────────────────────────────
       ▼
┌─ 4 RESULT GOES BACK TO THE MODEL ──────────────────────────────────
│  one tool's output becomes the next tool's input
│  get_sales_data → analyze_sales → send_email (nobody scripted the order)
└──────┬─────────────────────────────────────────────────────────────
       └──► back to the decision "need a tool?"
┌─ 5 FINAL ANSWER WITH REAL FACTS ───────────────────────────────────
│  "You've got 23 open issues. The oldest is #47, open 127 days."
└────────────────────────────────────────────────────────────────────
```

**How to read it:**

| Box | What's happening | Why it matters | Section |
|---|---|---|---|
| 1 | Plain-English request | No routing code, no if/else | §2.1 |
| 2 | The model only sees each tool's spec | Docstrings and type hints decide whether a tool is used correctly | §2.1 |
| Parameter filling | The model turns loose words into typed arguments | You never write parsing logic | §2.2 |
| Tool sources | Custom, prebuilt, MCP, AWS, all in one list | Don't build what already exists | §2.3, §2.4 |
| Safety gates | Consent for changes, IAM for AWS | The agent is limited by your permissions | §2.3 |
| 3 | Run the tool efficiently | Class tools for shared resources, async for slow I/O | §2.5 |
| 4 | Results feed the next step | Multi-tool chains emerge at run time | §2.1 |

---

## 2.0 · From talking to doing

The Section 1 agent could understand and write, but it couldn't check the weather, read a file, query a database, or change anything.

```text
 TEAM ASSISTANT without tools
   can:    talk about requirements, explain CI/CD
   can't:  check the deployment pipeline · read error logs · update a ticket

 CUSTOMER-SERVICE AGENT without tools
   can:    understand complex questions perfectly
   can't:  look up an order · process a refund · book an appointment

 Every "can't" needs a reach OUTSIDE the model: an API, a database, a file.
 That reach is a TOOL. Without tools, the best model is a very expensive chatbot.
```
*Analogy:* a brilliant new hire on day one, before IT gives them any logins. They can discuss the product for hours, but they can't open Jira. **Tools are those logins.**

**Before you start:** a working Section 1 setup (`check_setup.py` shows ✅ for both models), basic Python, AWS permissions for notebook 2 (it creates and deletes an S3 bucket, a DynamoDB table, a Lambda function and its IAM role), and a little REST/JSON (helpful, not required).

| Notebook | Covers | Section |
|---|---|---|
| `01_building_tools.ipynb` | `@tool`, tip calculator, multi-tool sales assistant, inventory checker | 2.1, 2.2, 2.4 |
| `02_prebuilt_and_aws_tools.ipynb` | `calculator`, `http_request`, `file_write`; `use_aws` on S3, DynamoDB, Lambda | 2.3 |
| `03_advanced_tool_patterns.ipynb` | DB-connection problem + class tools; async tools in parallel | 2.5 |

```python
MODEL_ID = os.getenv("BEDROCK_MODEL_ID", "global.anthropic.claude-sonnet-4-6")
REGION = os.getenv("AWS_REGION", os.getenv("AWS_DEFAULT_REGION", "us-east-1"))
model = BedrockModel(model_id=MODEL_ID, region_name=REGION)   # every notebook's setup cell
```
- ⚠️ **Always pass the model:** `Agent(model=model, ...)`. Without it, Strands uses its own built-in default, which can change between versions or may not be enabled in your account.
- **Clean-up:** notebook 2 creates real AWS resources. **Always run its last cell.**
- **Deprecation notices:** `strands-agents-tools` 0.8.x warns for `calculator`, `http_request`, `tavily` and `current_time`. They **still work**; the course pins `<0.9`.

---

## 2.1 · Why agents need tools ★

**The GitHub example from the page:** *"How many open issues do I have, and which one has been there longest?"*
```text
 WITHOUT TOOLS
   question ─► LLM ─► "I can't access your GitHub account, but you can check
                       the Issues tab and sort by creation date."
                       (you already knew how; that's why you asked)

 WITH A GITHUB TOOL
   question ─► AGENT works out it needs GitHub's API
                 ▼
               calls list_issues(repo="myproject", state="open")
                 ▼
               data: 23 open issues; #47 "Memory leak in data processor", 127 days old
                 ▼
               LLM answers with real facts: "You've got 23 open issues. The oldest is
               #47 about a memory leak; open for 127 days. Probably worth tackling."
```

| LLM limit | Meaning | Tool that fixes it |
|---|---|---|
| Knowledge cutoff | Can't know data after training | Search, news, weather, live-data APIs |
| No real-world interaction | Can't read files, call APIs, execute tasks | File, HTTP, email, database, AWS tools |
| No persistent memory | Forgets after the session ends | Memory tools and stores (Section 3) |
| No built-in verification | Can't confirm its own output is right | Calculators, code execution, lookups against a source of truth |

### Brain, coordinator, hands
```text
 LLM = the BRAIN ............. reasoning and decisions
   ▲   │
   │   │ "run this tool with these arguments"
   │   ▼
 AGENT = the COORDINATOR ..... coordination and orchestration
   ▲   │
   │   │ runs the tool, brings the result back
   │   ▼
 TOOLS = the HANDS and SENSES . execution and action
 The LLM never touches a tool directly. It asks; the agent runs it.
```
*Analogy:* a film shoot. The director (LLM) decides each shot, the crew (tools) work the cameras and lights, and the assistant director (agent) runs the set.

### Five families of tools
| Family | Examples |
|---|---|
| **Information retrieval** (find) | Web search, database queries, file reading, API clients, RAG document retrieval |
| **Action execution** (do) | Email/messaging, file writing, database updates, create/update APIs, scheduling |
| **Computation** (compute) | Calculators, code execution, data analysis, statistics |
| **Integration** (connect) | AWS services, third-party connectors, enterprise systems, chat apps |
| **Specialised** (media) | Images, audio, video, model inference, language processing |

A support agent usually mixes several: **retrieve** (order lookup), **compute** (refund maths), **act** (issue the refund).

### From function to tool
A plain `check_server_status_plain(server_url)` works when **you** call it. Ask an agent "Is the staging server running?" and it says "I don't have the ability to check server status. You can use curl or ping." An agent **can't discover** a function sitting in a Python file.

The fix is **function calling (tool use)**: add three ingredients.
```python
@tool                                              # 1 decorator: offer it to agents
def check_server_status(server_url: str) -> str:   # 2 type hints: what data to send
    """Check if a server is responding by making an HTTP request.

    Args:
        server_url: The URL of the server to check
    Returns:
        A message indicating whether the server is up or down
    """                                            # 3 docstring: what it does, when to use it
    try:
        response = requests.get(server_url, timeout=5)
        return f"Server is up. Status code: {response.status_code}"
    except requests.exceptions.RequestException:
        return "Server is down or unreachable"

agent = Agent(model=model, tools=[check_server_status])
agent("Is the staging server running? Check https://httpbin.org/get")
```
- `timeout=5` gives up after 5 seconds. Status code **200** = success.
- `try/except` catches failures (server down, network error, timeout) and returns a friendly message instead of crashing.

**Flowchart: remove an ingredient, see what the model loses** (the page's demo)
```text
◊ Is @tool missing?
│   └─ yes ─► INVISIBLE: the agent is never told the function exists
│             "I don't have the ability to check server status. Use curl or ping."
▼ no
◊ Are the type hints missing?
│   └─ yes ─► GUESSING THE FORMAT: it knows to send server_url, not its type
│             (fine for one string; risky for numbers, dates or lists)
▼ no
◊ Is the docstring missing?
│   └─ yes ─► GUESSING THE PURPOSE: only the name to go on
│             ("check_server_status" is a decent hint; "run_check" would leave it lost)
▼ no
  READY: the model knows what the tool does, when to use it, and exactly what to send
```

### When one tool isn't enough: the sales assistant
*"Pull last quarter's sales data and email a summary to team@company.com"* = 3 tasks, so 3 small tools.
```python
@tool
def get_sales_data(quarter: str) -> dict:
    """Retrieve sales data for a specific quarter."""
    return {"revenue": 1250000, "deals": 47, "quarter": quarter}

@tool
def analyze_sales(revenue: int, deals: int, quarter: str) -> str:
    """Calculate key metrics from sales data."""
    avg_deal = revenue / deals
    return f"{quarter}: ${revenue:,} revenue, {deals} deals, ${avg_deal:,.0f} avg deal size"

@tool
def send_email(to: str, subject: str, body: str) -> str:
    """Send an email message."""
    ...
agent = Agent(model=model, tools=[get_sales_data, analyze_sales, send_email])
```
```text
 USER ─► AGENT ─► MODEL: "call get_sales_data(quarter=…)"
                    ▼
          {"revenue": 1250000, "deals": 47, ...}
                    ▼
          MODEL: "call analyze_sales(revenue=1250000, deals=47, quarter=…)"
                    ▼
          "…: $1,250,000 revenue, 47 deals, $26,596 avg deal size"
                    ▼
          MODEL: "call send_email(to='team@company.com', subject=…, body=…)"
                    ▼
          "Email sent to team@company.com" ─► AGENT tells the user
 One request, three tool calls, and NOBODY scripted the order.
 (the quarter is whatever the model infers "last quarter" means on the day you run it)
```
✅ **Build focused, single-purpose tools.** A mega-tool is harder to maintain, harder for the agent to reason about, and impossible to reuse. *Analogy:* a TV remote with 80 unlabelled buttons vs three clearly named ones.

**Two more chains (find → compute → act):**
```text
 CHAIN 1: GitHub search tool (find project X's repo)
             │ "repo URL"
             ▼
           file_read (its README)
             │ "README text"
             ▼
           file_write (the summary)

 CHAIN 2: order lookup tool (customer order #12345)
             │ "order total"
             ▼
           calculator (refund minus a 15% restocking fee)
             │ "refund amount"
             ▼
           payment tool (process the refund)
```

---

## 2.2 · Your first tool-enabled agent: the tip calculator

```python
@tool
def calculate_tip(bill_amount: float, tip_percentage: float, num_people: int = 1) -> dict:
    """Calculate tip and split the bill among people.

    Args:
        bill_amount: Total bill amount in dollars
        tip_percentage: Tip percentage (e.g., 15, 18, 20)
        num_people: Number of people splitting the bill (default: 1)
    """
    tip = bill_amount * (tip_percentage / 100)
    total = bill_amount + tip
    per_person = total / num_people
    return {"bill": bill_amount, "tip": round(tip, 2),
            "total": round(total, 2), "per_person": round(per_person, 2)}

agent = Agent(model=model, tools=[calculate_tip])
response = agent("The bill is $85. What's a 20% tip, and how much does each person pay if we're splitting it 4 ways?")
print(response.message["content"][0]["text"])     # the text of the final reply
```
| Part | Why |
|---|---|
| `num_people: int = 1` | Has a default, so it's optional |
| `Args:` section | Teaches the model that "20%" means `tip_percentage=20`, **not 0.2** |
| `return {…}` | A dict is fine; the model turns it into a sentence |
| Output | Strands streams the words live and prints `Tool #1: calculate_tip` when the tool runs |

```text
 "The bill is $85" ........... ─► bill_amount = 85
 "a 20% tip" ................. ─► tip_percentage = 20      (the MODEL does this mapping)
 "splitting it 4 ways" ....... ─► num_people = 4
                                     ▼
                     calculate_tip(85, 20, 4)              (YOUR Python runs this)
                                     ▼
          {"bill": 85, "tip": 17.0, "total": 102.0, "per_person": 25.5}
                                     ▼
                     "So each person should pay $25.50."
```
**What happened:** it understood the intent, extracted $85, 20% and 4 people, called `calculate_tip`, got the result, and wrote a natural reply.

**What you did NOT write:** code to parse "$85" · a rule that "20%" means 20 · a rule that "4 ways" means `num_people=4` · any routing or if/else.

| Try it (notebook) | Tool call | Result |
|---|---|---|
| "What's a 15% tip on $42?" | `calculate_tip(42, 15)` | tip 6.30, total 48.30 |
| "Bill is $120, we want to tip 18%, split between 3 people" | `calculate_tip(120, 18, 3)` | tip 21.60, total 141.60, each 47.20 |
| "Calculate tip for $67.50 at 20%" | `calculate_tip(67.5, 20)` | tip 13.50, total 81.00 |

**The model asks three questions of every tool:**
```text
 WHAT does it do? ............ answered by the NAME and the DOCSTRING
 WHAT does it need? .......... answered by the PARAMETERS and the Args section
 WHAT does it give back? ..... answered by the RETURN type and value
```
*Analogy:* splitting the bill at a dhaba. The friend saying "Rs 1,700, add 10%, five of us" is the model, the calculator app is your tool, and whoever reads the result aloud is the agent.

---

## 2.3 · The Strands tool ecosystem ★

You don't build every tool yourself. *Analogy:* a phone's app store. Install once, then import the tool you need.

```text
 1 PREBUILT COMMUNITY TOOLS ... strands-agents-tools: calculator, file_read, http_request, …
 2 CUSTOM PYTHON TOOLS ........ @tool on your own APIs, database, business logic
 3 MCP TOOLS .................. standard servers others built (AWS docs, GitHub…) Section 5
 4 AWS SERVICE INTEGRATIONS ... use_aws for S3, DynamoDB, Lambda, … + your own AWS tools
        │
        ▼
 ONE tools=[…] list ─► the agent sees a single catalog and treats them all the same
```

**The prebuilt calculator** (`pip install strands-agents-tools`, already in requirements):
| Question | Calculator returns |
|---|---|
| 42 to the power of 9 | **406,671,383,849,472** (an LLM guessing in its head often gets digits wrong) |
| x² + 5x + 6 = 0 | x = −2 or x = −3 |
| d/dx of sin(x)·cos(x) | cos²(x) − sin²(x) = **cos(2x)** |

It's built on **SymPy**, a symbolic maths library.

| Toolbox category | Tools |
|---|---|
| File operations | `file_read`, `file_write`, `editor` |
| Maths | `calculator` |
| Web and search | `http_request`, `tavily_search`, `tavily_extract`, `exa_search`, `bright_data` |
| Code execution | `python_repl`, `shell`, `code_interpreter` |
| AWS services | `use_aws`, `retrieve` (Bedrock Knowledge Bases), `nova_reels`, `agent_core_memory` |
| Memory and storage | `memory`, `mem0_memory`, `mongodb_memory`, `elasticsearch_memory` |
| Communication | `slack`, `speak` |
| Image and video | `generate_image`, `image_reader`, `search_video`, `chat_video` |
| Automation and utilities | `browser`, `use_computer`, `cron`, `current_time`, `sleep`, `diagram`, `rss` |
| Advanced | `swarm`, `workflow`, `use_llm`, `batch`, `mcp_client` |

**Replacements after 0.9:** `http_request`/`web_fetch` from `strands.vended_tools`, the official Tavily MCP server, and `ContextInjector` for the current time.

**Pick the right tools for the job** (the page's toolbox quiz):
| Task | Tools needed | Why |
|---|---|---|
| Bangalore 7-day forecast, average the max temps, save a summary | `http_request` + `calculator` + `file_write` | Fetch, compute, save |
| Read last month's sales CSV from S3 and add up revenue | `use_aws` + `calculator` | Read from S3, exact addition |
| Today's top AI headline → team Slack | `tavily_search` (or `http_request`) + `slack` | Find, then post |
| Run this Python snippet | `python_repl` | `shell` also runs code but is broader and riskier |
| A picture of a robot painting a sunset | `generate_image` | Bedrock image model |

Extra tools are harmless, but they give the model more to choose from.

### Many tools, one request
```python
os.environ["BYPASS_TOOL_CONSENT"] = "true"
agent = Agent(model=model, tools=[http_request, calculator, file_write],
              system_prompt="You help with data analysis tasks.")
agent("Fetch the 7-day forecast from https://api.open-meteo.com/v1/forecast?latitude=12.97&longitude=77.59&daily=temperature_2m_max,temperature_2m_min&timezone=Asia/Kolkata, extract the daily maximum temperatures for Bangalore, calculate the average, and save a short summary to weather_summary.txt")
```
```text
 http_request ─► forecast JSON from Open-Meteo
     ▼
 calculator ───► average of the daily maximum temperatures
     ▼
 file_write ───► weather_summary.txt
 the agent chose this order and passed each result to the next tool
```
**Tool consent:** tools that change your machine (like `file_write`) stop and ask first. `BYPASS_TOOL_CONSENT=true` skips that. *Analogy:* turning off the OTP step for payments: fine in a sandbox, **never** in a real app.

### AWS integration with `use_aws`
```text
 "List all S3 buckets in my account"
        ▼
 AGENT ─► MODEL fills a use_aws call:
            service = "s3" · operation = "list_buckets" · parameters = {} · region
        ▼
 use_aws makes the call with boto3, using YOUR AWS credentials
        ▼
◊ GATE 1: does the operation create, update or delete?
│   └─ yes ─► asks for confirmation (unless BYPASS_TOOL_CONSENT=true)
▼
◊ GATE 2: does IAM allow this call for your identity?
│   └─ no ─► AccessDenied: the agent can only do what your credentials allow
▼ yes
 S3 / DynamoDB / Lambda ─► result flows back to the model
```
```python
from strands_tools import use_aws
aws_agent = Agent(model=model, tools=[use_aws, calculator],
                  system_prompt=f"You are an AWS assistant that helps manage cloud resources. Use region {REGION}.")
aws_agent("List all S3 buckets in my account")
```
*Analogy:* a helper at a government office who knows every form. Your **ID card (IAM)** still decides which counters will serve you.

**Demo resources lifecycle (notebook 2):**
```text
 3.0 CREATE (plain boto3, random suffix so nothing you own is touched)
       S3 bucket agent-tools-demo-… + sales-2024.csv (6 rows)
       DynamoDB table customers-… with customer 12345 (Asha Rao, asha@example.com)
       Lambda order-processor-… + its IAM role (AWSLambdaBasicExecutionRole)
        ▼
 3.1–3.4 USE: the agent works with them in plain English (use_aws)
        ▼
 3.5 DELETE: objects + bucket, table, function, role (detach policy first)
```

| English request | AWS calls the agent makes | Result | Read-only user |
|---|---|---|---|
| "List all S3 buckets" | `s3.list_buckets()` | 3 buckets, incl. the demo bucket | Works ✅ |
| Read `sales-2024.csv`, total revenue, save a summary | `s3.get_object` → `calculator(…)` → `s3.put_object('sales-summary.txt')` | **710,000** (North 397,000 + South 313,000) | Totals it, but **can't write** (no `s3:PutObject`) ❌ |
| Look up customer 12345, update email to newemail@example.com | `dynamodb.get_item` → `update_item` → `get_item` (confirm) | Asha Rao now has newemail@example.com | Finds her, **can't update** (`dynamodb:UpdateItem`) ❌ |
| Invoke order-processor with order 67890 | `lambda.invoke(Payload='{"order_id": "67890"}')` | `"status": "PROCESSED"` | **Can't invoke** (`lambda:InvokeFunction`) ❌ |

You described **what** you wanted. The agent worked out the API calls; you wrote no boto3 code and didn't name a single operation. **One tool, many services, plain-English requests.** ⚠️ The resources must exist first (cell 3.0) and must be cleaned up (cell 3.5).

---

## 2.4 · Building custom tools

When nothing prebuilt fits, such as an internal API, a proprietary database, or logic nobody else has, build your own:
```python
@tool
def check_inventory(product_id: str) -> str:
    """Check if a product is in stock.

    Args:
        product_id: The product ID to check (e.g., "PROD-123")
    """
    inventory = {"PROD-123": 15, "PROD-456": 0, "PROD-789": 8}   # stands in for a real DB / API
    quantity = inventory.get(product_id, 0)
    if quantity > 0:
        return f"Product {product_id} is in stock. We have {quantity} units available."
    return f"Product {product_id} is currently out of stock."

agent = Agent(model=model, tools=[check_inventory])
agent("Is PROD-123 in stock?")          # all four phrasings work:
agent("Do we have PROD-456 available?") # the agent understands intent,
agent("Check inventory for PROD-789")   # not keywords
agent("Can I order PROD-123 right now?")
```
| Line | Job |
|---|---|
| `@tool` | Without it, the agent never sees this function |
| Docstring | "Check if a product is in stock" matches "Is PROD-123 in stock?" |
| `(e.g., "PROD-123")` | Tells the model which piece to extract and what it looks like |
| `inventory = {…}` | Swap in a real query later; nothing else changes |

```text
 TRADITIONAL CHATBOT: you build and maintain all of this
   intent classifier (trained on examples) ─► regex to pull out PROD-\d+ ─►
   mapping table ("in stock" / "available" / "can I order" → CHECK_INVENTORY) ─► handler

 AGENT: you build only this
   check_inventory(product_id) + a clear docstring
   the MODEL does intent recognition and parameter extraction
```

| Question (page's demo) | Regex bot (matches only "in stock" / "available") | Agent |
|---|---|---|
| Is PROD-123 in stock? | ✅ matched | ✅ 15 units |
| Do we have PROD-456 available? | ✅ matched | ✅ out of stock |
| Check inventory for PROD-789 | ❌ no match | ✅ 8 units |
| Can I order PROD-123 right now? | ❌ no match | ✅ 15 units |
| Are there any PROD-789 left? | ❌ no match | ✅ 8 units |
| I want to buy PROD-456 today, possible? | ❌ no match | ✅ out of stock |
| (no product ID given) | ❌ | Asks "Which product ID do you mean?" because `product_id` is required |

**Your turn (page's ideas):** `get_weather(city)` · `is_valid_email(email) -> bool` · `age_from_birthdate(birthdate) -> int` · `calculate_bmi(height_cm, weight_kg) -> dict` · `shipping_cost(weight_kg, distance_km) -> float`.

---

## 2.5 · When simple tools aren't enough ★

Plain `@tool` functions cover most cases. Three situations need more: **tools sharing an expensive resource**, **slow APIs**, and **inputs that need strict validation**.

### The database connection problem → class-based tools
The DBA asks: *"Why is your agent opening 50 database connections per minute?"* Every tool opens its own connection. One request makes 3–4 tool calls, and dozens of users run at once.

```text
 FUNCTION TOOLS: a connection per call
   one request ─► check PROD-123 ─► open DB connection #1
               ─► check PROD-789 ─► open DB connection #2
               ─► update PROD-456 ► open DB connection #3
               ─► confirm PROD-456 ► open DB connection #4      ≈ 4 per request

 CLASS TOOLS: one shared connection
   InventoryTools() ─► __init__ opens ONE connection (+ a lock)
        ├── check_stock ──┐
        └── update_stock ─┴─► share self.db, taking turns via self.lock   = 1 per request
```
**Why connections are expensive:** each needs a handshake, **typically 50–100 ms** over a network. Each one uses server memory. And databases **cap** them: by default **MySQL 151, PostgreSQL 100**, after which you get "too many connections".

```python
class InventoryTools:
    def __init__(self):
        self.db = connect_to_database()      # runs once: the single shared connection
        self.lock = threading.Lock()         # tools may run on parallel threads

    @tool
    def check_stock(self, product_id: str) -> str:
        """Check product stock level.

        Args:
            product_id: The product ID to check
        """
        with self.lock:
            row = self.db.execute("SELECT name, quantity FROM inventory WHERE id = ?",
                                  (product_id,)).fetchone()
        return f"{row[0]} ({product_id}): {row[1]} units in stock" if row else f"Product {product_id} not found"
    # update_stock: same pattern, UPDATE … then self.db.commit()

inventory = InventoryTools()
agent = Agent(model=model, tools=[inventory.check_stock, inventory.update_stock])
```
| Detail | Meaning |
|---|---|
| `__init__` | Runs once, so there's one connection |
| `self.lock` | Strands may run tool calls on different threads at once, so they take turns |
| `@tool` on methods | Works like functions; **`self` is hidden from the model** |
| `WHERE id = ?`, `(product_id,)` | **Parameterised query.** Never build SQL with f-strings: values come from the model, so treat them like user input (**SQL injection**) |
| Result | The same request prints **1 connection** instead of ~4 |

Connection calculator (page's defaults): **30 requests/min × 4 tool calls = 120 connections/min** (≈ 6 s/min spent just opening them at 50 ms each) vs **1** shared. The limits count connections **open at the same moment**, so bursts hit them early. *Analogy:* calling the bank's customer care with four questions. Hang up and redial after each one, or stay on the same call. The pattern also fits API client pools, file handles, Redis/Memcached connections and refreshable login tokens.

### Slow warehouse checks → async tools
*"Can we ship 100 units of PROD-123?"* means checking 3 warehouse APIs, about **2 s each**.
```text
 SEQUENTIAL                         ASYNC (concurrent)
 0s ──── east ──── 2s               0s ──── east ────── 2s
 2s ──── west ──── 4s               0s ──── west ────── 2s
 4s ──── central ─ 6s               0s ──── central ─── 2s
 total ≈ 6 s (the SUM)              total ≈ 2 s (the SLOWEST call)
 works only because the three checks are INDEPENDENT
```
```python
@tool
async def check_warehouse_inventory(product_id: str, warehouse: str) -> dict:
    """Check inventory at a specific warehouse.

    Args:
        product_id: Product ID to check
        warehouse: Warehouse identifier (e.g., "east", "west", "central")
    """
    await asyncio.sleep(2)            # stands in for a slow API call
    ...
response = await agent.invoke_async("Can we ship 100 units of PROD-123? Check all warehouses: east, west, and central.")
```
| Detail | Meaning |
|---|---|
| `async def` | Marks the tool as pausable |
| `await asyncio.sleep(2)` | While one call waits, the others run (the **event loop** switches between them) |
| `agent.invoke_async(…)` | When the model asks for all three checks in one turn, Strands runs them concurrently |
| `await main()` | Works in Jupyter; in a `.py` script use `asyncio.run(main())` |
| Result | 45 + 30 + 60 = **135 units**, so yes, 100 can ship. Tool waiting is ~2 s instead of 6 (total time also includes the model's thinking) |
| Real tool | Use an async HTTP client: `async with httpx.AsyncClient() as client: await client.get(…)` |

*Analogy:* a waiter with three tables. Hand all three orders to the kitchen and serve each as it's ready, instead of standing at the kitchen.
⚠️ **Not every tool needs async:** an instant tool (under ~100 ms) or a pure calculation gains nothing.

**Flowchart: choosing your approach**
```text
 START with a plain @tool function (simple, covers most cases)
        ▼   build, test, deploy, and WATCH what actually happens
◊ Do several tools share an expensive resource? (DB connection, API pool, token)
│   └─ yes ─► group them in a CLASS: open it once in __init__, share via self
▼
◊ Does a tool wait on slow I/O and get called several times at once?
│   └─ yes ─► make it ASYNC so the calls run concurrently
▼
◊ Do the inputs need strict validation? (a specific format, only allowed values)
│   └─ yes ─► write an explicit TOOL_SPEC instead of deriving it from type hints
│             (advanced; use_aws itself is defined with a TOOL_SPEC)
▼
 Answers aren't exclusive: a class can hold async tool methods if you have both problems.
 Let real problems guide you, not theoretical ones.
```

---

## 2.6 · Quick start with Strands Agent Builder

**Agent Builder** is a **CLI**: describe what you want in English, and it builds and tests it. No imports, no setup. It's for prototyping and learning. *Analogy:* training wheels.
```sh
pipx install strands-agents-builder     # or: pip install strands-agents-builder
export STRANDS_MODEL_ID=global.anthropic.claude-sonnet-4-6   # its default is an older Claude Sonnet
strands                                                      # interactive mode
strands "Build a tool that converts Celsius to Fahrenheit"   # command mode
```
For "Build a tool that converts Celsius to Fahrenheit" it: **(1)** creates the tool, **(2)** tests it ("What's 100°C in Fahrenheit?"), **(3)** shows the result (100°C is 212°F), **(4)** lets you keep trying.

| Kind of agent | Built-in tools |
|---|---|
| Data processing | Calculator, Python REPL, file editor |
| Web-connected | HTTP requests, Slack |
| AWS-integrated | `use_aws` |
| Multi-agent | `swarm`, `workflow` |
| Creative | Image and video generation on Amazon Bedrock |

```text
 Under the hood (no magic: a Strands agent with a big toolbox and a good system prompt)
 registers built-in tools ─► sets up a Bedrock model tuned for tool use ─► your request
   ─► model decides which tools ─► Strands executes them ─► model writes the answer
```
**Keeping what you build:** it does **not** save code to files on its own. Either start it with `--kb <knowledge-base-id>` (or set `STRANDS_KNOWLEDGE_BASE_ID`) to store tools in a Bedrock Knowledge Base, or copy the code into your own files. For production, write agents yourself.

---

## 2.7 · Tools in LangChain

| | Strands Agents | LangChain |
|---|---|---|
| Making a tool | `@tool` + type hints + docstring | Same idea (`from langchain.tools import tool`) |
| Approach | **Model-driven**: minimal code, the LLM plans the workflow | Explicit control over execution; more setup, more customisation |
| AWS fit | Native: Bedrock, `use_aws`, Lambda, S3 | Via `langchain-aws` integrations |
| Ecosystem | Growing, AWS-backed | Larger, older community |

The course uses Strands because it's simpler and fits AWS naturally. **Tool ideas transfer directly** to LangChain.

---

## When something goes wrong

| What you see | Fix |
|---|---|
| "…is deprecated" from `calculator`, `http_request`, `current_time` | Expected with 0.8.x. The tools still work |
| The notebook pauses asking to confirm a write or AWS change | Tool consent. Answer it, or set `BYPASS_TOOL_CONSENT=true` (sandbox only) |
| `AccessDenied` from S3, DynamoDB, Lambda or IAM | Missing permission. Use an admin sandbox user or `setup/iam-policy-course.json` |
| Lambda creation fails: "role … cannot be assumed" | The IAM role hadn't propagated. Wait and re-run (the cell already sleeps 10 s) |
| The agent says it can't do something you gave it a tool for | Check the tool is in `tools=[…]` and the docstring says what it does and when |
| `ModuleNotFoundError` | Run the `%pip install` cell, then restart the kernel |

⚠️ **Did you clean up?** Notebook 2's cell **3.5** deletes the S3 bucket, DynamoDB table, Lambda function and IAM role. Notebook 3's `inventory_demo.db` is a local file and costs nothing.

---

## Flashcards (cover the Answer columns)

| Question | Answer | Question | Answer |
|---|---|---|---|
| Without tools an agent…? | Tells you how; it can't do it | Tool? | A function/service the agent calls to fetch, compute or change |
| Function calling? | The model says "run this function with these args" | 3 ingredients of a tool? | `@tool` · type hints · docstring |
| `@tool` does? | Registers the function so agents are offered it | Type hints become? | The input schema |
| Docstring becomes? | The description: what it does, when to use it | Does the model see the function body? | No: only name, description, schema, result |
| Missing `@tool`? | The tool is invisible to the agent | Missing docstring? | The model guesses the purpose from the name |
| Brain / coordinator / hands? | LLM / agent / tools | Who runs the tool? | The agent; the LLM only asks |
| 4 LLM limits? | Cutoff · no interaction · no memory · no verification | 5 tool families? | Retrieve · act · compute · integrate · specialised |
| GitHub tool result? | 23 open issues; #47 is 127 days old | Sales chain order decided by? | The model, at run time |
| Why focused tools? | Easier to reason about, maintain, reuse | Tip: $85, 20%, 4 people? | Tip $17, total $102, $25.50 each |
| Why the `Args:` section? | "20%" → `tip_percentage=20`, not 0.2 | Final reply text? | `response.message["content"][0]["text"]` |
| 3 questions a model asks of a tool? | What it does · what it needs · what it returns | 4 tool sources? | Prebuilt · custom · MCP · AWS integrations |
| Prebuilt package? | `strands-agents-tools` | Calculator is built on? | SymPy |
| 42^9? | 406,671,383,849,472 | Tool consent? | Asks before tools change things |
| Skip consent with? | `BYPASS_TOOL_CONSENT=true` (sandbox only) | `use_aws` does? | English → boto3 call to any AWS service |
| `use_aws` 2 gates? | Confirmation for changes · IAM | Read-only user asks for an update? | AccessDenied |
| Demo sales total? | 710,000 (N 397,000 + S 313,000) | Demo Lambda result? | Order 67890 PROCESSED |
| Notebook 2 clean-up cell? | 3.5 | Regex bot's weakness? | Only matches phrasings you anticipated |
| Agent replaces? | Intent classifier + regex + mapping table | Class tools solve? | Sharing an expensive resource (one DB connection) |
| Default DB connection caps? | MySQL 151 · PostgreSQL 100 | Connection handshake cost? | 50–100 ms typical |
| Why `self.lock`? | Tools may run on parallel threads | Is `self` visible to the model? | No |
| Never build SQL with? | f-strings, because of SQL injection | Async solves? | Slow, independent I/O calls |
| Async total time? | ≈ the slowest call, not the sum | 3 warehouses × 2 s, async? | ≈ 2 s (sequential 6 s) |
| Async in a `.py` script? | `asyncio.run(main())` | When not async? | Instant tools (<100 ms) or pure maths |
| Strict input validation? | Explicit `TOOL_SPEC` | Agent Builder model var? | `STRANDS_MODEL_ID` |
| Keep Agent Builder tools? | `--kb <id>` or copy the code | Strands vs LangChain? | Model-driven vs explicit control |

---

## Self-test (the page's 10)

1. Agent with no tools, asked for your GitHub open-issue count? → **Instructions for checking it yourself**
2. Three things that make a function a Strands tool? → **`@tool`, type hints and a docstring**
3. What does the model see of your tool? → **The name, the description and the input schema**
4. Who chose `get_sales_data` → `analyze_sales` → `send_email`? → **The model, at run time, from the request and tool descriptions**
5. Why several focused tools over one mega-tool? → **Easier to reason about, maintain and reuse**
6. `use_aws` about to call `dynamodb.update_item`, by default? → **It asks you to confirm, unless `BYPASS_TOOL_CONSENT=true`**
7. Read-only user asks for a DynamoDB update? → **AWS returns AccessDenied: the agent can only do what IAM allows**
8. A new DB connection on every tool call. Fix? → **Group the tools in a class that opens one connection and shares it**
9. Three independent 2-second APIs as async tools in one turn? → **About 2 seconds**
10. Should a tool that adds two numbers locally be async? → **No: no slow I/O, so async only adds complexity**
