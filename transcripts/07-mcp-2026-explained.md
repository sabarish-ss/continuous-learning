# How MCP Works in 2026 Explained For Beginners

- **Source:** YouTube (`https://www.youtube.com/watch?v=ro3CiyWcCT0`)
- **Duration:** 19:45
- **Deck:** `#mcp` (`MCP 2026`)

## Timestamps
- `00:00` Why MCP Is Growing in 2026
- `00:44` What Is Model Context Protocol?
- `01:50` Why AI Agents Need MCP Alongside APIs
- `04:57` MCP Architecture: Hosts, Clients and Servers
- `07:24` The Original MCP Lifecycle Explained
- `08:49` MCP vs APIs vs Skills vs Plugins
- `11:55` MCP in 2026: Stateless Requests
- `13:48` Multi-Round Trip Requests: Asking for More Input
- `15:09` MCP Tasks: Handling Long-Running Work
- `16:11` MCP Security and Enterprise Authorization
- `17:35` MCP Extensions, Apps and Caching
- `18:48` What These Changes Mean for Production AI

## Transcript

### Chapter 1: Why MCP Is Growing in 2026
0:00 MCP is blowing up yet again in 2026. MCP calls from ChatGPT users have apparently multiplied 98 times just from January to August this year.
0:10 And companies are reporting more than 500% growth in usage of their MCP servers just in the past few months. And I think a big reason for this interest is all of the recent updates. And right now MCP looks very different even just compared to the past few months.
0:32 We'll go all the way from the foundations to the current state of MCP in 2026. Here's everything we're going to cover in today's video.

### Chapter 2: What Is Model Context Protocol?
0:49 MCP (Model Context Protocol) is pretty much an open standard that gives AI applications a consistent way to connect with external tools and data.
1:01 It's open source in nature, first introduced by Anthropic in late 2024. What started the momentum was the agentic AI wave in early 2025.
1:20 You actually want an agent to go and do some work for you, and everyone's actual work lives in external applications like emails, calendar, CRM, databases, GitHub.
1:46 It accelerated even further in mid 2025 when major companies like OpenAI and Google started supporting it as well.

### Chapter 3: Why AI Agents Need MCP Alongside APIs
1:54 App integrations and APIs have been there for years. Why do we need to introduce this whole MCP layer?
2:11 APIs were primarily designed for developers writing software. Let's say I'm using the Gmail API to send automatic emails to subscribers for upcoming events. I read the docs, understand operations and inputs, and write deterministic software.
2:37 In the post-AI world, if I want my agent to do that from natural language, the agent needs context of what the Gmail API can do, what operations are available, and what arguments to pass.
3:09 Developers started building that middle layer themselves, exposing tools like `send_email` and `read_email` with exact argument schemas.
3:57 One problem: there wasn't a standard way to build this middle layer. Different apps described, discovered, and invoked tools differently and returned results differently.
4:21 MCP standardizes this layer so AI applications have a common way to discover external capabilities, understand how to use them, and receive the results.
4:36 It also helps standardize security and authorization (OAuth, API keys, permissions) so every integration doesn't reinvent the authorization flow independently.

### Chapter 4: MCP Architecture: Hosts, Clients and Servers
5:00 MCP uses a client-server architecture with three terms:
1. **Host:** the larger AI application users interact with (Claude Code, Codex, Cursor, ChatGPT app). Manages the model, context, permissions, etc.
2. **MCP Client:** sits inside the host and handles all MCP connections, understands exposed operations, sends requests, and receives responses.
3. **MCP Server:** exposes capabilities of an external application using MCP conventions and translates standardized MCP requests into actual API calls.
6:17 Example: You open Codex and say "send an email to everyone who registered for tomorrow's event." Codex is the host. Its MCP client connects to the Gmail MCP server, which exposes available tools and argument schemas. The model picks the tool and generates the request. The MCP client sends it to the Gmail MCP server, which translates it into the Gmail API call. The response returns in two hops: server -> client -> host.

