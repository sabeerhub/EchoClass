<div align="center">

<img src="public/logo.svg" width="260" alt="EchoClass logo" />

# EchoClass

### Listen. Answer. Master.

**Teacher that fits in your ear — for students with too many courses and no time.**

[![Status](https://img.shields.io/badge/status-building-orange)](#roadmap)
[![Category](https://img.shields.io/badge/AWS%20Amplify-Social%20good-orange)](#aws-amplify-your-ideas)
[![Colours](https://img.shields.io/badge/brand-orange%20%C2%B7%20black%20%C2%B7%20white-black)](#design)

</div>

---

## The problem

13 courses. 30 units. One phone. No PC. Handouts arrive late, lectures move fast, and reading everything is impossible.

Most study apps give you more text to read. EchoClass gives you a teacher in your ear.

## How it works

1. **Upload** a handout (PDF, PPT, DOC), a photo, or type a course name
2. **Course is sized to the material** — small topic or photo: 3 lessons; normal handout: 6 lessons; big handout or full course: 12 lessons. Each lesson teaches one clear idea. Lesson 1 opens first; the rest prepare paced in the background while you learn, and every finished lesson is saved to your account, so a refresh never regenerates it
3. **Listen** — a short podcast lesson in plain words: Teacher teaches one concept at a time: real life Nigerian example first, plain simple words, short sentences, common mistake, one exam line to write in the exam hall; Student asks student questions. No textbook reading, no filler
4. **Answer** — a retrieval quiz from memory checks what you really understood
5. **Reteach** — only the weak parts, explained simpler, answer again until 100% mastery opens the next lesson
6. **Final exam** — mixed questions from every lesson

> Teach → test → reteach the weak part. Not another AI summary. A loop that ends in mastery.

## Why it is different

| Ordinary AI study app | EchoClass |
|---|---|
| Summary you still have to read | Audio lesson you can hear anywhere |
| Quiz with a score, then nothing | Reteach only what you failed |
| Built for fast internet and laptops | Phone-first, low-data, transcript first |
| Generic answers | Grounded in your own handout |

## Screens

1. **Landing** — story and live demo, no signup wall
2. **Create lesson** — topic, handout, or photo
3. **Lesson player** — Teacher teaching and Student asking, chapters, transcript, speed control
4. **Quiz** — one question at a time, instant explanation
5. **Reteach + mastery** — weak topics, 2-minute reteach, score before → after

## Design

Global standard, no AI-generated design. Reference-first, hand-built design system, checked on a real phone on Nigerian internet.

**Only 3 brand colours:**

| Colour | Hex | Use |
|---|---|---|
| Orange | `#FF6B00` | Primary, actions, logo |
| Black | `#000000` | Text, play button |
| White | `#FFFFFF` | Background |

- Apple HIG audit · 44px touch targets · contrast 4.5:1
- Dark mode · reduced motion · captions and transcript
- Lesson page stays light for 3G; audio streams

## Tech

- **Next.js + TypeScript + Tailwind CSS**
- **AWS Amplify** — hosting, auth, data, storage (free tier)
- Amplify skill from AWS Agent Toolkit used in the build
- LLM lesson/quiz generation with cached fallback lessons, so the demo never dies
- Browser speech fallback, so audio never blocks learning

## Roadmap

- [x] Name, logo, favicon, brand colours locked
- [x] Deploy live on AWS Amplify: https://main.dlf7jlmc7uyj5.amplifyapp.com
- [x] Create lesson + player + quiz
- [x] Reteach loop + mastery score
- [x] Real login with email code and cloud saved courses
- [x] Demo video: https://youtu.be/s1-twl7x5MM
- [ ] Test with real students, publish before/after results
- [ ] Final Builder Center article
- [ ] Submit — 14 January 2027
- [ ] After the hackathon: video and cartoon explanation for each lesson idea, beside the podcast voice

## AWS Amplify Your Ideas

EchoClass is built for the **AWS Amplify Your Ideas** hackathon, **Social good** category: measurable improvement in education for underserved students.

Submission includes a live Amplify app, this repo, a demo video under 3 minutes, and a 500+ word article. App stays live through judging.

## Honest proof

No fake users. No fake numbers. Impact will be measured with 10 real students: quiz score before, quiz score after reteach, and time saved. Results will be published here, whatever they are.

## Run locally

```bash
npm install
npm run dev
```

Server environment variables: GROQ_API_KEY, GROQ_MODEL, SPEECHIFY_API_KEY. Never commit secrets. Licence: MIT, see LICENSE.

---

<div align="center">

**EchoClass** — Listen. Answer. Master.

Built by a 300L student with 13 courses, one phone, and no time to waste.

</div>
