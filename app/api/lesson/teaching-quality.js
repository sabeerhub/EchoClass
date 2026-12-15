// EchoClass teaching quality gate. Pure functions, no API calls.
// A lesson that fails here is not saved. The repair retry rewrites it.
// Standard (Sabeer, 14 Dec 2026): plain simple words, real life example
// first, one concept at a time, one clear exam line, short sentences,
// no filler. Quiz checks the exact concept taught. Reteach fixes only
// the weak part, in a different way.

let lastReason = "";
export function getLastValidationReason() { return lastReason; }
const fail = (reason) => { lastReason = reason; return null; };

export function clean(value, max) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

const norm = (s) => s.toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
const words = (s) => s.split(/\s+/).filter(Boolean);

// Filler and textbook padding. One hit rejects the lesson.
const FILLER = /in this lesson we will|today we will discuss|it is important to note|furthermore|moreover|in conclusion|as we have seen|delve|leverage|utilize|in the realm of|when it comes to|plays a crucial role|plays a vital role|it is worth noting|needless to say|at the end of the day|in today's world|ever evolving|game changer|unlock the power|dive into|let's dive|haha|\blol\b/;


// Split one long spoken sentence at commas into short sentences. Live model
// wrote correct OS definitions over 24 words and course died 2026-12-15.
function splitLong(text) {
  return text.split(/(?<=[.!?])\s+/).map((sentence) => {
    const cleanSentence = sentence.trim();
    if (words(cleanSentence).length <= 24) return cleanSentence;
    const end = /[.!?]$/.test(cleanSentence) ? cleanSentence.slice(-1) : ".";
    const body = cleanSentence.replace(/[.!?]+$/, "");
    const parts = body.split(/,\s+|;\s+|\s+and\s+/).map((x) => x.trim()).filter(Boolean);
    const chunks = [];
    let cur = "";
    for (const part of parts) {
      if (cur && words(cur + " " + part).length > 20) { chunks.push(cur); cur = part; }
      else cur = cur ? cur + ", " + part : part;
    }
    if (cur) chunks.push(cur);
    return chunks.map((c, i) => c.charAt(0).toUpperCase() + c.slice(1) + (i === chunks.length - 1 ? end : ".")).join(" ");
  }).join(" ");
}

export function validateAnalysis(raw) {
  if (!raw || typeof raw !== "object") return null;
  const summary = clean(raw.summary, 500);
  const list = (v, n, max) => (Array.isArray(v) ? v.slice(0, n).map((x) => clean(x, max)).filter(Boolean) : []);
  const structure = list(raw.structure, 6, 120);
  const keyConcepts = list(raw.keyConcepts, 6, 160);
  const examPoints = list(raw.examPoints, 6, 200);
  if (summary.length < 20 || keyConcepts.length < 2 || examPoints.length < 1) return null;
  return { summary, structure, keyConcepts, examPoints };
}

// One quiz question. Shared by lesson quiz and final quiz.
export function validateQuizItem(item) {
  const question = clean(item?.q, 240);
  const options = Array.isArray(item?.options) ? item.options.slice(0, 3).map((o) => clean(o, 180)) : [];
  const answer = Number(item?.answer);
  const weak = clean(item?.weak, 90);
  const explain = clean(item?.explain, 360);
  const reteach = clean(item?.reteach, 420);
  if (question.length < 12 || options.length !== 3 || options.some((o) => o.length < 2)) return fail("quiz_shape");
  if (!Number.isInteger(answer) || answer < 0 || answer > 2) return fail("quiz_answer");
  // Options must be three different choices, never lazy filler options.
  if (new Set(options.map(norm)).size !== 3) return fail("quiz_options_same");
  if (options.some((o) => /^(all|none) of the above$/i.test(o.trim()))) return null;
  // Weak part names the exact concept. Explain says why. Reteach must be
  // a real second teaching, not a copy of the explanation.
  if (weak.length < 4 || explain.length < 30 || reteach.length < 40) return fail("quiz_thin");
  if (norm(reteach) === norm(explain)) return fail("quiz_reteach_copy");
  if (FILLER.test(`${question} ${explain} ${reteach}`.toLowerCase())) return fail("quiz_filler");
  return { q: question, options, answer, weak, explain, reteach };
}

export function validateQuizList(raw, expected) {
  if (!Array.isArray(raw) || raw.length < expected) return fail("quiz_count");
  const quiz = [];
  for (const item of raw.slice(0, expected)) {
    const q = validateQuizItem(item);
    if (!q) return null;
    quiz.push(q);
  }
  // No repeated questions.
  if (new Set(quiz.map((q) => norm(q.q))).size !== quiz.length) return fail("quiz_repeated");
  return quiz;
}

