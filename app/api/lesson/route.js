// EchoClass lesson maker. Server only: the Groq key never reaches the browser.
export const runtime = "nodejs";

const LEVELS = ["Simple", "Exam", "Deep"];

function clean(value, max) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function validateLesson(raw, topic, course, level) {
  if (!raw || typeof raw !== "object") return null;
  const title = clean(raw.title, 120) || topic;
  if (!Array.isArray(raw.script) || raw.script.length < 8 || raw.script.length > 16) return null;
  const transcript = [];
  for (const line of raw.script) {
    const who = line?.who === "Jordan" ? "Jordan" : line?.who === "Kavi" ? "Kavi" : null;
    const text = clean(line?.text, 420);
    if (!who || text.length < 10) return null;
    transcript.push({ who, text });
  }
  if (!Array.isArray(raw.keyPoints) || raw.keyPoints.length < 3) return null;
  const keyPoints = raw.keyPoints.slice(0, 6).map((k) => clean(k, 220)).filter(Boolean);
  if (keyPoints.length < 3) return null;
  if (!Array.isArray(raw.quiz) || raw.quiz.length !== 5) return null;
  const quiz = [];
  for (const q of raw.quiz) {
    const question = clean(q?.q, 240);
    const options = Array.isArray(q?.options) ? q.options.slice(0, 3).map((o) => clean(o, 180)) : [];
    const answer = q?.answer;
    const weak = clean(q?.weak, 90);
    const explain = clean(q?.explain, 360);
    const reteach = clean(q?.reteach, 420);
    if (!question || options.length !== 3 || options.some((o) => !o)) return null;
    if (!Number.isInteger(answer) || answer < 0 || answer > 2) return null;
    if (!weak || !explain || !reteach) return null;
    quiz.push({ q: question, options, answer, weak, explain, reteach });
  }
  let chapters = [];
  if (Array.isArray(raw.chapters)) {
    chapters = raw.chapters
      .slice(0, 5)
      .map((c) => ({ line: Number.isInteger(c?.line) ? Math.max(0, Math.min(transcript.length - 1, c.line)) : 0, title: clean(c?.title, 80) }))
      .filter((c) => c.title);
  }
  if (!chapters.length) {
    chapters = [
      { line: 0, title: "What it means" },
      { line: Math.floor(transcript.length / 3), title: "Main points" },
      { line: Math.floor((transcript.length * 2) / 3), title: "Example and exam shape" },
    ];
  }
  return { topic: title, course: course || "My course", level, chapters, transcript, keyPoints, quiz };
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "That request was not clear. Type one topic and try again." }, { status: 400 });
  }
  const topic = clean(body?.topic, 120);
  const course = clean(body?.course, 60);
  const level = LEVELS.includes(body?.level) ? body.level : "Exam";
  if (topic.length < 2) {
    return Response.json({ error: "Topic is required. Example: Photosynthesis." }, { status: 400 });
  }

  const key = process.env.GROQ_API_KEY;
  if (!key) {
    return Response.json(
      { error: "Lesson maker is not connected yet on this server. The demo lesson still works. Please try again later." },
      { status: 503 }
    );
  }

  const levelGuide =
    level === "Simple"
      ? "Very simple everyday words, short lines."
      : level === "Deep"
        ? "More detail, common traps, still plain words."
        : "Exam focus: definition, numbered points in words, one example, exam answer shape.";

  const prompt = `Make one short podcast lesson for a tired student.
Topic: ${topic}
Course: ${course || "not given"}
Level: ${level}. ${levelGuide}
Two voices: Kavi explains, Jordan asks and gives examples. Plain simple words. No shame words. Sweet tone.
Return ONLY JSON with this exact shape:
{
  "title": "short lesson title",
  "script": [{"who": "Kavi or Jordan", "text": "one or two short sentences"}],
  "chapters": [{"line": 0, "title": "chapter title"}],
  "keyPoints": ["short key point"],
  "quiz": [{"q": "question", "options": ["a", "b", "c"], "answer": 0, "weak": "weak part name", "explain": "plain reason", "reteach": "simpler reteach of only this part"}]
}
Rules: script 10 to 14 lines, voices alternate, first line welcomes and names the topic, last line prepares for quiz.
chapters 3 to 4, line is the script index where the chapter starts, first chapter line 0.
keyPoints 4 to 5. quiz exactly 5 questions, 3 options each, answer is index 0, 1, or 2. Vary the correct index.
Facts must be correct. If the topic is unclear, teach the most common school meaning.`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45000);
  let upstream;
  try {
    upstream = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      signal: controller.signal,
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
        temperature: 0.4,
        max_tokens: 2800,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: "You are EchoClass lesson maker. Return only valid JSON. Plain words, correct facts." },
          { role: "user", content: prompt },
        ],
      }),
    });
  } catch {
    return Response.json(
      { error: "Lesson maker took too long or could not connect. Breathe, then tap Create lesson again." },
      { status: 502 }
    );
  } finally {
    clearTimeout(timeout);
  }

  if (upstream.status === 429) {
    return Response.json(
      { error: "Lesson maker is busy right now (free limit). Wait one minute, then tap Create lesson again. The demo lesson still works." },
      { status: 429 }
    );
  }
  if (!upstream.ok) {
    return Response.json(
      { error: "Lesson maker could not finish this time. Breathe, then tap Create lesson again." },
      { status: 502 }
    );
  }

  let data;
  try {
    data = await upstream.json();
    const content = data?.choices?.[0]?.message?.content;
    const parsed = JSON.parse(content);
    const lesson = validateLesson(parsed, topic, course, level);
    if (!lesson) throw new Error("invalid lesson shape");
    return Response.json({ lesson });
  } catch {
    return Response.json(
      { error: "Lesson maker sent an unclear lesson, so we did not save it. Tap Create lesson again." },
      { status: 502 }
    );
  }
}
