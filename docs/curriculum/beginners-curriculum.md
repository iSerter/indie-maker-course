# Beginners curriculum

The working plan for [Indie Maker Course for Beginners](../../courses/beginners/README.md). Titles, order and lengths come from the [original proposal](../ideas/indie-maker-course-for-beginners-curriculum-proposal-01.md). The proposal’s introduction says 43 lessons, but it lists 41 lessons and 149 minutes. With 6.5 added since, the course has **42 lessons, 155 minutes** (1.1 grew from 3 minutes to 5).

`course.yaml` holds the order, lengths and status. This page adds the idea each lesson has to land and a first suggestion for its picture. Both are starting points: improve them when you write the lesson.

## Decided in December 2026

- **An audience before launch.** In about one lesson per module, “Your Turn” is a short public post, marked **Post** below. Students reach launch day with a few people who already know what they are making. Module 9 then teaches how to do it well.
- **Safety has its own lesson,** 6.5, before anyone launches.
- **The first launch is free on purpose.** Students write down a price in 3.3, while they look at what others charge, and add a paid extra in Module 8.
- **Ilyas tells the story, in the first person.** What is true about them and their products is in [project.md](../../courses/beginners/project.md). The focus timer stays the example that runs through every module.

- **The course ends with a product factory.** Lesson 1.1 promises that by the end of the course, students build a system that can plan, build, revise and distribute software products mostly on its own, with a person approving only what matters. The road there is indie maker, then serial indie maker, then the factory.

> **Open: the five questions have no lesson of their own.** Lesson 1.1 introduces them (AARRR: do people find it, get something good from it, come back, tell a friend, pay?) with time to value, the aha moment, the minimum lovable product and product-led growth. Only 4.2 and 12.1 touch on them. Suggested: one lesson before Module 10, told through Udeha’s new roadmap.

> **Open: no lesson teaches the factory yet.** Module 12 stops at reusable parts and managing several products. Ilyas has to decide where it goes, for example as a Module 13, before lesson 1.1 is published, because its text and film make the promise. The lesson is in the `core` track, so later courses that use it have to keep the promise too.

## 1. The Serial Indie Maker Mindset

`core/01-maker-mindset` · Shift from building one big startup to shipping a portfolio of small bets.

**Focus timer:** Why the example is a timer and not the next big platform.

| # | Lesson | Length | The idea | Picture to try |
| :-- | :-- | :-: | :-- | :-- |
| 1.1 | **The Portfolio Strategy**<br>`01-portfolio-strategy` | 5 min | Five small bets teach you more, and risk less, than one big one, as long as people see them. Told through what I got wrong with Udeha. **Udeha’s new roadmap** can return in later lessons. | A wall of real products, and a gap between the biggest one and the people it is for |
| 1.2 | **What You Can Actually Build Solo**<br>`02-what-you-can-build-solo` | 4 min | Web apps, mobile apps, offline games, browser extensions and small utilities all suit one person; some suit a first project better. | The same timer shown as a website, a phone app, an extension and a game |
| 1.3 | **The 2-Week Shipping Rule**<br>`03-two-week-shipping-rule` | 3 min | A fixed date decides what gets cut, so perfectionism can’t. **Post:** your ship date. | Fourteen calendar squares; features fall off the edge as the date gets closer |

## 2. Tech Literacy for Non-Coders

`beginners/02-tech-literacy` · Learn how software works, so you can talk to AI tools like a product manager.

**Focus timer:** The timer has a frontend and nothing else, which is why it costs so little to run.