export function validateLesson(raw, topic, course, level, sourceKind, minScript = 10) {
  if (!raw || typeof raw !== "object") return fail("lesson_shape");
  const title = clean(raw.title, 120) || topic;
  if (!Array.isArray(raw.script) || raw.script.length < minScript) return fail("script_count");
  const transcript = [];
  for (const line of raw.script.slice(0, minScript)) {
    const who = (line?.who === "Teacher") ? "Teacher" : line?.who === "Student" ? "Student" : null;
    const text = splitLong(clean(line?.text, 420));
    if (!who || text.length < 5) return fail("script_line");
    transcript.push({ who, text });
  }
  // Teacher teaches. Student only asks the student question.
  const teacherLines = transcript.filter((line) => line.who === "Teacher").length;
  if (transcript[0]?.who !== "Teacher" || transcript[transcript.length - 1]?.who !== "Teacher" || teacherLines <= transcript.length / 2) return fail("script_voices");
  const student = transcript.filter((line) => line.who === "Student");
  if (!student.length || student.some((line) => !line.text.includes("?"))) return fail("student_question");

  const allText = transcript.map((line) => line.text).join(" ");
  const lower = allText.toLowerCase();
  if (FILLER.test(lower)) return fail("script_filler");
  // No repeated lines. Repetition is padding, not teaching.
  if (new Set(transcript.map((line) => norm(line.text))).size !== transcript.length) return fail("script_repeated");

  // Length guard: enough teaching to learn from, short enough to finish.
  // 8 line course lesson: 90 to 300 words. Live model wrote 97 good words and was rejected 2026-12-15.
  const wordCounts = transcript.map((line) => words(line.text).length);
  const totalWords = wordCounts.reduce((a, b) => a + b, 0);
  const minWords = transcript.length <= 8 ? 90 : 120;
  const maxWords = transcript.length <= 8 ? 300 : 360;
  if (totalWords < minWords || totalWords > maxWords) return fail("script_words_" + totalWords);
  if (wordCounts.some((n) => n > 38)) return fail("script_line_long");
  // Short sentences only. Long grammar is where understanding dies.
  for (const line of transcript) {
    const sentences = line.text.split(/[.!?]+/).map((s) => s.trim()).filter(Boolean);
    if (sentences.length > 4) return fail("script_sentences");
    if (sentences.some((s) => words(s).length > 24)) return fail("sentence_long");
  }
  // Real life example first: it must appear in Teacher's first two lines,
  // before the definition work, and be labelled so the student sees it.
  const teacherFirstTwo = transcript.filter((line) => line.who === "Teacher").slice(0, 2).map((line) => line.text).join(" ");
  if (!/(for example|example:|imagine|picture|think of|when you|in real life)/i.test(teacherFirstTwo)) return fail("no_example");
  // Name the common mistake or exam trap. Students lose marks there.
  if (!/(common mistake|exam trap|trap that|trap steals|mistake:|do not confuse|students often|wrong to say|not the same as)/i.test(allText)) return fail("no_common_mistake");
  // One clear exam line the student can write in the exam hall.
  if (!/exam line:/i.test(allText)) return fail("no_exam_line");
  // Close by making the student say it back, then quiz.
  const last = transcript[transcript.length - 1].text.toLowerCase();
  if (!/(say it|tell me|your turn|quiz|recap)/.test(last)) return fail("no_close");
  // Energy is fine. Shouting is not.
  if ((allText.match(/!/g) || []).length > 3) return fail("shouting");

  if (!Array.isArray(raw.keyPoints) || raw.keyPoints.length < 2) return fail("keypoints_count");
  const keyPoints = raw.keyPoints.slice(0, 6).map((k) => clean(k, 220)).filter(Boolean);
  if (keyPoints.length < 2) return fail("keypoints_thin");
  if (new Set(keyPoints.map(norm)).size !== keyPoints.length) return fail("keypoints_repeated");
  if (!keyPoints.some((k) => /^exam line:/i.test(k))) {
    const examSentence = allText.match(/exam line:[^.!?]+[.!?]?/i)?.[0];
    if (!examSentence) return fail("keypoints_exam");
    keyPoints[keyPoints.length - 1] = clean(examSentence, 220);
  }

  const quiz = validateQuizList(raw.quiz, 5);
  if (!quiz) return null; // quiz reason already set

  let chapters = [];
  if (Array.isArray(raw.chapters)) {
    chapters = raw.chapters
      .slice(0, 5)
      .map((c) => ({ line: Number.isInteger(c?.line) ? Math.max(0, Math.min(transcript.length - 1, c.line)) : 0, title: clean(c?.title, 80) }))
      .filter((c) => c.title);
  }
  if (!chapters.length) {
    chapters = [
      { line: 0, title: "Real life example" },
      { line: Math.floor(transcript.length / 3), title: "What it means" },
      { line: Math.floor((transcript.length * 2) / 3), title: "Exam line" },
    ];
  }
  const analysis = validateAnalysis(raw.analysis);
  if (sourceKind === "PDF" && !analysis) return null;
  const idea = clean(raw.idea, 180);
  return { topic: title, ...(idea ? { idea } : {}), course: course || "My course", level, chapters, transcript, keyPoints, quiz, ...(analysis ? { analysis } : {}) };
}
