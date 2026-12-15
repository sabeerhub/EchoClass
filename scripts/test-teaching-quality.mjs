// Teaching quality gate tests. No API calls, no Groq quota used.
// Run: node scripts/test-teaching-quality.mjs
import assert from "node:assert";
import { validateLesson, validateQuizList } from "../app/api/lesson/teaching-quality.js";
import { DEMO_COURSE } from "../app/demo-course.js";

let passed = 0;
const check = (name, fn) => { fn(); passed++; console.log("ok -", name); };

// Demo lessons must pass the same gate real lessons pass.
for (const lesson of DEMO_COURSE.lessons) {
  check(`demo lesson passes gate: ${lesson.topic}`, () => {
    const raw = { title: lesson.topic, script: lesson.transcript, chapters: lesson.chapters, keyPoints: lesson.keyPoints, quiz: lesson.quiz };
    assert.ok(validateLesson(raw, lesson.topic, "Biology", "Exam", "", 8), "demo lesson rejected");
  });
}
check("demo final quiz passes gate", () => {
  assert.ok(validateQuizList(DEMO_COURSE.finalQuiz, DEMO_COURSE.finalQuiz.length));
});

const good = () => JSON.parse(JSON.stringify({
  title: DEMO_COURSE.lessons[0].topic,
  script: DEMO_COURSE.lessons[0].transcript,
  chapters: DEMO_COURSE.lessons[0].chapters,
  keyPoints: DEMO_COURSE.lessons[0].keyPoints,
  quiz: DEMO_COURSE.lessons[0].quiz,
}));
const rejects = (name, mutate) => check(name, () => {
  const raw = good(); mutate(raw);
  assert.equal(validateLesson(raw, "t", "Biology", "Exam", "", 8), null);
});

rejects("rejects filler textbook line", (r) => { r.script[3].text = "Furthermore, it is important to note this point clearly today."; });
rejects("rejects missing real example first", (r) => { r.script[0].text = "Photosynthesis is a process in green plants everywhere."; r.script[2].text = "The leaf makes food for the plant each day."; });
rejects("rejects missing exam line", (r) => {
  r.script = r.script.map((l) => ({ ...l, text: l.text.replace(/Exam line:/i, "Remember:") }));
  r.keyPoints = r.keyPoints.map((k) => k.replace(/^Exam line:/i, "Remember:"));
});
rejects("rejects missing common mistake", (r) => {
  r.script = r.script.map((l) => ({ ...l, text: l.text.replace(/common mistake:/i, "Remember:") }));
});
rejects("rejects repeated lines", (r) => { r.script[3].text = r.script[2].text; });
check("splits long sentence into short sentences", () => {
  const r = good();
  r.script[3].text = "The plant uses sunlight and water and carbon dioxide and chlorophyll and roots and leaves and air and soil minerals together every single day without stopping at all during the bright season.";
  const lesson = validateLesson(r, r.title, "Biology", "Exam", "", 8);
  assert.ok(lesson, "long sentence lesson should pass after split");
  assert.ok(lesson.transcript[3].text.includes(". "), "split should add sentence breaks");
});
rejects("rejects too short lesson", (r) => {
  r.script = r.script.map((l) => ({ ...l, text: l.who === "Student" ? "Why is that?" : "For example, a leaf. Exam line: plants make food. Say it back, then quiz." }));
});
rejects("rejects duplicate quiz options", (r) => { r.quiz[0].options[1] = r.quiz[0].options[0]; });
rejects("rejects all of the above option", (r) => { r.quiz[0].options[2] = "All of the above"; });
rejects("rejects reteach copy of explain", (r) => { r.quiz[0].reteach = r.quiz[0].explain; });
rejects("rejects thin explain", (r) => { r.quiz[0].explain = "Because yes."; });
rejects("rejects duplicate quiz questions", (r) => { r.quiz[1].q = r.quiz[0].q; });
rejects("rejects Student teaching without question", (r) => { r.script[1].text = "The plant eats the soil under it."; });

console.log(`\n${passed} teaching quality checks passed`);
