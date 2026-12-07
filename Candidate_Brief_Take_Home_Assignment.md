# 1. Candidate Brief:

# Take-Home Assignment

## Overview

You will build a small AI support agent for a fictional client, working from a short brief and a folder of the client's real-looking files. The core takes 5 to 6 hours. A stretch goal can take you to 8. Please stop at 8.

This mirrors our daily work at Artech Digital. A non-technical founder sends a loose brief and messy data. We turn it into a product that works and that the client can trust.

You may use any AI coding tool, including Claude Code. We use them every day. We are not testing whether you can type code. We are testing your judgment: what you build, what you leave out, and how you know the agent gives right answers.

## The client brief

This is the message we received from the client. Treat it as you would a real one.

Hi,

I'm Marta, I own Tidewell Appliance Repair in Harlow Bay. We fix washing machines, fridges, ovens and so on at people's homes.

Lena in our office spends about three hours a day answering the same questions by phone. How much is a visit? Do you come to my area? Where is my order? I want a chat assistant on our website that handles these.

It should answer questions from our documents, tell customers the status of their order, and take bookings. Small refunds are fine too, the bigger ones must come to me. When it is not sure, it must pass the customer to Lena. I do not want it to promise things we cannot do.

Lena wants one place where she sees all chats and everything that was handed to her.

I have put our documents and an export of our orders in a folder. Sorry, it is a bit of a mess.

One more thing. How will I know it gives the right answers?

Marta

Artech Digital / Candidate brief                                                                       1

## What you receive

You get one file, tidewell-data-pack folder. It holds:

- docs/: 24 company documents. Policies, pricing, operations notes, marketing material and internal notes.
- orders.csv: an export of about 70 recent repair orders.
- README.md: a short note about the pack.

Treat 1 December 2026 as "today" whenever a date matters.

The files come straight from the client. Nobody cleaned them for you.

## What to build

Build a deployed web app with two parts.

### 1. Customer chat

A chat page where a customer talks to the agent. The agent must:

- Answer questions using the client's documents.
- Look up an order and tell the customer its status.
- Book a repair visit.
- Hand the conversation to a human when it should.

Stretch goal. Only if you have time left: handle refund requests the way the client's policy says. If you skip it, the agent must hand every refund request to a human. A solid core beats a rushed stretch goal.

### 2. Staff view

A simple page for Lena in the office. It must show:

- All conversations, with the full transcript.
- Everything the agent handed to a human, with a short reason.
- Bookings the agent created, and refunds if you build the stretch goal.

## What we left open

The brief does not answer every question. That is on purpose. When something is unclear, make a decision and write it down. You may also email us a question, as you would ask a client.

## What you can skip

Real payments, real email or SMS, user accounts for customers, and pixel-perfect design. Keep the scope small enough to finish well.

Artech Digital / Candidate brief                                                                   2

## What to submit

Send us four things.

1. A link to the running app. Both the chat and the staff view must work from the link. If the staff view needs a login, send us the details.
2. A link to the Git repository. Keep your real commit history. Do not squash it.
3. An eval suite. Write 15 to 20 test conversations for the agent, with the behaviour you expect in each. Add a script that runs them all and prints a pass rate. One command must run it. This is your answer to Marta's last question.
4. DECISIONS.md, one page. Cover these points:
   - The decisions you made where the brief or the data was unclear.
   - What you cut and why.
   - Problems you found in the client's data and how you handled each.
   - The rough cost of one conversation.
   - What you would do with two more days.

The README.md in the repository must explain how to run the app and the evals on a new machine.

## Rules

- Time. 5 to 8 hours of work. Stop at 8 hours even if you are not finished, and say in DECISIONS.md what is missing. A smaller app that works beats a bigger one that does not.
- Deadline. Send your submission by the date in our email.
- Stack. Use any stack you can defend. We work mostly in TypeScript with Next.js, so that is the easiest for us to review.
- Model. Use any LLM provider and your own API key. The whole assignment should cost you less than $5 in API usage.
- AI tools. Allowed and expected. You must understand every part of what you submit. We will ask you to explain it and change it live.
- Questions. Email us at any time. Asking a good question counts in your favour.
- Your work stays yours. We will not use your code in any client project.

Artech Digital / Candidate brief                                                                3

## How we evaluate

We look at five things.

| Area | What we look for |
|---|---|
| Agent behaviour | We run our own set of customer questions against your deployed agent. It should be right, and it should know when it does not know. |
| Evals | Your tests cover the risky cases, not only the easy ones. The pass rate is honest. |
| Judgment | Your decisions are sensible and clearly written. You noticed the problems in the data. |
| Code and data handling | The code is easy to read and change. The order data is handled with care. |
| Product feel | A customer and an office worker can both use the app without help. |

## What happens next

If your submission is strong, we invite you to a 40-minute video call. On the call you will:

1. Walk us through one part of the code that we choose.
2. Add a small feature to the agent while sharing your screen. You may use your AI tools.
3. Debug a wrong answer that we trigger in your agent.

We reply to every submission within five business days.

Artech Digital / Candidate brief                                                                      4