| # | Lesson | Length | The idea | Picture to try |
| :-- | :-- | :-: | :-- | :-- |
| 2.1 | **Frontend vs. Backend Explained Simply**<br>`01-frontend-vs-backend` | 4 min | The frontend is what people see and touch; the backend is the work behind it. | A restaurant cut in half: dining room and kitchen |
| 2.2 | **Databases, Auth & Object Storage**<br>`02-databases-auth-storage` | 5 min | Records, logins and big files each live in their own place. My desktop apps keep their data in one file on the user’s computer (SQLite); Udeha needs a server. | One photo upload splits into three: a row, a key and a file, each going to its own shelf |
| 2.3 | **The Complexity Ladder**<br>`03-complexity-ladder` | 4 min | Apps that run entirely on the user’s device are the easiest to build and look after. | A ladder where every rung adds a part that can break and a bill |
| 2.4 | **APIs & Webhooks in Plain English**<br>`04-apis-and-webhooks` | 3 min | An API is asking another service; a webhook is that service telling you. | Two phone calls: one you make, one you receive |

## 3. Finding Winner Ideas

`core/03-finding-winner-ideas` · Stop guessing and find problems people already pay to solve.

**Focus timer:** Reviews of existing timers show what annoys people, and that becomes the idea.

| # | Lesson | Length | The idea | Picture to try |
| :-- | :-- | :-: | :-- | :-- |
| 3.1 | **Scratching Your Own Itch vs. Mining Complaints**<br>`01-itch-vs-complaints` | 4 min | Complaints about products people already use are ideas with proof attached. **Post:** the complaint you hear most, and ask who else has it. | One-star reviews sorted into piles until one pile is clearly the tallest |
| 3.2 | **The “Boring & Profitable” Filter**<br>`02-boring-and-profitable` | 3 min | Dull tools for specific people face less competition than exciting apps for everyone. | A crowded stage next to an empty shop with a queue outside |
| 3.3 | **48-Hour Validation Before Building**<br>`03-48-hour-validation` | 4 min | If nobody charges for it and nobody asks for it, find out before you build it. Write down the price you would ask. | A 48-hour clock with three checks; the dashed idea turns solid or is crossed out |
| 3.4 | **Scoping the “Weekend MVP”**<br>`04-weekend-mvp` | 3 min | Cut the feature list until only the one thing people came for is left. | A long feature list, struck through line by line until one line remains |

## 4. UI/UX That Makes Apps Look Expensive & Sell

`core/04-ui-ux-that-sells` · Learn the few design rules that create most of the perceived value.

**Focus timer:** The plain first timer screen gets spacing, type and one colour.

| # | Lesson | Length | The idea | Picture to try |
| :-- | :-- | :-: | :-- | :-- |
| 4.1 | **The “Trust at First Glance” Formula**<br>`01-trust-at-first-glance` | 4 min | Consistent spacing, few text sizes and one main colour make an app look cared for. **Post:** your screen before and after. | The same screen fixed in three passes: space, type, colour |
| 4.2 | **Designing the 60-Second “Aha!” Moment**<br>`02-60-second-aha` | 4 min | Let people get the result they came for before you ask them for anything. | Two stopwatches: one user signs up, the other is already focusing |
| 4.3 | **Copying Layouts Ethically**<br>`03-copying-layouts-ethically` | 3 min | Borrow the structure that works; never the brand, words or artwork. | A screenshot stripped to grey boxes, then dressed as a different product |
| 4.4 | **Micro-Interactions & Polish**<br>`04-micro-interactions-polish` | 3 min | Loading, empty and finished states are where small apps show care. | The moment the timer reaches zero, first silent, then done well |

## 5. The AI & Vibe Coding Toolkit

`beginners/05-ai-toolkit` · Set up a clean, beginner-friendly way of building with AI.

**Focus timer:** The one-page blueprint for the timer.

| # | Lesson | Length | The idea | Picture to try |
| :-- | :-- | :-: | :-- | :-- |
| 5.1 | **Choosing Your Vibe Coding Lane**<br>`01-choosing-your-lane` | 4 min | Start in the browser with an all-in-one builder unless you have a reason not to. | A fork in the road with the same app at both ends, and different baggage on the way |
| 5.2 | **Writing a “Product Blueprint” Prompt**<br>`02-product-blueprint-prompt` | 4 min | Say what the app does, for whom, and what it must not do, before asking for code. A few high-level choices, such as where data is saved, belong in it too. **Post:** the one thing your app will do. | A vague request and a clear one, with the two apps that come back |
| 5.3 | **Managing AI Context & Memory**<br>`03-ai-context-and-memory` | 3 min | The AI only knows what is in front of it, so keep the plan in front of it. | A desk that fills with paper until the blueprint slides off the edge |