### Chapter 5: The Original MCP Lifecycle Explained
7:29 The original MCP lifecycle had four ideas:
1. **Initialization:** client and server introduce themselves, agree on MCP version, and exchange capabilities.
2. **Discovery:** client asks the server what it exposes (e.g., search, read, send email tools and argument schemas).
3. **Request and Response:** model picks capability, client sends structured request, server completes work and returns structured result.
4. **Session:** server could create a session ID during initialization so follow-up requests could be associated with the same ongoing interaction.

### Chapter 6: MCP vs APIs vs Skills vs Plugins
8:53 Think of these as layers in the same system:
- **API:** bottom layer — how software interacts with the external application. MCP does not replace APIs.
- **MCP:** standardized connection layer on top of APIs so AI systems can discover and use capabilities.
- **Skill:** workflow layer above MCP — reusable knowledge about how a task should be done (instructions, procedures, examples, scripts, e.g., an event-reminder skill with brand voice and required fields).
- **Plugin:** packaging unit / bundle (not a competing standard) shipping skills and/or MCP servers together as one installable package (e.g., OpenAI's April 2026 plugin marketplace with 90+ plugins).

### Chapter 7: MCP in 2026: Stateless Requests
11:55 The first major change in 2026: MCP became **stateless**.
12:35 Popular MCP servers (like Gmail) handle hundreds of thousands of requests across multiple server instances. If request 1 hits server 1 and request 2 hits server 7, server 7 doesn't have the session state. Either you need sticky routing or shared session state — both add infra complexity.
13:24 In July 2026, MCP removed the requirement for initialization and session IDs. Every MCP request is now self-contained at the protocol level. The client includes needed context on every request, making MCP much easier to scale.

### Chapter 8: Multi-Round Trip Requests: Asking for More Input
13:51 Problem: If there's no session ID, what if the server starts processing and needs more input mid-request (e.g., confirming before sending hundreds of event emails)?
14:15 Solution: **Multi-Round Trip Requests (MRTR)**. This is not a callback. The first request finishes and closes, returning a special response flagged as `input_required` along with a small piece of request state (the server's note to itself). Even if the next round hits server 10 or 15, the new server has full context.

### Chapter 9: MCP Tasks: Handling Long-Running Work
15:14 Earlier agent interactions were short tool calls (search, read, send). In 2026, agents analyze large codebases, process thousands of customer conversations, or run deep research taking minutes or hours.
15:50 You don't want MCP requests held open for hours. With **MCP Tasks**, a server can treat an incoming request as a task and immediately hand back a task handle that the client polls at regular intervals.

### Chapter 10: MCP Security and Enterprise Authorization
16:17 As agents connect to email, code, CRM, and databases, identity, credentials, and permissions matter much more.
16:33 The July 2026 spec tightened authorization:
- Clients have a stronger way to verify which authorization server issued a credential; credentials are tied to their issuer.
- Moved away from dynamic client registration toward **client metadata documents** for predictable client identification.
- **Enterprise-managed authorization** became much more stable: companies with thousands of employees can define approved MCP servers and centrally monitor/vet them instead of every user approving servers individually.

### Chapter 11: MCP Extensions, Apps and Caching
17:39 Production-readiness updates:
1. **Extensions:** formal modular extension system. Optional capabilities like MCP Tasks, MCP Apps, and enterprise-managed authorization live as extensions rather than bloating the core protocol.
2. **MCP Apps:** servers can return richer interactive UIs instead of just text/data (e.g., an analytics dashboard, workflow form, or interactive CRM customer view) rendered by supporting hosts.
3. **Caching:** tool lists and other list responses can include caching metadata so clients don't repeatedly fetch the same catalog.

### Chapter 12: What These Changes Mean for Production AI
18:49 Big picture shift:
- **2025:** standard way to connect to external tools and applications (early functionality).
- **2026:** what happens when connections run at scale in production — longer-running work, sensitive data, reliability, and enterprise operations.
