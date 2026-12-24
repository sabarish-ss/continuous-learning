Chapter 1: Intro
0:000 secondsIf you're applying for AI engineering roles today, then listing a bunch of keywords like rag, agents, and MCP on your resume, and building out starter
0:088 secondsprojects, unfortunately, isn't enough to get you hired. To stand out in today's job market, your projects have to show
0:1515 secondsthe decisions you made, the architecture trade-offs, and whether what you've built is similar to what companies are shipping today. I've interviewed over
0:2323 seconds300 AI engineers during my [music] time as a tech lead at AWS and for my own startup as well. And these are the projects I wish I had seen on rums.
0:3232 seconds[music] Now this isn't yet another random list. I'll be sharing six industry relevant projects in increasing order of difficulty. Give you real
0:3939 secondspublic data [music] sets that you can start building with. Explain what to highlight on your resume. [music] And I'll also cover what interviewers might
0:4747 secondsask so that you can set yourself up to actually break into AI engineering confidently. So let's start with the first one which is a document intelligence pipeline. According
Chapter 2: Project 1
0:5555 seconds[laughter] to Gartner, somewhere between 70 to 90% of all company data is unstructured. Meaning it's sitting in contracts, claims, invoices, and every
1:041 minute, 4 secondsother kind of unstructured document. And all of it has to be processed in order for them to make use of it. So what you'll build in this project is to take
1:131 minute, 13 secondsmessy documents on one end and give out clean structured records on the other in formats like for instance JSON. Now you
1:211 minute, 21 secondscan do this with any set of documents that you have but I highly recommend using this data set called [music] quad cu a d you can just get started with it
1:291 minute, 29 secondsbecause it's a collection of commercial contracts that comes with labels so that you can measure how well you're doing.
1:341 minute, 34 secondsNow here are the highle steps you want to follow while building this. The first thing is extraction which is getting the right fields out. You want to experiment
1:421 minute, 42 secondswith a few parsers and see which ones hold up. There are OCR style models which is object character recognition.
1:491 minute, 49 secondsAnd there are the newer multimodel models that can take a [music] document directly and provide structural records.
1:541 minute, 54 secondsNow they behave differently and they also cost different. So you want to make a call about performance against cost and you should be able to explain why
2:022 minutes, 2 secondsyou made that call. And if you're experimenting with the multimodal model route, you'll also learn how to prompt them well because a lot of these documents don't write anything formally.
2:122 minutes, 12 secondsFor instance, the same field shows up phrased in five different ways across five different documents, and your prompt has to survive all of that variation. And a lot of documents also
2:212 minutes, 21 secondscarry their own vocabulary. So, you'll need good context engineering skills to make sure that all of those terms are understood during the parsing phase or
2:292 minutes, 29 secondsthe extraction phase. And finally, you'll have to implement schema validation, which is checking if the right fields came back in the right shape and making sure that the model
2:372 minutes, 37 secondsdidn't hallucinate anything. Now every decision that I just described which is which passer which model how much context to send where validation goes
2:452 minutes, 45 secondsyou have to make that through the process of evaluation and remember that this whole thing of evals is going to come up in every project that we speak
2:532 minutes, 53 secondsabout because working out what to measure is a skill of its own that is one of the most in demand skills for AI engineering today. Now for this project
3:013 minutes, 1 secondyou want to take a small part of your data set. Get the labels for it which are pretty much the correct outputs or the correct fields which should be the
3:083 minutes, 8 secondsideal output of your parsing. And you look for two metrics which is precision and recall. These are some of the most commonly used metrics for these kind of
3:163 minutes, 16 secondsuse cases. And precision is essentially of the fields that were passed. How many were right and recall is of the fields
3:233 minutes, 23 secondsthat were in the document how many your system managed to pass. And you can break it down by field type or categories and all of that. Right now,
3:313 minutes, 31 secondsyou want to spend some time here using these evals to understand what categories or fields were harder to pass and what kind of insights you gained
3:383 minutes, 38 secondsbecause that's pretty much the kind of insights an interviewer is looking to get from you when they question you about your projects. And the insights [music] you saw and the decisions you
3:463 minutes, 46 secondsmade are also what you want to put on your resume. things like the documents you chose, the model trade-off you made, what categories the model did well on
3:543 minutes, 54 secondsand [music] which it didn't, how you handled schema validation, and all of these, right? You should have answers to this as you build out your project. I
4:024 minutes, 2 secondshope you've been learning from this video so far. I want to take a minute to tell you about our completely free 4-week AI system design boot camp for
4:094 minutes, 9 secondsanyone looking to get AI job ready in 2027. It's taught by my co-founder Kiriti and me, drawing on over a decade of our experience building real world AI
4:184 minutes, 18 secondssystems at companies like OpenAI, Google, AWS, and more. We'll start from the basics and work all the way up to building real world AI applications with
4:264 minutes, 26 secondsweekly lectures, hands-on assignments, quizzes, and also a certificate of completion. It starts on December 28, 2026. You can sign up through the link
4:354 minutes, 35 secondsin the description and subscribe here on YouTube for lecture updates. We are on a mission to help 1 million people get AI job ready in 2027. That is why we're
4:444 minutes, 44 secondstaking time out of our holiday break to teach this. Please sign up below and spread the word for anybody looking to upskill an AI for 2027. Now that you can
4:524 minutes, 52 secondspull structured data out of a pile of documents, let's look at another problem that every company lives with, which is they're sitting on enormous amounts of
Chapter 3: Project 2
5:005 minutesinternal data. Think about HR policies, support tickets, engineering documents, [music] project wikis, months of Slack threads, email, and all of this, right?
5:095 minutes, 9 secondsYou've probably seen it in your company, too. So, searching across all of this is one of the key things AI can do better instead of somebody opening five
5:165 minutes, 16 secondsdifferent applications in order to find the answer. And it's also quickly becoming one of the most common use cases that companies are [music] adopting, which is enterprise search.
5:255 minutes, 25 secondsThat's going to be our second project.
5:275 minutes, 27 secondsNow, what you're essentially building is a question answering system with a citation back to the document the answer came from. One of my favorite data sets
5:345 minutes, 34 secondsto try here is called Enterprise Rag Bench, which essentially simulates a company with synthetic internal data like Slack data, email, Jira,
5:435 minutes, 43 secondsConfluence, etc. So, it actually mimics how company data looks like. Now, the first piece here is building the ingestion system, which means taking all
5:515 minutes, 51 secondsthe documents and getting them into a format that you can actually use to search and retrieve later. And injection essentially has three parts to it and
5:585 minutes, 58 secondsyou're making a decision at each one of these parts. Now the first one is chunking which is how you split a document before you store it. Chunking
6:066 minutes, 6 secondscan range from very simple options into more complex ones. And this really depends on your data and your use case.
6:126 minutes, 12 secondsSo you want to experiment and try out a few of them. Now the second phase is embedding which is turning each chunk into a vector which essentially is a
6:196 minutes, 19 secondslist of numbers that captures what the text means so that you can search by meaning later. And the third piece is storing these vectors in a vector
6:276 minutes, 27 secondsdatabase. Then comes the retrieval component. And this is where you decide what kind of search you're running.
6:326 minutes, 32 secondsYou'd usually start with something as simple as keyword [music] search, which is searching based on exact terms. And then depending on your data, you play around with semantic search, which
6:416 minutes, 41 secondsmatches meaning, or maybe hybrid search, which runs both together and combines the results, which is what most real world systems end up using. And for a
6:506 minutes, 50 secondslot of complex use cases, there's also this idea of reranking where you take the top retrieved [music] chunks and change their order or rerank them using
6:576 minutes, 57 secondsa separate model. And finally, to wrap it all together, you make sure that you put in the right prompt and context engineering mechanisms to enforce
7:057 minutes, 5 secondscitations because that's what makes it reliable in an enterprise scale system.
7:097 minutes, 9 secondsNow, in this project, one additional advanced step that you can take is to actually deploy this so that somebody can use the system that you built. Which
7:177 minutes, 17 secondsmeans you'll also have to start thinking about latency of your system. And remember what I said in the previous project, all of these choices [music] need to be made with the right use of
7:257 minutes, 25 secondsevals or evaluation metrics. For a rag based system, there are typically two kinds of evals. One for the generation bit, which is with [music] the retrieved
7:347 minutes, 34 secondschunks is the system able to give the right answer and the other is the retrieval bit itself, which is were the right chunks retrieved. On the generation side, some commonly used
7:427 minutes, 42 secondsmetrics include factuality, which checks whether the answer is actually supported by the context that came back or whether the model filled in something out of
7:497 minutes, 49 secondscontext. And on the retrieval side, you have two metrics. Context recall, which is whether the chunks you pulled back contained [music] what was needed for the answer, and
7:587 minutes, 58 secondscontext precision, which is how much of what was retrieved is relevant and whether the useful chunks ranked near the top. And in order to measure the
8:068 minutes, 6 secondslatency, you use metrics like P95 or P99, which essentially just means the time that 95 or 99 out of every 100
8:158 minutes, 15 secondsrequests came back [music] within. So it kind of tells you what your slowest users are sitting with. Now, for your resume and interviews, it's pretty much this, right? the decisions you made
8:248 minutes, 24 secondsalong the way which include chunking, why you made them, what embedding model you picked, what vector database parameters did you look at and what learnings you had when you had to
8:328 minutes, 32 secondsenforce citations and how you used all of these evals to guide the decisions you made. That's pretty much what interviewers are looking for. Now
Chapter 4: Project 3
8:418 minutes, 41 secondsremember that so far we've handled documents and text modality basically.
8:458 minutes, 45 secondsNow let's move to another modality that's getting super popular across companies which is processing and generating voice. And there's a good
8:528 minutes, 52 secondsamount of research on this. Gartner expects conversational AI to be handling more than half of all enterprise contact center volume by 2027. So you kind of
9:019 minutes, 1 secondknow this will be a use case that companies are looking at. Which brings us to our third project which is conversation intelligence system. So you're essentially building a system
9:109 minutes, 10 secondsthat takes a conversation and generates a structured summary out of it so that the decisions and action items can be processed. [music]
9:179 minutes, 17 secondsNow the data set you can use here is called AMI which has 100 hours of real recorded meetings. It includes both
9:249 minutes, 24 secondsscenario-based and natural meetings. Now how do we build this? Now the first piece here is transcription. There are
9:319 minutes, 31 secondsseveral speechtoext models in the market and they behave differently. So you want to compare a few of them. The second piece is interesting and it's something
9:389 minutes, 38 secondsthat's very specific to voice which is this whole idea of turning the transcript into an attributed structured
9:459 minutes, 45 secondsrecord and making sure that multiple users are attributed which is this whole area of diorization. Now a lot of
9:529 minutes, 52 secondstranscription models give you the words or the transcript but they don't tell you who said what. So you need to do this process or post-processing of
10:0010 minutesdiorization. Now, some models are advanced enough to do this on their own, but a lot of off-the-shelf models don't have this capability. And remember that
10:0810 minutes, 8 secondsin the enterprise, you're working with latency constraints as well. So, you want to make sure that you account for this process. And finally, what you want
10:1610 minutes, 16 secondsto do is get a structured record from this transcript that you have gotten.
10:1910 minutes, 19 secondsNow, you could make this project more advanced by running it live, which means processing audio in chunks as it arrives, like for instance, how chat
10:2810 minutes, 28 secondsGPT's voice feature works like. And if you want to go a step further to make it more advanced, you can generate the summary back out as speech, that pretty
10:3510 minutes, 35 secondsmuch closes the loop, right? Because you've built in both directions. And those two together are pretty much what most mature voice systems are. And for
10:4310 minutes, 43 secondsthese kind of systems, again, you'll be looking at different kinds of evals.
10:4610 minutes, 46 secondsTypically, you'd start off with something like a word error rate on the transcript and a diorization error rate on the attribution. Then for the
10:5410 minutes, 54 secondssummary, we'll have LLM judges, which are essentially AI models that can be used to evaluate responses from another AI system. You'd end up writing a rubric
11:0311 minutes, 3 secondsthat says what a good record or a good summary looks like. Then you'd have to calibrate your judge, which means you want to check how it performs against
11:1111 minutes, 11 secondssay human evaluations. And once you go real time, you'd need a second group of them, which are probably operational in nature rather than quality. And some
11:1911 minutes, 19 secondstypical operational metrics you'll be using is time to first output which is how [music] long it takes before any output comes back. Words per second is
11:2811 minutes, 28 secondsalso another metric which is whether you're keeping pace with how fast [music] people actually talk. And then time to first audio which is usually
11:3611 minutes, 36 secondsrequired if you're adding a spoken summary. Now these are metrics which decide whether thing feels natural and it can be used in real world settings.
11:4411 minutes, 44 secondsNow let's go to how you would represent this on résumés and in interviews. It's your model choices, how you handled overlapping speakers, how you evaluated
11:5211 minutes, 52 secondssomething when there was no right answer, which is essentially all of these learnings [music] you have from building LLM judges and also insights
11:5911 minutes, 59 secondsaround offline or batch processing versus realtime processing. Those are the most important parts of the project.
12:0512 minutes, 5 secondsNow, let's go to the next project, my favorite. In every project so far, you've built with closed source models over an API. In this project, you're
Chapter 5: Project 4
12:1412 minutes, 14 secondsgoing to build with an open-source model and host them yourself. So, project 4 is building a sovereign AI system. This entire topic is picking up a lot of
12:2312 minutes, 23 secondsmomentum in CXO circles right now. And sovereign AI essentially means running models inside the company's own infrastructure rather than depending on
12:3212 minutes, 32 secondsan external vendor. So, what we'll be building here is a summarization or a question answering system that runs on an open weight model and on your own
12:4012 minutes, 40 secondshardware. A nice data set that you could start with here is called bill sum which is US congressional bills paired with reference summaries written for them.
12:4812 minutes, 48 secondsAnd if you want a much harder version, there's also this data set called PubMed QA which is [music] biomedical research questions and it also comes with some
12:5812 minutes, 58 secondsfine-tuning data that you can use in order to perform optimizations on top of your base system. Now the build part.
13:0413 minutes, 4 secondsThe first step for you is to pick an openweight model and to get a baseline options like Quen 3, Gemma 4 or any other small openw weight model in the 2
13:1313 minutes, 13 secondsto 4 billion parameter range is something that you can run on your laptop or on a free Google Collab instance. Then you would want to run the
13:2113 minutes, 21 secondssame task through a frontier API with a good prompt. Something like an OpenAI or a Anthropic or a Gemini. Now why you want to do this is because you have two
13:2813 minutes, 28 secondsreference [music] points. the performance that your openw weight model starts at and the upper bound that you're trying to achieve. And that performance gap [music] is pretty much
13:3713 minutes, 37 secondswhat drives your system for the rest of the project. And usually you want to try [music] out three optimizations in order to improve your system. The first one is
13:4513 minutes, 45 secondsfine-tuning. In terms of fine-tuning, Laura and Qura are some popular methods to look at. [music] And they're also parameter efficient, meaning that they
13:5413 minutes, 54 secondstrain a small number of extra weights instead of refineting the whole model, which is [music] what keeps this on hardware that's not super expensive to
14:0214 minutes, 2 secondsrun. And you want to probably try both and play around. Then you can measure the performance differences based on these two [music] optimizations. Now the
14:1014 minutes, 10 secondssecond optimization you'd usually want to try is this idea of quantization which means storing model weights with lesser precision so that they take up
14:1814 minutes, 18 secondsless memory. Now remember that all models are made out of weight matrices and these weight matrices are essentially floatingoint numbers. In
14:2614 minutes, 26 secondsquantization what happens is that you store lesser precision weight so that it can take up lesser space. Now, this can affect the performance, but that's
14:3514 minutes, 35 secondspretty much what your experiment should tell you, which is when you're applying quantization, is your performance getting affected and what patterns you're noticing. Now, the third
14:4314 minutes, 43 secondsoptimization you'd want to try, and this one's a bit advanced, [music] is this whole idea of inference optimization.
14:4814 minutes, 48 secondsRemember that building a local model that can just serve one or two requests is pretty easy, but serving 50 or 100 or thousands of requests is a completely
14:5614 minutes, 56 secondsdifferent problem. And that's where this idea of continuous batching [music] helps where you can group incoming requests together on the fly. And there
15:0415 minutes, 4 secondsare also optimizations around KV caching which stores the intermediate state of the model so that it doesn't recomputee everything on every new token. And since
15:1315 minutes, 13 secondsin the previous projects you've picked up some basics around deploying, you could deploy this one too. Now once you have done all of these optimizations and
15:2115 minutes, 21 secondsyou know how the performance has changed you can measure different metrics [music] which are both operational as well as quality. Now to be more specific
15:2915 minutes, 29 secondsfor your resume as well as for interviews you want to think about insights around why you decided to fine-tune what method you picked what
15:3715 minutes, 37 secondsquantization costed you in terms of performance and where the volume crossover sits which is what is the volume that you need to hit in order to
15:4415 minutes, 44 secondsmigrate from a closed source to an open source model. All right, let's go to our next project. [music] Remember that autonomous agents are a
Chapter 6: Project 5
15:5215 minutes, 52 secondsspace that's moving pretty quickly as of today. Something you want to keep in mind here is that companies are deploying them very carefully. And the
15:5915 minutes, 59 secondsreason is that the agent can sometimes take actions that cannot be rolled back and governance is a huge problem here.
16:0516 minutes, 5 secondsSo in order to stand out, you want to pay attention exactly to that part.
16:0916 minutes, 9 seconds[music]
16:1016 minutes, 10 secondsWhich is why our fifth project is multi-step autonomous agent. In this project, you're building an autonomous agent that works over multiple steps or
16:1816 minutes, 18 secondsturns to reach a higher order objective where it decides what to do over and over and every decision changes the ones
16:2616 minutes, 26 secondsafter it. One super cool data set that you can use here is called towbench which is a customer support data set and
16:3316 minutes, 33 secondsthis data set covers a few domains like retail, airline, [music] telecom and each one has its own set of tools that is shipped along with the data set and
16:4116 minutes, 41 secondsalso its own set of policy and all of that. Now how do you go about building this? You'll start off with building a react style agent which is essentially
16:4916 minutes, 49 secondsan agent that loops. It reasons about what to do next, takes an action by calling a tool, [music] looks at what comes back and kind of decides again.
16:5716 minutes, 57 secondsYou also give it access to tools and you need to give it a higher order goal. And in this project, logging and observability is super important. It's
17:0617 minutes, 6 secondsone of the steps that [music] become really important in order to debug. For instance, in the earlier projects, right, latency told you that the system
17:1317 minutes, 13 secondswas slow. here when you end up tracing the whole conversation every [music] reasoning step and every tool call you're pretty much trying to try edge
17:2117 minutes, 21 secondswhat is the bottleneck of this entire system right and when a run randomly fails somewhere in the middle that trace is pretty much what can tell you where
17:2917 minutes, 29 secondsthe bottleneck lies and these are the kind of projects where guard rails matter more than ever and more than the earlier projects because these kind of
17:3717 minutes, 37 secondsagents can take actions on your behalf that you cannot roll back so you want to make sure that human signoffs are built
17:4417 minutes, 44 secondsvery well and designed the right human in the loop systems. And coming to evals, they look a little different from anything you've done so far because
17:5217 minutes, 52 secondsagain this is a multi-turn, multi-step [music] autonomous agent. And usually the kind of metrics or evals that are used here are task success rate which is
18:0218 minutes, 2 secondsat the end of all of these turns was the goal achieved and also intermediate evals like tool accuracy [music] escalation rate which is did the agent
18:1018 minutes, 10 secondsescalate to humans as required and another common metric that's used for multi-turn systems is this idea of pass at K which is how many times did your
18:1918 minutes, 19 secondsagent achieve the goal given k different trials and k could be five it could be 10 you can change [music] that number bas based on how robustly you want to
18:2718 minutes, 27 secondstest the system. Now, what is important for your resume and your interviews? It pretty much comes down to how you designed humans in the loop, what kind
18:3518 minutes, 35 secondsof evals you build, what kind of debugging insights did you have by getting the observability and the traces, what guardrails did you put in,
18:4218 minutes, 42 secondsand how deeply you understand the use case and the patterns of problems that you saw. All right. Now, those were really cool five projects that we built
Chapter 7: Project 6
18:5018 minutes, 50 secondsthat can be useful to a lot of employers because they're heavily grounded in the kinds of problems that these companies are dealing with. The sixth project I'm
18:5818 minutes, 58 secondsgoing to tell you about is pretty much working backwards. Project has no name to it because it really depends on your dream companies or three or four companies that you really want to get a
19:0719 minutes, 7 secondsyou know AI engineering role in. What you do is you pick the companies that you're targeting and you build something very specific for them. But how do you
19:1619 minutes, 16 secondsunderstand what companies are looking for? It's pretty simple [music] actually. A lot of companies that are working in the space actively publish what they're currently [music] working
19:2319 minutes, 23 secondson. And also given a company's background and public information, you can pretty much extrapolate the kind of use cases and the kind of problems that
19:3219 minutes, 32 secondsthey're dealing with. And I'm going to show you a simple prompt that you can use in order to almost reverse engineer the kind of projects that these your dream companies might be looking for.
19:4219 minutes, 42 secondsRight? So this is an example prompt. you you don't have to copy the same thing.
19:4519 minutes, 45 secondsYou can pretty much build your own version, but I want to make sure that you see all of the key points. And I'll also put this prompt on my GitHub repo.
19:5119 minutes, 51 secondsSo, it pretty much says I'm applying to these companies. Let's say my dream companies are Palunteer, Ramp, and Airbnb. And then also say that these are
19:5919 minutes, 59 secondsthe roles I'm targeting for. [music] And it specifically asks the agent to go and look up the current openings for this roles. Look up what their engineering teams have published
20:0720 minutes, 7 secondspublicly, pretty much like engineering blogs, open source repos, etc. [music] And then I ask for four specific things for each company, which is from their
20:1620 minutes, 16 secondsbusiness and job listings, work out which AI use cases they're mostly building right now. Be specific about the problem. Say which part of the listing or business led you to each one.
20:2620 minutes, 26 secondsSo you're pretty much trying to ground the agent's responses. And then also it says identify what they have said is hard, slow, or unresolved. Quote the
20:3420 minutes, 34 secondsline where they see it. If a company has published little, say so rather than filling the gap. I'm just trying to make sure that agents don't hallucinate here.
20:4220 minutes, 42 secondsAnd then I've also said propose two projects per company that I can build in under two weeks. And then it pretty much says for each one the problem it mirrors
20:5020 minutes, 50 secondswhat I would measure to show how it works. The one sentence I would put in an email to a hiring manager. This is a nice bonus. And then the fourth part is
20:5820 minutes, 58 secondsfor each project share public data sets that are close to the same problem so that I can build on real data instead of theirs. For each data set tell me what it contains, whether it comes from
21:0621 minutes, 6 secondslabels blah blah blah. So essentially this is my ask right and then I found really good results doing this. Please
21:1421 minutes, 14 secondsdo check it out and maybe try it for yourself. So what I've done in the prompt is to say suggest public data sets or you can also synthetically generate something very similar so that you have a starting point at least.
21:2421 minutes, 24 secondsRemember when companies are hiring they're looking for people who are already solving problems that they would get to solve when they join the company.
21:3221 minutes, 32 secondsSo it is pretty much like a bonus if they see something similar. All right, so that's about it. Those are the six projects and hopefully it's given you
Chapter 8: Top 1% AI Projects
21:3921 minutes, 39 secondssome good ideas on what you can build for your portfolio so that your resume can really stand out. People know that AI can generate a lot of code. What AI
21:4921 minutes, 49 secondscannot do is handle judgment and handle decision-m which is what companies are looking for right now. All right, so that's pretty much the end of my video.
21:5721 minutes, 57 secondsDo go and check out the GitHub repository because there's a lot more information about these projects there.
22:0222 minutes, 2 secondsAnd if you like these kinds of wellressearched ideas from somebody with real experience, then do subscribe. It really helps spread the word in a world full of noise. All the very best.