## 6. Vibe Coding Your First MVP

`beginners/06-first-mvp` · Go from a blank screen to a working prototype without knowing how to code.

**Focus timer:** The timer counts down, survives a page refresh and works offline.

| # | Lesson | Length | The idea | Picture to try |
| :-- | :-- | :-: | :-- | :-- |
| 6.1 | **Building the Core Loop First**<br>`01-core-loop-first` | 5 min | Build the one action people repeat before settings, logins or anything else. **Post:** a short clip of it working. | A loop drawn once: start, focus, finish, start again. Everything else stays dashed |
| 6.2 | **Debugging Without Knowing Code**<br>`02-debugging-without-code` | 4 min | Tell the AI what you did, what you expected and what happened instead. | One bug report rewritten from “it’s broken” to three useful lines |
| 6.3 | **Never Lose Your Work: Simple Backups**<br>`03-simple-backups` | 3 min | Save a checkpoint before every big change, so any mistake is one step back. | Save points in a game, with the app rewinding to the last one |
| 6.4 | **Testing Like a Real User**<br>`04-testing-like-a-user` | 3 min | Use it on a real phone, in a hurry, and do the wrong things on purpose. | A thumb, a slow connection and a page refresh, each breaking something |
| 6.5 | **Check It’s Safe Before Strangers Use It**<br>`05-safe-before-strangers` | 4 min | Before you share the address, find out what your app gives away: private keys and people’s data. | The app turned around: anyone can read what is written on its back |

## 7. Releasing & Publishing to the World

`core/07-releasing-publishing` · Cross the finish line from “it works on my computer” to a live address or store listing.

**Focus timer:** The timer goes live on the web, with its own address and a 30-second demo.

| # | Lesson | Length | The idea | Picture to try |
| :-- | :-- | :-: | :-- | :-- |
| 7.1 | **Web vs. App Store vs. Play Store**<br>`01-web-vs-app-stores` | 4 min | Launch on the web first: it has the fewest gates between you and a user. | Three doors with different queues, guards and tickets |
| 7.2 | **Domains, Hosting & One-Click Deploys**<br>`02-domains-hosting-deploys` | 4 min | A domain is the address, hosting is the building, and deploying is moving in. | A sign, a building and a moving van; then the page loads on a stranger’s phone |
| 7.3 | **High-Converting Landing Pages & Store Assets**<br>`03-landing-pages-store-assets` | 4 min | Say what people get, show it working, and ask for one thing. | A landing page built top to bottom, one question answered by each part |
| 7.4 | **Launch Day Playbook**<br>`04-launch-day-playbook` | 3 min | Each community has its own rules; follow them and be there to answer. **Post:** the launch itself. | One launch day as a timeline, hour by hour |

## 8. Monetization & Pricing Psychology

`core/08-monetization-pricing` · Add something worth paying for and make paying easy.

**Focus timer:** The free timer gets one paid extra.

| # | Lesson | Length | The idea | Picture to try |
| :-- | :-- | :-: | :-- | :-- |
| 8.1 | **Picking Your Business Model**<br>`01-picking-your-business-model` | 4 min | Charge the way people use it: once for a tool, monthly for something that keeps working for them. | Four price tags held up to the same timer |
| 8.2 | **Setting Up Payments Without Headaches**<br>`02-payments-without-headaches` | 4 min | A merchant of record sells for you and handles sales tax; a payment processor leaves that to you. | One $9 payment followed from buyer to bank, by two routes |
| 8.3 | **Paywalls & Offers That Convert**<br>`03-paywalls-and-offers` | 4 min | Ask for money right after the product has proved itself. | A user’s path with the paywall moved along it, to before and after the useful moment |

