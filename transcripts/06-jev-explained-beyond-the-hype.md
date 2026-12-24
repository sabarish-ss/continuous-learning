
Search transcript

Chapter 1: Jev Explained: Beyond the Hype
0:000 secondsEveryone suddenly seems to be obsessed with a new model called Jeb. Apparently, it can be about 200 times faster than
0:077 secondsstandard LLMs and about 500 times cheaper as well. So, there are people online who already started to call it the end of expensive LLMs. In this
0:1515 secondsvideo, let's understand what Jev is without all the hype. We'll cover what it does, how it works under the hood,
0:2222 secondsand what its actual use cases are. We'll also cover what it cannot do because it seems like there are tons of misconceptions around it and we'll also
0:3030 secondslook at what the future of AI systems might look like with models like Jeb. In the end, I will also show you how you can set up Jeb and start experimenting on your own because it's a lot of fun.
Chapter 2: What Is Jev? Structured Decisions vs LLM Generation
0:4040 secondsOkay, so first what exactly is Jeb? Now the easiest way to understand it is to compare it with a regular NLM or an AI
0:4747 secondsmodel. Now models like GPT, Claude or Gemini, they are language generators.
0:5252 secondsYou give them an input and they predict the next token, add it back into context and then predict the other one after that. So it's basically token after
0:5959 secondstoken. Now in machine learning this is called as auto reggressive generation which basically means every new token depends on the ones that came before it.
1:081 minute, 8 secondsAnd these models are generating language from a huge vocabulary of possible tokens or words. But Jev takes a very different approach. Jev belongs to a
1:171 minute, 17 secondsclass of models that the company Typesafe which created Jev calls a system one models. Now these are AI models built to make fast structured
1:261 minute, 26 secondsdecisions that software can directly act on. So a system one model takes in what type safe calls as a state that is
1:331 minute, 33 secondsbasically the information you want the model to look at and then instead of returning natural language it returns a schema or typed answers along with
Chapter 3: Jev Outputs: Choices, Scores and Probabilities
1:411 minute, 41 secondsprobabilities. Now because of that remember that Jev can do only a narrow set of things which is essentially three things. The first thing it can do is choose between a narrow set of options.
1:511 minute, 51 secondsJev calls this choice. For example, think of something like what tool should my agent call and you give the options beforehand like search, email or
2:012 minutes, 1 secondcalendar. And Jev only chooses one of these. The second thing it can do is to give something a score. That option is called score. Again, for example, you
2:092 minutes, 9 secondscan give it a customer message and say, "Rate this on the basis of how urgent this customer message is on a scale of 1
2:162 minutes, 16 secondsto 5." And then the third thing Jeb can do is it can tell you the probability that something is true or false. Now, that option is called new. For example,
2:252 minutes, 25 secondsyou could do something like what's the probability that this retrieved document actually answers the user's question and Jeff gives you a probability score. Now
Chapter 4: Why Jev Can Be Faster Than LLMs
2:322 minutes, 32 secondsremember just because it can make only a constrained set of decisions, it massively reduces the problem that
2:402 minutes, 40 secondsgeneral LLMs need to solve or general AI models need to solve which is take a large input and also generate sentences or words from a large vocabulary
2:482 minutes, 48 secondsdistribution. The options for Jev are meaningfully small. So the number of things Jev can do is meaningfully smaller. And that also explains why
2:562 minutes, 56 secondsthere's a lot of speed difference between a traditional AI model and Jeb because with a traditional AI model, generating 10 tokens means doing 10
3:053 minutes, 5 secondssequential generation steps. And each new token has to wait for the previous one. And Jeff specifically does not have
3:123 minutes, 12 secondsto produce that sequence at all. It only produces an option, a score or a probability. Now remember that type safe also says that multiple independent
3:213 minutes, 21 secondsjudgments can be evaluated in parallel with Jeb rather than one after the other which means it can run much faster as well because it can run in parallel.
Chapter 5: Jev vs Traditional Machine Learning Classifiers
3:293 minutes, 29 secondsNow, for a lot of people with machine learning background, this might seem like a traditional ML classifier that we've had for decades. But there's one
3:363 minutes, 36 secondshuge difference with Jeff, which is that a classifier is usually trained for one specific decision or a narrow set of tasks. But Jev lets you define a
3:463 minutes, 46 secondscompletely new decision schema without retraining it again and again. So, it's almost like a general purpose model whose input can be pretty much anything
3:543 minutes, 54 secondsjust like your modern AI models, but the output is severely constrained, making it much faster and cheaper. And turns out with just this capability, you can
Chapter 6: Jev Demos: Browser Automation and Spreadsheets
4:034 minutes, 3 secondsbuild a bunch of really cool use cases using Jeb. I'm going to show you a few fun ones on this really cool website.
4:094 minutes, 9 secondsIt's called Made with Jeb. And people have been posting about what they've been building. So, this is what the website looks like. You can see that
4:164 minutes, 16 secondsthere are tons of different things people have done. This is an example where someone has been using Jev for doing browser automation tasks.
4:274 minutes, 27 secondsEssentially, they booked a ticket online using Google flights and using Jev. And you can see the time that's moving out here. In about 8 seconds, they were able
4:354 minutes, 35 secondsto book the entire flight. And if you kind of see the reason this is possible is because every decision that has to be made is a bounded set of options, right?
4:444 minutes, 44 secondsYou just have to choose from a drop down um and then select from one of the dates. None of these are like a huge set of options. They are pretty much
4:514 minutes, 51 secondsconstrained in nature which is the thing Jev is uh good at doing, right? So it's using the choice set here to do it.
4:574 minutes, 57 secondsLet's go back and there are also a bunch of other fun stuff that people have been doing. Another thing I saw is this idea of predictive spreadsheets. So turns out
5:065 minutes, 6 secondsthis company has a bunch of customer reviews that they have put on Excel sheet and they also um I mean these reviews are written in natural language.
5:165 minutes, 16 secondsWhat they're using Jeff for is to predict the sentiment of it. And the sentiment is essentially going to be just a few classes like very positive,
5:245 minutes, 24 secondsvery negative and all of that. And they're also predicting the urgency of it because all of these are classes as well, right? And it's happening in a
5:325 minutes, 32 secondsmatter of milliseconds, which is incredibly cool, right? There are a bunch of fun use cases that people have been putting around. Um, a lot of them
5:395 minutes, 39 secondsseem to be in the browser use space and just classification space. So you can kind of you know get ideas on what
5:465 minutes, 46 secondspeople have been doing um using this Jeb model. Now there's also apparently this entire skill of Jeb engineering which is how do you take general problems and
5:545 minutes, 54 secondsbreak it down so that Jeb could solve them right it's a fun article that you can read as well. Now all of these are fun use cases there are tons of things that you can see on the website as well
Chapter 7: Jev Limitations: Why It Does Not Replace LLMs
6:036 minutes, 3 secondsbut I want to spend some time talking about the overhype around Jev and people really claiming that it'll replace LLMs because I really think that is not true.
6:116 minutes, 11 secondsNow, Typesafe's own documentation says that Jeff struggles with arithmetic, with counting, with comparing dates, and problems that require several steps of
6:206 minutes, 20 secondsreasoning. So, this is clearly not as strong as a general reasoning model. But even if you assume that it can get strong at some point, there's one more
6:286 minutes, 28 secondslimitation that you really need to be thinking about and it plays out when you build more complex agentic systems.
6:336 minutes, 33 secondsRight? Let's take the example of a coding agent. Now, let's say you were to build a large coding agent. There are parts of that workflow that Jeb could
6:406 minutes, 40 secondsprobably handle very well. For instance, you could ask Jeb if the implementation satisfies a particular requirement.
6:466 minutes, 46 secondsWhich issue does this bug belong to? How risky is the change that I'm making?
6:516 minutes, 51 secondsEssentially, questions for which there are a limited set of choices or options to choose from. What I'd like to call bounded decisions. But remember that for
6:586 minutes, 58 secondsa coding agent to work well, it needs to understand a large code base, reason about how the files interact, come up with an implementation plan and also
7:077 minutes, 7 secondswrite the exact code and debug it. And that is kind of an unbounded operation, which is where Jev like systems can't really help much. The same thing applies to smaller automations as well, right?
7:187 minutes, 18 secondsPeople have been talking so much about how Jev is helping them classify their emails as whether it's spam or not and all of that, but you would still require
7:267 minutes, 26 secondsa general purpose LLM to send replies on your behalf or write drafts and these kind of things, right? So, while I see Jev being super useful for tasks within
7:357 minutes, 35 secondsa larger workflow, I don't think Jeff can entirely replace agentic workflows that we're using as part of our everyday tasks. But again, I don't want to take
7:447 minutes, 44 secondsthe other extreme side and say that Jev is not useful at all. It does fundamentally change the way we start building AI systems because it can make certain decisions dramatically cheaper.
Chapter 8: Using Jev for Agent Routing and Orchestration
7:547 minutes, 54 secondsSo if you're a builder, if you're an AI engineer or someone who's building AI systems, what does it actually change, right? What does the future of AI mean
8:028 minutes, 2 secondswith models like Jeff? Now I think the biggest shift is that we might stop using traditional AI models for just every decision in a large application.
8:108 minutes, 10 secondsFor instance, in a real world agentic application, an agent has to constantly decide which tool to call, which model should handle a particular request, or
8:198 minutes, 19 secondswhich workflow should run next. Now, these are all bounded decisions, right?
8:228 minutes, 22 secondsThese are classes that Jev can actually predict because the options are pretty much known up front. So, instead of using an expensive AI model for
8:318 minutes, 31 secondsorchestration and routing, you can use models like Jev which are significantly cheaper. Another very strong use case for Jeff for builders can be AI evals.
Chapter 9: AI Evals with Jev: The AI Slop Detector Demo
8:408 minutes, 40 secondsNow I'll show you a quick example of how this was already done. Remember that the whole point of evals is that you evaluate if one AI system is performing
8:488 minutes, 48 secondswell and you use another AI model in order to do that. And Jeb could be super useful here because it has a constrained set of outputs. Right now on this
8:568 minutes, 56 secondswebsite that we were discussing about the madew.com you can see that there are a few free AI tools they offer. There's
9:049 minutes, 4 secondsone called AI slop detector which uses a very similar idea of using Jeb for eval right what they essentially do is they
9:119 minutes, 11 secondssay if your website has a lot of AI slop so that you can you know redesign it and understand if it's looking very shabby right what they do is they determine if
9:219 minutes, 21 secondsthere's AI slop in the website based on a bunch of different categories let's try withanthropic.com and it says it has
9:289 minutes, 28 seconds26% AI slop and that's because they have a bunch of categories in color in type for instance if it's a stock warm
9:369 minutes, 36 secondspalette then it means that it's more human than AI and so on right and here what Jeb is doing is pretty much for
9:459 minutes, 45 secondseach of these categories figuring out what is the probability or what is the percentage with which it looks AI generated or human generated but then at
9:549 minutes, 54 secondsthe end of it you can get a full score and this is exactly a use case where you're using Jev to do eval for AI slop on websites you can do something similar
10:0210 minutes, 2 secondsfor a bunch of different applications where instead of using traditional LLMs for AI judges, you can use Jev, you can also use it for think of guard railing
10:1110 minutes, 11 secondsor making online decisions and these kind of things, right? Because it's much cheaper and also much faster. From everything that we've seen so far, I
Chapter 10: Hybrid AI Architecture: Jev and LLMs Together
10:1810 minutes, 18 secondsthink Jeb points towards a more hybrid kind of architecture where traditional AI models can handle larger tasks like
10:2510 minutes, 25 secondsgeneration, planning, deep reasoning, etc. But models like Jev can handle smaller semantic decisions like routing,
10:3310 minutes, 33 secondsrelevance, eval scoring and these kind of things. And that's how you can still reduce the cost of building AI systems by choosing the right architecture and
10:4110 minutes, 41 secondsright hybrid design. And that also could significantly reduce the cost and latency of the overall system. And that's more realistic than Jev just
10:5010 minutes, 50 secondsreplacing all workflows and replacing all LLMs. Because like we saw in the video, there are a bunch of things that require free form text generation or
10:5810 minutes, 58 secondsfree form video or audio generation rather than just choosing from a limited set of options. So Jav is still very new and I'm really excited to see the kind
11:0711 minutes, 7 secondsof use cases that it can unlock. It's not very hard to set it up yourself. All you need to do is pretty much go on their website. The website is called typesafe.ai.
Chapter 11: Get Started with Jev: API Keys and Agent Skills
11:1611 minutes, 16 secondsThere was a wait list a few days ago, but now you can pretty much access it.
11:2011 minutes, 20 secondsYou can create an account. I have an account so I'm just signing in. And you'll see an interface like this. You can get an API key like you do with
11:2811 minutes, 28 secondsnormal modules. And the best part is also that you can set it up on your agent. You see this part where they say you can copy an agent prompt. And they
11:3611 minutes, 36 secondsalso have a skill file. The skill specifically tells your agent to look through your entire project and
11:4311 minutes, 43 secondsrepository and pretty much figure out where you could be using Jev in order to reduce cost. So you can pretty much play around with it and have fun. And it's
11:5111 minutes, 51 secondsnot super hard to do um as long as you have the API key. So play around and see for yourself. If you like this video, I have tons of other videos on AI
12:0012 minutesengineering basics, on understanding rag, on evals and all of that. Do check it out and subscribe because I'll be coming up with more nuanced and wellressearched content. All the very best.