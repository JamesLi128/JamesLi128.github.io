---
title: Web-Dev with Claude and AI Threat to Jobs
date: 2026-07-27
description: After roughly one year, and with a good harness, AI web-dev is not THAT sloppy. Seems scary, or is it?
# draft: false
---

## Things are different from one year ago

In [my post last year](/blog/web-development-with-ai), I talked about the experience of working on an old version of my personal website with the help of cursor. To be fair, I was on a free plan, but the overall feeling was that web-dev with AI was sloppy. It knows the general framework and layout, what to do in an overview, but sucks when asked to do something specific. It feels like a CS student fresh out of college with proper software training, but lacks experience. 

However, after roughly one year, with a subscription plan to Claude and the help of a nice harness claude code in opus 5, it did **ALL** the work and made this website almost in its entirety. Yes yes, I know it's a simple personal website, a content-oriented Astro with bare bone CSS, but it's still true that one year ago AI didn't hack it, at least the basic subscription plan couldn't. 

## Should that be scary to SDEs? Well.... 

First thing off the table, I'm by no mean a *full-time/experienced developer*. My first web dev class was taught by [Kaze](https://www.kazewong.io) when I was doing my master at Hopkins. The course's name was Software Engineering for Data Science held under the Applied Mathematics and Statistics (AMS) department, so you know it's not the kind of traditional CS-level training walking you through the full development cycle with a couple of projects through the way. Now I'm interning at a non-profit [American Institutes for Research](https://www.air.org) (AIR) as a data scientist, solving both web-dev problems and a few projects that involve high-level thinking. By the way, a great place to start your profession. People are nice and supportive, and projects are interesting both technically and ethnically. 

So, to be fair, I'm not giving career or investment advice, but it's no BS. 

Those large AI firms are weird, if you watch what they say and do closely. On one hand, they promote their models by advertising the benchmark numbers, interesting things built by the community, and how good the models are such that you can't even use it. Yet, on the other hand, they also want to settle the unease or anger from people whose livings were negatively impacted by the advancement of these models by saying, ok, alright, it's not magic, it can't solve everything, it won't take your job, and you are gonna be fine. 

From this perspective, it is somewhat clear that you can't take their words as is because they are largely biased by their own interests. Although it is hard to scrutinize the situation/environment when you are a part of it, at least you can think using your own head, using all kinds of information you are possibly exposed to, including and especially the hands on ones. 

My standpoint, as least for now (who knows what the world is gonna be next year), is that AI is never going to be a complete replacement of human workforce, but you do need to dive deep in at least one area to survive it. Unless the definition of AI changes to something else other than LLMs. 

Mathematically, no matter how complicated the design of an LLM is, it's inevitably a probabilistic machine. In a rough analogy, its output is a conditional probability distribution over all possible tokens, conditioned on the context. In other words, we can write:
$$
\text{Pr}(\text{next token}="the") = \mathbb{P}_{t|C}(t=\text{the} | C = \text{context})
$$
It's probabilistic to be generalizable, but it also inevitably makes mistakes because of how math works. So the ability to find these slops becomes crucial. Moreover, from a more technical perspective, it's also unclear if the transformers are indeed so expressive that LLMs based on this structure is truly PAC learnable. In English, we don't even know if the LLM is really **THAT** capable of doing all the works. From another perspective, it's equivalent saying, we don't know if mathematics already puts a death sentence to LLM by capping it with an unsurmountable upper bound. 

So in short, the models are probably not powerful enough to deliver accurate responses to the majority or all requests, mathematically. Even if it does, it makes mistakes unavoidably. 

## The cost

Again, building this website is a rather simple job, but the cost is still not negligible. I have a claude $20/month subscription plan. The estimated price, if billed by API access, is this:

![](./cost.png)

**ABOUT 50 BUCKS, WTF?** That's roughly 10 Costco roast chicken in the monetary system of a broke PhD student. **UNACCEPTABLE!!!!**

Apparently, some big companies are thinking the same way I did. Tokenmaxing, after all, is just another KPI metric, so the performance team have something to analyze on. Now they are winding down on pushing the adoption of AI at workplace, to simply save money. 

The point is, hiring an AI is not necessarily cheaper than a hiring a human. **Even more importantly**, LLMs are not responsible for making mistakes, but if you are a *"strategic"* employer, you can shout at your workers and make them liable for the mistakes at your will. Not a nice thing to do tho. 

## Reflection

I've been reading a great book called *The Battle Cry of Freedom*, go to your nearest library and borrow one if you want to learn the history of the civil war. At the beginning of this book, it unfolds the economic status of US roughly between 1830s to 1870s. At that time, skilled workers were de-skilled by machines carrying our simple and repetitive jobs that used to be their source of income. People were mad, scared, much like what we are feeling right now. What I'm trying to say is, it's perfectly normal to feel it this way, but we ought to learn something from the history. We've all heard that the history simply repeats itself over and over again, and it favors those who gained experiences from the past. I genuinely believe it's what we should do now. 