## 9. Building in Public

`core/09-building-in-public` · Turn the process of making products into a way of finding people who care.

**Focus timer:** Posts about the timer’s first week, including what went wrong.

| # | Lesson | Length | The idea | Picture to try |
| :-- | :-- | :-: | :-- | :-- |
| 9.1 | **Starting from Zero Followers**<br>`01-zero-followers` | 3 min | You don’t need to be an expert; share what you learned this week. | Two people on a staircase, one step apart |
| 9.2 | **The 4 Content Pillars of Building in Public**<br>`02-four-content-pillars` | 4 min | Prototypes, milestones, lessons and failures give you something honest to post every week. | One week of making the timer, cut into four posts |
| 9.3 | **Turning Viewers into an Email List**<br>`03-viewers-to-email-list` | 3 min | Followers belong to the platform; an email list belongs to you. | A crowd in a rented hall, and the few who leave their address |

## 10. Zero-Budget Marketing Playbooks

`core/10-zero-budget-marketing` · Get your first paying users without spending money on ads.

**Focus timer:** A free “how long can you focus?” page leads people to the timer.

| # | Lesson | Length | The idea | Picture to try |
| :-- | :-- | :-: | :-- | :-- |
| 10.1 | **Engineering-as-Marketing**<br>`01-engineering-as-marketing` | 4 min | A tiny free tool can bring the right people to the paid one. | A small free page with a door in its side that opens into the product |
| 10.2 | **Niche Community Outreach**<br>`02-niche-community-outreach` | 4 min | Be useful in one community before you mention what you made. | Two posts in the same forum: one removed, one thanked |
| 10.3 | **Basic SEO & App Store Optimization (ASO)**<br>`03-basic-seo-and-aso` | 4 min | Aim for the specific words people type when they are ready to use something. | A search box: “timer” is a stadium, “timer for piano practice” is a small room |

## 11. Content Marketing & Social Media Playbooks

`core/11-content-marketing` · Create short-form content you can repeat and that brings people to the product.

**Focus timer:** A 30-second timer demo becomes a week of posts.

| # | Lesson | Length | The idea | Picture to try |
| :-- | :-- | :-: | :-- | :-- |
| 11.1 | **The Anatomy of a Breakout Demo Video**<br>`01-breakout-demo-video` | 4 min | Open with the problem, show the product early, and end with one thing to do. | A demo video laid out as a strip and labelled second by second |
| 11.2 | **Faceless vs. Founder-Led Content**<br>`02-faceless-vs-founder-led` | 3 min | The best format is the one you can still make in three months. | The same tip filmed twice: hands and screen, then a face |
| 11.3 | **The 1-to-5 Repurposing System**<br>`03-one-to-five-repurposing` | 3 min | Make one good demo, then reshape it for each place instead of starting again. | One film strip cut into five shapes |

## 12. Going Serial — Systems & Scaling

`core/12-going-serial` · Move from “I built an app” to running a repeatable indie studio.

**Focus timer:** Three months of example numbers decide what happens to the timer.

| # | Lesson | Length | The idea | Picture to try |
| :-- | :-- | :-: | :-- | :-- |
| 12.1 | **Keep, Pivot, or Kill?**<br>`01-keep-pivot-kill` | 4 min | Decide with three numbers you chose in advance: visits, first use and return. | Three gauges and a decision written on a card before the numbers are shown |
| 12.2 | **Building Your Reusable Boilerplate**<br>`02-reusable-boilerplate` | 3 min | Save the parts every product needs, so the next one starts half built. My fighting games share one engine, FightCore. | The timer taken apart; half the pieces slide into a new product |
| 12.3 | **Managing Multiple Products Without Burnout**<br>`03-multiple-products-no-burnout` | 3 min | Give each product a fixed place in the week, and sell or close the ones that don’t earn it. | A weekly calendar with products as blocks, and one block handed to someone else |
