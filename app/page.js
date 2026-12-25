"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { DEMO, DEMO_COURSE } from "./demo-course";
import { amplifyReady, cloudConfirmSignUp, cloudCreateCourse, cloudCurrentUser, cloudDeleteCourse, cloudListCourses, cloudSignIn, cloudSignOut, cloudSignUp, cloudUpdateCourse } from "./amplify-client";

/* EchoClass: white minimalist Apple design, orange #FF6B00, black, white.
   References: Apple Podcasts (artwork, chapters, transcript), Duolingo
   (one question at a time, instant feedback, reteach, mastery).
   Real phase 1: browser Web Speech API voices (two voices, line by
   line), lesson creation through the server API route. No fake users. */

function Icon({ d, size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {d}
    </svg>
  );
}
const PlayIcon = ({ size = 30 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" /></svg>
);
const PauseIcon = ({ size = 30 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4.5" width="4.4" height="15" rx="1.2" /><rect x="13.6" y="4.5" width="4.4" height="15" rx="1.2" /></svg>
);

export default function Home() {
  const [view, setView] = useState("home"); // home | login | signup | app | course | player | quiz | reteach | mastery
  const [lesson, setLesson] = useState(DEMO);
  const [saved, setSaved] = useState([]);
  const [courses, setCourses] = useState([]);
  const [activeCourse, setActiveCourse] = useState(DEMO_COURSE);
  const [activeLessonIndex, setActiveLessonIndex] = useState(0);
  const [quizContext, setQuizContext] = useState("lesson"); // lesson | final
  const [progress, setProgress] = useState({}); // courseId -> {completed:{lessonId:{mastery}}, final:{mastery}}
  const [form, setForm] = useState({ topic: "", course: "", level: "Exam" });
  const [formError, setFormError] = useState("");
  const [handout, setHandout] = useState(null); // {name, kind, text} extracted on this phone
  const [reading, setReading] = useState(null); // {label, pct} while extracting
  const [handoutError, setHandoutError] = useState("");
  const fileInputRef = useRef(null);
  const [authNote, setAuthNote] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [authErrors, setAuthErrors] = useState({});
  const [forgotNote, setForgotNote] = useState("");
  const [confirmEmail, setConfirmEmail] = useState("");
  const [authed, setAuthed] = useState(false); // demo auth only, no password stored
  const [user, setUser] = useState(null); // {name, email} session, saved on this phone only
  const firstName = (user?.name || "").trim().split(/\s+/)[0] || "";
  const userInitial = (firstName[0] || user?.email?.[0] || "E").toUpperCase();
  const startSession = (name, email) => {
    const cleanName = (name || "").trim() || email.split("@")[0].replace(/[._-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    const session = { name: cleanName, email };
    setUser(session); setAuthed(true);
    try { localStorage.setItem("echoclass-session-v1", JSON.stringify(session)); } catch {}
  };
  const endSession = () => {
    if (amplifyReady) cloudSignOut().catch(() => {});
    setUser(null); setAuthed(false);
    try { localStorage.removeItem("echoclass-session-v1"); } catch {}
  };
  const [navOpen, setNavOpen] = useState(false); // mobile nav sheet
  const navToggleRef = useRef(null);
  const navCloseRef = useRef(null);
  const closeNav = (restoreFocus = false) => {
    setNavOpen(false);
    if (restoreFocus) navToggleRef.current?.focus();
  };
  useEffect(() => {
    if (!navOpen) return;
    navCloseRef.current?.focus();
    document.body.style.overflow = "hidden";
    const onKey = (e) => { if (e.key === "Escape") closeNav(true); };
    document.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = ""; document.removeEventListener("keydown", onKey); };
  }, [navOpen]);
  const requireAuth = () => { if (authed) { setView("app"); } else { setAuthNote(""); setView("signup"); } window.scrollTo({ top: 0 }); };

  // player: real browser voices, line by line (Web Speech API)
  const [voiceState, setVoiceState] = useState("idle"); // idle | playing | paused
  const [currentLine, setCurrentLine] = useState(0);
  const [speed, setSpeed] = useState(0.92);
  const [ended, setEnded] = useState(false);
  const [voiceNote, setVoiceNote] = useState("");
  const voiceRef = useRef({ line: 0, speed: 0.92, active: false, audio: null, token: 0, cache: new Map() });
  const [creating, setCreating] = useState(false);
  const [retryWait, setRetryWait] = useState(0); // seconds until auto-retry
  const [createAttempt, setCreateAttempt] = useState(0);
  const createAbortRef = useRef(false);
  // Lesson 1 first: later lessons prepare paced in the background while
  // the student learns. prep = {courseId, step, wait, failed} or null.
  const [prep, setPrep] = useState(null);
  const prepCancelRef = useRef({}); // courseId -> true stops its loop
  const [storageNote, setStorageNote] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  // quiz
  const [qi, setQi] = useState(0);
  const [picked, setPicked] = useState(null);
  const [confidence, setConfidence] = useState(null);
  const [checked, setChecked] = useState(false);
  const [answers, setAnswers] = useState([]); // {picked, correct, confidence}
  const [reteachPicks, setReteachPicks] = useState({}); // quiz index -> picked
  const [reteachDone, setReteachDone] = useState({}); // quiz index -> correct bool
  const [reteachStep, setReteachStep] = useState(0); // one weak part at a time

  useEffect(() => {
    try {
      const raw = localStorage.getItem("echoclass-lessons-v1");
      if (raw) setSaved(JSON.parse(raw));
      const rawCourses = localStorage.getItem("echoclass-courses-v1");
      if (rawCourses) setCourses(JSON.parse(rawCourses));
      const rawProgress = localStorage.getItem("echoclass-course-progress-v1");
      if (rawProgress) setProgress(JSON.parse(rawProgress));
      const rawSession = localStorage.getItem("echoclass-session-v1");
      if (rawSession) { const session = JSON.parse(rawSession); if (session?.email) { setUser(session); setAuthed(true); } }
    } catch {}
    if (amplifyReady) {
      cloudCurrentUser().then(async (cloudUser) => {
        if (!cloudUser) return;
        setUser(cloudUser); setAuthed(true);
        try {
          const cloudCourses = await cloudListCourses();
          if (cloudCourses?.length) setCourses((prev) => {
            const merged = mergeCourseRecords(cloudCourses, prev);
            try { localStorage.setItem("echoclass-courses-v1", JSON.stringify(merged)); } catch {}
            return merged;
          });
        } catch {}
      }).catch(() => {});
    }
  }, []);

  // Cloud and phone copies of one course: keep the copy with more
  // finished lessons, so preparing work is never lost on a refresh.
  const mergeCourseRecords = (cloud, local) => {
    const byId = new Map();
    for (const record of [...local, ...cloud]) {
      const old = byId.get(record.id);
      const score = (r) => (r.courseData?.lessons?.length || 0) * 2 + (r.courseData?.finalQuiz?.length ? 1 : 0);
      if (!old || score(record) >= score(old)) byId.set(record.id, { ...old, ...record, cloudId: record.cloudId || old?.cloudId });
    }
    return [...byId.values()];
  };
  const persist = (list) => {
    setSaved(list);
    try { localStorage.setItem("echoclass-lessons-v1", JSON.stringify(list)); } catch {}
  };
  const persistCourses = (list) => {
    setCourses(list);
    try { localStorage.setItem("echoclass-courses-v1", JSON.stringify(list)); setStorageNote(""); }
    catch { setStorageNote("This phone could not save the course (storage full). It works now, but may not be here after you close the app. Delete an old course to free space."); }
  };
  const persistProgress = (next) => {
    setProgress(next);
    try { localStorage.setItem("echoclass-course-progress-v1", JSON.stringify(next)); }
    catch { setStorageNote("This phone could not save your progress (storage full). Delete an old course to free space."); }
  };
  const courseProgress = (course) => progress[course?.id] || { completed: {}, final: null };
  // 100% mastery only: a lesson counts as done, and unlocks the next
  // lesson, only when every weak part has been fixed after reteach.
  const lessonMastered = (course, lessonId) => courseProgress(course).completed?.[lessonId]?.mastery === 100;
  const masteredCount = (course) => course.lessons.filter((l) => lessonMastered(course, l.id)).length;
  const targetLessons = (course) => course?.targetLessons || course?.lessons?.length || 0;
  const lessonUnlocked = (course, index) => {
    if (index >= course.lessons.length) return false; // still preparing
    if (index === 0) return true;
    return lessonMastered(course, course.lessons[index - 1].id);
  };
  const openCourse = (course) => {
    stopVoice();
    setActiveCourse(course);
    setView("course");
    window.scrollTo({ top: 0 });
  };
  const openCourseLesson = (course, index) => {
    if (!lessonUnlocked(course, index)) return;
    setActiveCourse(course);
    setActiveLessonIndex(index);
    setQuizContext("lesson");
    openLesson(course.lessons[index]);
  };

  const pickVoices = () => {
    const all = window.speechSynthesis?.getVoices() || [];
    const en = all.filter((v) => /^en/i.test(v.lang));
    const pool = en.length ? en : all;
    const female = pool.find((v) => /female|zira|samantha|aria|jenny|google uk english female/i.test(v.name));
    // Word-boundary male: plain /male/ also matches "Female" and would
    // keep teacher and question voices distinct.
    const male = pool.find((v) => v !== female && /\bmale\b|david|daniel|christopher|google uk english male/i.test(v.name));
    const teacher = female || pool[0] || null;
    const student = male || pool.find((v) => v !== teacher) || teacher;
    return { student, teacher };
  };

  const fetchLineAudio = async (line) => {
    const who = line.who === "Student" ? "Student" : "Teacher";
    const cacheKey = who + "|" + line.text;
    if (voiceRef.current.cache.has(cacheKey)) return voiceRef.current.cache.get(cacheKey);
    const res = await fetch("/api/voice", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: line.text, who }) });
    if (!res.ok) throw new Error("voice");
    const url = URL.createObjectURL(await res.blob());
    voiceRef.current.cache.set(cacheKey, url);
    return url;
  };

  const speakBrowserLine = (index, token) => {
    const lines = lesson.transcript;
    const line = lines[index];
    if (!("speechSynthesis" in window)) { setVoiceNote("Voice is not supported on this browser. Read the transcript, then answer the quiz."); setVoiceState("idle"); voiceRef.current.active = false; return; }
    const utter = new SpeechSynthesisUtterance(line.text);
    const voices = pickVoices();
    const isTeacher = line.who !== "Student";
    utter.voice = isTeacher ? voices.teacher : voices.student;
    utter.pitch = isTeacher ? 0.9 : 0.85;
    utter.rate = voiceRef.current.speed * (isTeacher ? 1 : 1 / 0.95);
    utter.onend = () => { if (voiceRef.current.active && voiceRef.current.token === token && voiceRef.current.line === index) speakLine(index + 1); };
    utter.onerror = (e) => { if (e.error === "canceled" || e.error === "interrupted") return; if (voiceRef.current.active && voiceRef.current.token === token) speakLine(index + 1); };
    window.speechSynthesis.speak(utter);
    setVoiceState("playing");
  };

  const speakLine = async (index) => {
    const lines = lesson.transcript;
    if (index >= lines.length) { voiceRef.current.active = false; setVoiceState("idle"); setEnded(true); setCurrentLine(lines.length - 1); return; }
    const token = ++voiceRef.current.token;
    voiceRef.current.line = index; voiceRef.current.active = true;
    setCurrentLine(index); setEnded(false); setVoiceState("playing");
    const line = lines[index];
    try {
      const url = await fetchLineAudio(line);
      if (!voiceRef.current.active || voiceRef.current.token !== token) return;
      if (lines[index + 1]) fetchLineAudio(lines[index + 1]).catch(() => {});
      const audio = new Audio(url);
      audio.playbackRate = voiceRef.current.speed;
      voiceRef.current.audio = audio;
      audio.onended = () => { if (voiceRef.current.active && voiceRef.current.token === token && voiceRef.current.line === index) speakLine(index + 1); };
      audio.onerror = () => { if (voiceRef.current.active && voiceRef.current.token === token) speakBrowserLine(index, token); };
      await audio.play();
    } catch {
      if (voiceRef.current.active && voiceRef.current.token === token) speakBrowserLine(index, token);
    }
  };

  const playVoice = (fromLine) => {
    voiceRef.current.token++;
    if (voiceRef.current.audio) { voiceRef.current.audio.pause(); voiceRef.current.audio = null; }
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setVoiceNote("");
    // Small delay lets cancel settle before speaking (Chrome quirk).
    setTimeout(() => speakLine(fromLine), 60);
  };

  const togglePlay = () => {
    if (voiceState === "playing") { voiceRef.current.audio?.pause(); window.speechSynthesis?.pause(); setVoiceState("paused"); return; }
    if (voiceState === "paused") { if (voiceRef.current.audio) voiceRef.current.audio.play().catch(() => {}); else window.speechSynthesis?.resume(); setVoiceState("playing"); return; }
    playVoice(ended ? 0 : currentLine);
  };

  const stopVoice = () => {
    voiceRef.current.active = false; voiceRef.current.token++;
    if (voiceRef.current.audio) { voiceRef.current.audio.pause(); voiceRef.current.audio = null; }
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setVoiceState("idle");
  };

  const seekLine = (index) => {
    const next = Math.max(0, Math.min(lesson.transcript.length - 1, index));
    setCurrentLine(next); setEnded(false);
    if (voiceState === "playing") playVoice(next);
    else if (voiceState === "paused") stopVoice(); // paused seek must not auto-play or resume the old line
  };

  const changeSpeed = (sp) => {
    setSpeed(sp); voiceRef.current.speed = sp;
    if (voiceState === "playing") playVoice(currentLine);
    else if (voiceState === "paused") stopVoice();
  };

  // Stop voice when leaving the player or unmounting.
  useEffect(() => {
    if (view !== "player") stopVoice();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view]);
  useEffect(() => () => { voiceRef.current.active = false; if ("speechSynthesis" in window) window.speechSynthesis.cancel(); }, []);
  // Load voice list early so two voices are ready.
  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.getVoices();
    const onVoices = () => window.speechSynthesis.getVoices();
    window.speechSynthesis.addEventListener?.("voiceschanged", onVoices);
    return () => window.speechSynthesis.removeEventListener?.("voiceschanged", onVoices);
  }, []);

  useEffect(() => {
    if (view !== "player") return;
    const el = document.querySelector(`[data-transcript-line="${currentLine}"]`);
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
  }, [currentLine, view]);

  const activeChapter = useMemo(() => {
    let idx = 0;
    lesson.chapters.forEach((c, i) => { if (currentLine >= c.line) idx = i; });
    return idx;
  }, [currentLine, lesson]);

  const openLesson = (l) => {
    stopVoice();
    setLesson(l);
    setCurrentLine(0); voiceRef.current.line = 0;
    setEnded(false); setVoiceNote("");
    setView("player");
    window.scrollTo({ top: 0 });
  };

  const MAX_HANDOUT_BYTES = 10 * 1024 * 1024;
  const readHandout = async (file) => {
    setHandoutError(""); setHandout(null);
    if (!file) return;
    if (file.size > MAX_HANDOUT_BYTES) {
      setHandoutError("That file is too large. Keep it under 10 MB, or take a clear photo of one page.");
      return;
    }
    const name = file.name || "handout";
    const ext = name.split(".").pop()?.toLowerCase() || "";
    const isPdf = file.type === "application/pdf" || ext === "pdf";
    const isPptx = ext === "pptx" || file.type === "application/vnd.openxmlformats-officedocument.presentationml.presentation";
    const isDocx = ext === "docx" || file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    if (ext === "doc" || ext === "ppt") {
      setHandoutError("That is an old " + ext.toUpperCase() + " file. Please save it as " + (ext === "doc" ? "DOCX or PDF" : "PPTX or PDF") + " first, then add it again. Or take a clear photo of one page.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    const isTxt = file.type === "text/plain" || ext === "txt" || ext === "md";
    const isImage = file.type.startsWith("image/") || ["jpg", "jpeg", "png", "webp"].includes(ext);
    if (!isPdf && !isPptx && !isDocx && !isTxt && !isImage) {
      setHandoutError("That file type is not supported yet. Use a PDF, PPTX, DOCX, photo, or text file.");
      return;
    }
    let pdfPages = 0;
    let scannedPages = 0;
    try {
      let text = "";
      if (isTxt) {
        setReading({ label: "Analyzing your handout…", pct: 50 });
        text = await file.text();
      } else if (isPdf) {
        setReading({ label: "Analyzing your handout…", pct: 5 });
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
        const data = new Uint8Array(await file.arrayBuffer());
        const pdf = await pdfjs.getDocument({ data }).promise;
        pdfPages = pdf.numPages;
        const pages = [];
        for (let p = 1; p <= pdf.numPages; p++) {
          setReading({ label: "Analyzing your handout…", pct: Math.round((p / pdf.numPages) * 100) });
          const page = await pdf.getPage(p);
          const content = await page.getTextContent();
          const pageText = content.items.map((item) => item.str).join(" ").trim();
          if (pageText.length < 20) scannedPages += 1;
          pages.push(`[Page ${p}]\n${pageText}`);
          if (pages.join("").length > 32000) break; // course maker reads 30k chars; do not grind a 300-page PDF on a phone
        }
        text = pages.join("\n\n");
      } else if (isPptx || isDocx) {
        setReading({ label: "Analyzing your handout…", pct: 10 });
        const JSZip = (await import("jszip")).default;
        const zip = await JSZip.loadAsync(file);
        const xmlText = (xml) => {
          const doc = new DOMParser().parseFromString(xml, "text/xml");
          return [...doc.getElementsByTagName("a:t"), ...doc.getElementsByTagName("w:t")]
            .map((n) => n.textContent).join(" ").replace(/\s+/g, " ").trim();
        };
        const totalUncompressedAll = Object.values(zip.files).reduce((a, f) => a + (f._data?.uncompressedSize || 0), 0);
        if (totalUncompressedAll > 50 * 1024 * 1024) throw new Error("zip too large inside");
        if (isPptx) {
          const totalUncompressed = Object.values(zip.files).reduce((a, f) => a + (f._data?.uncompressedSize || 0), 0);
          if (totalUncompressed > 50 * 1024 * 1024) throw new Error("zip too large inside");
          const slideNames = Object.keys(zip.files)
            .filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n))
            .sort((a, b) => Number(a.match(/slide(\d+)/)[1]) - Number(b.match(/slide(\d+)/)[1]));
          if (!slideNames.length) throw new Error("no slides");
          pdfPages = slideNames.length;
          const parts = [];
          for (let i = 0; i < slideNames.length; i++) {
            setReading({ label: "Analyzing your handout…", pct: Math.round(((i + 1) / slideNames.length) * 100) });
            const slideXml = await zip.file(slideNames[i]).async("string");
            const slideText = xmlText(slideXml);
            if (slideText.length < 20) scannedPages += 1;
            let part = "[Slide " + (i + 1) + "]\n" + slideText;
            const noteName = "ppt/notesSlides/notesSlide" + (i + 1) + ".xml";
            if (zip.file(noteName)) {
              const notes = xmlText(await zip.file(noteName).async("string"));
              if (notes) part += "\nSpeaker notes: " + notes;
            }
            parts.push(part);
          }
          text = parts.join("\n\n");
        } else {
          const docFile = zip.file("word/document.xml");
          if (!docFile) throw new Error("no document");
          const xml = await docFile.async("string");
          const doc = new DOMParser().parseFromString(xml, "text/xml");
          const paragraphs = [...doc.getElementsByTagName("w:p")]
            .map((para) => [...para.getElementsByTagName("w:t")].map((n) => n.textContent).join(""))
            .map((t) => t.trim()).filter(Boolean);
          text = paragraphs.length ? paragraphs.join("\n") : xmlText(xml);
          setReading({ label: "Analyzing your handout…", pct: 100 });
        }
      } else {
        setReading({ label: "Analyzing your handout…", pct: 5 });
        const { createWorker } = await import("tesseract.js");
        const worker = await createWorker("eng", 1, {
          workerPath: "/tesseract/worker.min.js",
          corePath: "/tesseract",
          langPath: "/tesseract/lang",
          gzip: true,
          logger: (m) => {
            if (m.status === "recognizing text") {
              setReading({ label: "Analyzing your handout…", pct: Math.max(5, Math.round(m.progress * 100)) });
            }
          },
        });
        try {
          const result = await worker.recognize(file);
          text = result?.data?.text || "";
        } finally {
          await worker.terminate();
        }
      }
      const cleaned = text.replace(/\s+\n/g, "\n").trim();
      const realChars = cleaned.replace(/\[Page \d+\]/g, "").trim().length;
      if (realChars < 40) {
        setHandoutError(isPptx || isDocx
          ? "We could not read enough words from that file. It may be mostly pictures. Try the PDF version, or take a clear photo of one page."
          : isImage
          ? "We could not read enough words from that photo. Try brighter light, hold the phone straight, or type your course name below."
          : isPdf
            ? "This PDF looks scanned: its pages are pictures with no readable text inside, so we cannot analyze it yet. Take a clear photo of one page and upload the photo instead, or type your course name below."
            : "We could not read enough text from that file. Try another file, or type your course name below.");
        return;
      }
      setHandout({ name, kind: isPdf ? "PDF" : isPptx ? "PPTX" : isDocx ? "DOCX" : isTxt ? "Text" : "Photo", text: cleaned.slice(0, 30000), pages: pdfPages, scannedPages });
    } catch {
      setHandoutError(isPdf
        ? "That PDF could not be opened here. It may be locked with a password or damaged. Try another PDF, a photo of one page, or type your course name below."
        : "That file could not be read here. Try another photo or PDF, or type your course name below.");
    } finally {
      setReading(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  // Save one course record to this phone, replacing any older copy.
  // Reads storage fresh so the background loop never uses a stale list.
  const upsertCourseRecord = (record) => {
    let list = [];
    try { list = JSON.parse(localStorage.getItem("echoclass-courses-v1") || "[]"); } catch {}
    const next = [record, ...list.filter((c) => c.id !== record.id)];
    persistCourses(next);
    setActiveCourse((prev) => (prev?.id === record.id ? record.courseData : prev));
    return record;
  };

  const syncCourseCloud = async (record) => {
    if (!amplifyReady) return record;
    try {
      if (record.cloudId) {
        await cloudUpdateCourse(record.cloudId, record);
      } else {
        const created = await cloudCreateCourse(record);
        if (created?.id) {
          record = { ...record, cloudId: created.id };
          upsertCourseRecord(record);
        }
      }
    } catch {
      setStorageNote("Course saved on this phone. Cloud save failed this time, check your connection.");
    }
    return record;
  };

  // One generation step (one lesson, or the final quiz) with patient
  // retries on the free limit. rest(seconds) shows the countdown and
  // returns false when the student stopped or deleted the course.
  const fetchCourseStep = async (basePayload, step, prevTitles, rest) => {
    // Free-limit rests and quality retries count separately: a lesson
    // that needed both must not run out of tries early (live test
    // 2026-12-25 failed Lesson 3 exactly that way).
    let limitRests = 0;
    let qualityRetries = 0;
    for (let attempt = 1; attempt <= 16; attempt++) {
      let res, data;
      try {
        res = await fetch("/api/lesson", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...basePayload, step, prevTitles }) });
        data = await res.json().catch(() => ({}));
      } catch {
        qualityRetries++;
        if (qualityRetries >= 3) return { error: "No connection to the course maker. Check your data, then tap Continue making." };
        if (!(await rest(10))) return { stopped: true };
        continue;
      }
      if (res.ok && data.lesson) return { lesson: data.lesson, title: data.title, analysis: data.analysis };
      if (res.ok && data.finalQuiz) return { finalQuiz: data.finalQuiz };
      if (res.status === 429 && limitRests < 8) {
        limitRests++;
        if (!(await rest(Math.min(90, Math.max(30, Number(data.retryAfter) || 30))))) return { stopped: true };
      } else if (res.status === 502 && qualityRetries < 6) {
        // A quality retry already burned several model calls, so rest
        // longer before trying again to stay under the free limit.
        qualityRetries++;
        if (!(await rest(25))) return { stopped: true };
      } else {
        return { error: data.error || "Course maker could not finish this lesson. Tap Continue making to resume." };
      }
    }
    return { error: "The free limit is still full. Finished lessons are saved. Tap Continue making in a few minutes." };
  };

  // Prepare the remaining lessons one by one, paced under the free
  // limit (about 8,000 tokens a minute), while the student learns
  // Lesson 1. Every finished lesson is saved at once, phone and cloud.
  const prepareRest = async (record) => {
    const courseId = record.id;
    prepCancelRef.current[courseId] = false;
    const cancelled = () => prepCancelRef.current[courseId];
    const rest = async (seconds, step) => {
      for (let left = seconds; left > 0; left--) {
        if (cancelled()) return false;
        setPrep({ courseId, step, wait: left, failed: false });
        await new Promise((r) => setTimeout(r, 1000));
      }
      return !cancelled();
    };
    let current = record;
    const target = targetLessons(current.courseData);
    for (let step = current.courseData.lessons.length + 1; step <= target + 1; step++) {
      if (cancelled()) { setPrep(null); return; }
      setPrep({ courseId, step, wait: 0, failed: false });
      // Pace: rest before each new lesson so a big course stays under
      // the free per-minute limit instead of hitting it mid-course.
      if (!(await rest(35, step))) { setPrep(null); return; }
      setPrep({ courseId, step, wait: 0, failed: false });
      const result = await fetchCourseStep(
        current.courseData.generation, step,
        current.courseData.lessons.map((l) => l.topic),
        (seconds) => rest(seconds, step),
      );
      if (result.stopped || cancelled()) { setPrep(null); return; }
      if (result.error) {
        const failedData = { ...current.courseData, preparing: false, prepFailed: true };
        current = upsertCourseRecord({ ...current, courseData: failedData });
        current = await syncCourseCloud(current);
        setPrep({ courseId, step, wait: 0, failed: true, error: result.error });
        return;
      }
      const lessons = result.lesson
        ? [...current.courseData.lessons, { ...result.lesson, id: courseId + "-lesson-" + step }]
        : current.courseData.lessons;
      const finished = step === target + 1 || Boolean(result.finalQuiz);
      const nextData = {
        ...current.courseData,
        targetLessons: finished ? lessons.length : target,
        lessons,
        finalQuiz: result.finalQuiz || current.courseData.finalQuiz || null,
        preparing: !finished,
        prepFailed: false,
      };
      if (finished) delete nextData.generation; // handout words no longer needed
      current = upsertCourseRecord({ ...current, courseData: nextData });
      current = await syncCourseCloud(current);
      if (finished) break;
    }
    setPrep(null);
  };

  const continuePreparing = (course) => {
    const record = courses.find((c) => c.id === course.id);
    if (!record?.courseData?.generation) return;
    const resumed = upsertCourseRecord({ ...record, courseData: { ...record.courseData, preparing: true, prepFailed: false } });
    prepareRest(resumed).catch(() => setPrep({ courseId: course.id, step: 0, wait: 0, failed: true, error: "Course maker stopped. Tap Continue making to resume." }));
  };

  const createLesson = async (e) => {
    e.preventDefault();
    if (creating || reading) return;
    const sourceText = handout?.text?.trim() || "";
    if (!sourceText && !form.course.trim()) { setFormError("Add your handout first: PDF, PPTX, DOCX, or photo. No handout? Type your course name below. Topic is optional."); return; }
    if (sourceText && sourceText.length < 40) { setFormError("That handout text is too short. Add more text, or type your course name below."); return; }
    setFormError(""); setCreating(true); createAbortRef.current = false;
    const basePayload = {
      mode: "course",
      topic: form.topic.trim(),
      course: form.course.trim(),
      level: form.level,
      ...(sourceText ? { sourceText: sourceText.slice(0, 30000), sourceKind: handout.kind, sourceName: handout.name, sourcePages: handout.pages || 0 } : {}),
    };
    const lessonCount = !sourceText ? (form.topic.trim() ? 3 : 12) : sourceText.length > 12000 || (handout.pages || 0) > 12 ? 12 : sourceText.length > 4000 || (handout.pages || 0) > 3 ? 6 : 3;
    const rest = async (seconds) => {
      for (let left = seconds; left > 0; left--) {
        if (createAbortRef.current) return false;
        setRetryWait(left);
        await new Promise((r) => setTimeout(r, 1000));
      }
      setRetryWait(0);
      return true;
    };
    try {
      // Lesson 1 first: make only Lesson 1, open it at once, and let
      // the rest prepare paced in the background while you learn.
      setCreateAttempt(1);
      const first = await fetchCourseStep(basePayload, 1, [], rest);
      if (first.stopped || createAbortRef.current) return;
      if (first.error || !first.lesson) { setFormError(first.error || "Course maker could not finish. Breathe, then tap Create course again."); return; }
      const stamp = Date.now();
      const title = first.title || form.course.trim() || "My handout course";
      const courseData = {
        title, course: form.course.trim() || title, level: form.level,
        id: "course-" + stamp, demo: false,
        targetLessons: lessonCount, preparing: true, prepFailed: false,
        generation: basePayload,
        finalQuiz: null,
        ...(first.analysis ? { analysis: first.analysis } : {}),
        lessons: [{ ...first.lesson, id: "course-" + stamp + "-lesson-1" }],
      };
      let record = { id: courseData.id, title, course: courseData.course, level: form.level, createdAt: stamp, courseData };
      record = upsertCourseRecord(record);
      record = await syncCourseCloud(record);
      openCourse(record.courseData);
      prepareRest(record).catch(() => setPrep({ courseId: record.id, step: 2, wait: 0, failed: true, error: "Course maker stopped. Tap Continue making to resume." }));
    } finally {
      setCreating(false); setRetryWait(0); setCreateAttempt(0);
    }
  };

  const startQuiz = () => {
    stopVoice();
    setQuizContext("lesson");
    setQi(0); setPicked(null); setConfidence(null); setChecked(false);
    setAnswers([]); setReteachPicks({}); setReteachDone({}); setReteachStep(0);
    setView("quiz");
    window.scrollTo({ top: 0 });
  };

  const question = lesson.quiz[qi];
  const isCorrect = picked === question?.answer;

  const checkAnswer = () => {
    if (picked === null || confidence === null) return;
    setChecked(true);
    setAnswers((a) => [...a, { picked, correct: isCorrect, confidence }]);
  };

  const nextQuestion = () => {
    if (qi + 1 < lesson.quiz.length) {
      setQi(qi + 1); setPicked(null); setConfidence(null); setChecked(false);
    } else {
      if (answers.some((a) => !a.correct)) setView("reteach");
      else finishMastery();
    }
    window.scrollTo({ top: 0 });
  };

  const firstScore = answers.filter((a) => a.correct).length;
  const fixedCount = Object.values(reteachDone).filter(Boolean).length;
  const masteryBefore = Math.round((firstScore / lesson.quiz.length) * 100);
  const masteryAfter = Math.round(((firstScore + fixedCount) / lesson.quiz.length) * 100);
  const weakIndexes = answers.map((a, i) => (!a.correct ? i : -1)).filter((i) => i >= 0);

  const passed = masteryAfter === 100; // any first score -> reteach weak parts -> 100% unlocks next
  const finishMastery = () => {
    persist(saved.map((s) => (s.id === lesson.id ? { ...s, mastery: masteryAfter } : s)));
    const current = courseProgress(activeCourse);
    if (quizContext === "final" && passed) {
      persistProgress({ ...progress, [activeCourse.id]: { ...current, final: { mastery: masteryAfter, passedAt: Date.now() } } });
    } else if (passed) {
      persistProgress({
        ...progress,
        [activeCourse.id]: {
          ...current,
          completed: { ...(current.completed || {}), [lesson.id]: { mastery: masteryAfter, passedAt: Date.now() } },
        },
      });
    }
    setView("mastery");
    window.scrollTo({ top: 0 });
  };
  const startFinalQuiz = () => {
    if (!activeCourse.finalQuiz?.length) return; // still preparing
    stopVoice();
    setQuizContext("final");
    setLesson({
      id: activeCourse.id + "-final",
      topic: "Final exam quiz",
      course: activeCourse.course,
      level: activeCourse.level,
      chapters: [],
      transcript: [],
      keyPoints: [],
      quiz: activeCourse.finalQuiz,
    });
    setQi(0); setPicked(null); setConfidence(null); setChecked(false);
    setAnswers([]); setReteachPicks({}); setReteachDone({}); setReteachStep(0);
    setView("quiz");
    window.scrollTo({ top: 0 });
  };

  const deleteSaved = (id) => persist(saved.filter((s) => s.id !== id));

  const stepIndex = view === "player" ? 0 : view === "quiz" ? 1 : 2;

  return (
    <main>
      <a className="skip" href="#main">Skip to content</a>
      <header className="topbar">
        <button className="brand" onClick={() => setView("home")} aria-label="EchoClass home">
          <img src="/logo-icon.svg" alt="" width="38" height="38" />
          <span>EchoClass</span>
        </button>
        <nav className="topnav" aria-label="Main">
          {authed ? null : (<>
            <a href="#features" onClick={() => setView("home")}>Features</a>
            <a href="#how" onClick={() => setView("home")}>How it works</a>
            <a href="#faq" onClick={() => setView("home")}>FAQ</a>
          </>)}
        </nav>
        <div className="auth-actions">
          {authed ? (<>
            <span className="user-chip" aria-label={`Logged in as ${user?.name || ""}`}>
              <span className="user-avatar" aria-hidden="true">{userInitial}</span>
              <span className="user-name">{firstName}</span>
            </span>
            <Button variant="secondary" className="h-11 rounded-full px-5 text-[15px] font-semibold shadow-none" onClick={() => { setView("app"); setTimeout(() => document.getElementById("lessons")?.scrollIntoView({ behavior: "smooth" }), 50); }}>My courses</Button>
            <Button className="h-11 rounded-full px-5 text-[15px] font-semibold text-black shadow-none" onClick={() => { endSession(); setView("home"); }}>Log out</Button>
          </>) : (<>
            <Button variant="secondary" className="h-11 rounded-full px-5 text-[15px] font-semibold shadow-none" onClick={() => { setAuthNote(""); setView("login"); }}>Log in</Button>
            <Button className="h-11 rounded-full px-5 text-[15px] font-semibold text-black shadow-none" onClick={() => { setAuthNote(""); setView("signup"); }}>Sign up</Button>
          </>)}
        </div>
        <button ref={navToggleRef} className="nav-toggle" type="button" aria-label="Open menu" aria-expanded={navOpen} aria-controls="mobile-nav" onClick={() => setNavOpen(true)}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
        </button>
        {navOpen && (<>
          <button className="nav-scrim" type="button" tabIndex={-1} aria-hidden="true" onClick={() => closeNav(true)} />
          <nav id="mobile-nav" className="mobile-nav" aria-label="Mobile"
            onKeyDown={(e) => {
              if (e.key !== "Tab") return;
              const items = [...e.currentTarget.querySelectorAll("a,button")].filter((el) => !el.disabled);
              const first = items[0], last = items[items.length - 1];
              if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
              else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
            }}>
            <div className="mobile-nav-head">
              {authed ? (
                <span className="user-chip">
                  <span className="user-avatar" aria-hidden="true">{userInitial}</span>
                  <span className="user-name">{user?.name}</span>
                </span>
              ) : <span>Menu</span>}
              <button ref={navCloseRef} className="nav-close" type="button" aria-label="Close menu" onClick={() => closeNav(true)}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            </div>
            {authed ? (<>
              <a href="#create" onClick={() => { setView("app"); closeNav(); }}>Create course</a>
              <a href="#lessons" onClick={() => { setView("app"); closeNav(); }}>My courses</a>
            </>) : (<>
              <a href="#features" onClick={() => { setView("home"); closeNav(); }}>Features</a>
              <a href="#how" onClick={() => { setView("home"); closeNav(); }}>How it works</a>
              <a href="#faq" onClick={() => { setView("home"); closeNav(); }}>FAQ</a>
            </>)}
            <button type="button" onClick={() => { closeNav(); openCourse(DEMO_COURSE); }}>Demo course</button>
            <div className="mobile-nav-auth">
              {authed ? (<>
                <Button variant="secondary" className="h-[52px] w-full rounded-full text-[16px] font-semibold shadow-none" onClick={() => { closeNav(); setView("app"); }}>My courses</Button>
                <Button className="h-[52px] w-full rounded-full text-[16px] font-semibold text-black shadow-none" onClick={() => { closeNav(); endSession(); setView("home"); }}>Log out</Button>
              </>) : (<>
                <Button variant="secondary" className="h-[52px] w-full rounded-full text-[16px] font-semibold shadow-none" onClick={() => { closeNav(); setAuthNote(""); setView("login"); window.scrollTo({ top: 0 }); }}>Log in</Button>
                <Button className="h-[52px] w-full rounded-full text-[16px] font-semibold text-black shadow-none" onClick={() => { closeNav(); setAuthNote(""); setView("signup"); window.scrollTo({ top: 0 }); }}>Sign up</Button>
              </>)}
            </div>
          </nav>
        </>)}
      </header>

      <div id="main" tabIndex={-1}>
      {storageNote && <p className="auth-note wrap" role="alert">{storageNote}</p>}

      {(view === "login" || view === "signup") && (
        <section className="wrap auth-shell" aria-label={view === "login" ? "Log in" : "Sign up"}>
          <button className="back-btn" onClick={() => setView("home")}><Icon d={<path d="m14 6-6 6 6 6" />} size={20} /> Back to home</button>
          <div className="auth-card">
            <img className="auth-logo" src="/logo-icon.svg" alt="EchoClass logo" width="56" height="56" />
            <h1 className="auth-title">{view === "login" ? "Welcome back." : "Create your account."}</h1>
            <p className="lead-small">{view === "login" ? "Log in to create courses and open My courses." : "Start learning. Add your handout, master lesson by lesson."}</p>
            <form className="auth-form" noValidate onSubmit={async (e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              const email = String(fd.get("email") || "").trim();
              const password = String(fd.get("password") || "");
              const name = String(fd.get("name") || "").trim();
              const errs = {};
              if (view === "signup" && !name) errs.name = "Name is required.";
              if (!email) errs.email = "Email is required.";
              else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = "That email does not look complete. Example: you@example.com";
              if (!password) errs.password = "Password is required.";
              else if (password.length < 6) errs.password = "Password must be at least 6 characters.";
              setAuthErrors(errs);
              if (Object.keys(errs).length) {
                const firstBad = errs.name ? "auth-name" : errs.email ? "auth-email" : "auth-password";
                setTimeout(() => document.getElementById(firstBad)?.focus(), 0);
                return;
              }
              const code = String(fd.get("code") || "").trim();
              try {
                if (amplifyReady && confirmEmail) {
                  if (!code) { setAuthNote("Enter the email code we sent you."); return; }
                  await cloudConfirmSignUp(confirmEmail, code);
                  const signed = await cloudSignIn(confirmEmail, password);
                  if (signed.nextStep !== "DONE") { setAuthNote("Account confirmed. Now log in."); setConfirmEmail(""); setView("login"); return; }
                  startSession(signed.user.name || name, signed.user.email);
                } else if (amplifyReady && view === "signup") {
                  const result = await cloudSignUp(name, email, password);
                  if (result.nextStep === "CONFIRM_SIGN_UP") {
                    setConfirmEmail(email);
                    setAuthNote("We sent a code to your email. Enter it below, keep your password filled, then tap Sign up again.");
                    return;
                  }
                  const signed = await cloudSignIn(email, password);
                  startSession(signed.user?.name || name, signed.user?.email || email);
                } else if (amplifyReady && view === "login") {
                  const signed = await cloudSignIn(email, password);
                  if (signed.nextStep === "CONFIRM_SIGN_UP") { setConfirmEmail(email); setAuthNote("Confirm your email first. Enter the code, keep password filled, then tap Log in again."); return; }
                  if (signed.nextStep !== "DONE") { setAuthNote("One more sign in step is needed: " + signed.nextStep); return; }
                  startSession(signed.user.name || name, signed.user.email);
                  try { const cloudCourses = await cloudListCourses(); if (cloudCourses?.length) persistCourses(mergeCourseRecords(cloudCourses, courses)); } catch {}
                } else {
                  startSession(name || (user?.email === email ? user.name : ""), email);
                }
              } catch (err) {
                setAuthNote(err?.message || "Sign in failed. Check email and password, then try again.");
                return;
              }
              setConfirmEmail("");
              setNavOpen(false); setAuthNote(""); setForgotNote(""); setView("app"); window.scrollTo({ top: 0 });
            }}>
              {view === "signup" && (<><label htmlFor="auth-name">Name</label><input id="auth-name" name="name" type="text" autoComplete="name" placeholder="Your name" aria-invalid={!!authErrors.name} aria-describedby={authErrors.name ? "err-name" : undefined} />{authErrors.name && <p className="field-error" id="err-name" role="alert">{authErrors.name}</p>}</>)}
              <label htmlFor="auth-email">Email</label>
              <input id="auth-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" aria-invalid={!!authErrors.email} aria-describedby={authErrors.email ? "err-email" : undefined} />
              {authErrors.email && <p className="field-error" id="err-email" role="alert">{authErrors.email}</p>}
              <label htmlFor="auth-password">Password</label>
              <div className="pw-wrap">
                <input id="auth-password" name="password" placeholder="Your password" type={showPw ? "text" : "password"} autoComplete={view === "login" ? "current-password" : "new-password"} aria-invalid={!!authErrors.password} aria-describedby={authErrors.password ? "err-password" : undefined} />
                <button type="button" className="pw-toggle" aria-label={showPw ? "Hide password" : "Show password"} aria-pressed={showPw} onClick={() => setShowPw(!showPw)}>{showPw ? "Hide" : "Show"}</button>
              </div>
              {authErrors.password && <p className="field-error" id="err-password" role="alert">{authErrors.password}</p>}
              {view === "login" && (
                <div className="forgot-row">
                  <button type="button" className="text-link" onClick={() => setForgotNote("Demo account for now, so password reset is not ready yet. No password is stored, so there is nothing to reset. Use any email and a password of 6 characters or more to enter the demo.")}>Forgot password?</button>
                </div>
              )}
              {forgotNote && <p className="auth-note" role="status">{forgotNote}</p>}
              {confirmEmail && (<><label htmlFor="auth-code">Email code</label><input id="auth-code" name="code" type="text" inputMode="numeric" autoComplete="one-time-code" placeholder="Code from your email" /></>)}
              <p className="muted auth-demo-note">{amplifyReady ? "Real account. Courses save to your cloud account." : "Demo account for now. No password is stored."}</p>
              {authNote && <p className="form-error" role="status">{authNote}</p>}
              <button className="btn btn-big btn-full" type="submit">{view === "login" ? "Log in" : "Sign up"}</button>
            </form>
            <div className="auth-divider" aria-hidden="true"><span>or</span></div>
            <button className="btn btn-ghost btn-full" onClick={() => openCourse(DEMO_COURSE)}>Try demo course, no account needed</button>
            <p className="auth-switch">
              {view === "login" ? "New here? " : "Already have an account? "}
              <button onClick={() => { setAuthNote(""); setAuthErrors({}); setForgotNote(""); setView(view === "login" ? "signup" : "login"); }}>{view === "login" ? "Sign up" : "Log in"}</button>
            </p>
          </div>
        </section>
      )}
      {view === "home" && (
        <>
          <section className="hero wrap">
            <div className="hero-copy">
              <p className="eyebrow">For students with too many courses and no time</p>
              <h1>Listen. Answer.<br /><span className="orange-text">Master.</span></h1>
              <p className="lead">Add your handout. EchoClass makes Lesson 1, Lesson 2, Lesson 3. Teacher that fits in your ear.</p>
              <div className="cta-row">
                <Button className="h-[54px] rounded-full px-8 text-[17px] font-semibold text-black shadow-none" onClick={() => openCourse(DEMO_COURSE)}>Start demo course</Button>
                <Button variant="secondary" className="h-[54px] rounded-full px-8 text-[17px] font-semibold shadow-none" onClick={requireAuth}>Create from handout</Button>
              </div>
              <article className="hero-lesson">
                <img src="/logo-icon.svg" alt="" width="52" height="52" />
                <div className="lesson-meta">
                  <h2>Photosynthesis: How Plants Make Food</h2>
                  <p>Biology · Demo course · 3 lessons · Final exam quiz</p>
                </div>
                <button className="play-btn play-small" aria-label="Open demo course from lesson card" onClick={() => openCourse(DEMO_COURSE)}><PlayIcon size={22} /></button>
              </article>
            </div>
          </section>

          <section className="wrap" id="features">
            <h2 className="section-title">Features</h2>
            <p className="lead-small">Built for one job: turn your handout into small lessons, find the weak part, fix only that part.</p>
            <div className="features-grid">
              {[
                ["Handout becomes a course", "Add PDF, PPTX, DOCX, or photo. AI splits it into Lesson 1, Lesson 2, Lesson 3, each with its own quiz."],
                ["Quiz with confidence", "One question at a time. You say Sure, Not sure, or Guessing before you check, so guessing cannot hide."],
                ["Reteach weak parts", "Not yet is not the end. EchoClass reteaches only the weak part, simpler, then asks again gently."],
                ["Mastery score", "See your score before and after reteach. Honest numbers from your own answers, nothing invented."],
                ["Low-data, phone-first", "Made for a phone and small data. Big tap targets, clear text, transcript first when data is tight."],
                ["Transcript and chapters", "Follow the words while you listen. Tap a chapter or a line to jump straight to that part."],
              ].map(([t, d]) => (
                <article className="feature-card" key={t}><h3>{t}</h3><p>{d}</p></article>
              ))}
            </div>
          </section>

          <section className="wrap" id="how">
            <h2 className="section-title">How it works</h2>
            <div className="steps">
              {[
                ["1", "Add handout", "PDF, PPTX, DOCX, or photo. AI analyzes it and splits it into Lesson 1, Lesson 2, Lesson 3. No handout? Type the course name for a full course."],
                ["2", "Listen and answer", "Listen to one small lesson in plain words, with a real example first. Then answer its quiz. Fix weak parts gently until 100% mastery, and the next lesson opens."],
                ["3", "Master", "Weak parts are retaught simpler, one at a time. Finish all lessons, then take the final mixed exam quiz."],
              ].map(([n, t, d]) => (
                <article className="step-card" key={n}>
                  <span className="step-num" aria-hidden="true">{n}</span>
                  <h3>{t}</h3>
                  <p>{d}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="wrap" id="faq">
            <h2 className="section-title">Questions</h2>
            <div className="faq-list">
              {[
                ["Is the demo free?", "Yes. The Photosynthesis demo course, 3 lessons and final exam quiz, is free to try here, no account needed."],
                ["Do I need an account?", "The demo course is open to everyone. Create course and My courses need log in or sign up first. Your account is real, with an email code. Courses you make are saved to your account, so they are here when you log in again."],
                ["Can the lesson make a mistake?", "Yes. AI can make mistakes. Always check the lesson against your handout, and tell your lecturer if something does not match."],
                ["What happens when I am not yet correct?", "No shame. EchoClass marks that part as weak, reteaches only that part in simpler words, then asks you again gently until you reach 100% mastery. Only then does the next lesson open."],
              ].map(([q,a])=>(
                <details className="faq-item" key={q}><summary>{q}</summary><p>{a}</p></details>
              ))}
            </div>
          </section>


          <section className="wrap">
            <div className="cta-card">
              <h2>Start with your handout.</h2>
              <p>Listen. Answer. Master. Teacher that fits in your ear.</p>
              <div className="cta-row">
                <Button className="h-[54px] rounded-full px-8 text-[17px] font-semibold text-black shadow-none" onClick={() => { setAuthNote(""); setView("signup"); }}>Sign up</Button>
                <Button variant="secondary" className="h-[54px] rounded-full px-8 text-[17px] font-semibold shadow-none" onClick={() => { setAuthNote(""); setView("login"); }}>Log in</Button>
              </div>
              <p className="cta-note">Demo course is open. Create course and My courses open after log in or sign up.</p>
            </div>
          </section>

          <section className="wrap">
            <div className="proof-card">
              <h2 className="section-title">Built honest</h2>
              <p>
                No fake users. No fake numbers. No fake scores.
                EchoClass will be tested with 10 real students, and the before and after
                quiz scores will be published here, good or bad.
              </p>
              <p className="muted">
                The demo course above is real: Photosynthesis in 3 lessons, with real browser
                voices, quizzes, reteach of only the weak part, and a final exam quiz.
              </p>
            </div>
          </section>
        </>
      )}

      {view === "app" && authed && (
        <section className="wrap create-shell" aria-label="Create course from handout">
          <div className="create-layout">
          <div className="create-main">
          <p className="eyebrow">Your EchoClass</p>
          <h1 className="auth-title">Welcome back{firstName && firstName.length <= 16 && !/\d/.test(firstName) ? `, ${firstName}` : ""}</h1>
          <p className="create-subtitle">Add your handout</p>
          <p className="lead-small">PDF, PPTX, DOCX, or photo. AI splits it into Lesson 1, Lesson 2, Lesson 3. Pass one lesson, the next opens.</p>

          <form className="create-form" id="create" onSubmit={createLesson} noValidate>
            <input ref={fileInputRef} id="handout-file" type="file" className="sr-only" aria-label="Add handout file: PDF, PPTX, DOCX, photo, or text"
              accept="image/*,application/pdf,.pdf,.pptx,.docx,.doc,.ppt,.txt,.md,text/plain,application/vnd.openxmlformats-officedocument.presentationml.presentation,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={(e) => readHandout(e.target.files?.[0])} />
            {!handout && !reading && (
              <>
                <button type="button" className="upload-area upload-big"
                  aria-describedby="handout-privacy"
                  onClick={() => fileInputRef.current?.click()}>
                  <span className="upload-icon" aria-hidden="true">
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 16V5"/><path d="m7 10 5-5 5 5"/><path d="M5 20h14"/></svg>
                  </span>
                  <span>
                    <strong>Add handout</strong>
                    <small>PDF, PPTX, DOCX, or photo. AI handles the rest.</small>
                  </span>
                </button>
                <p className="muted handout-privacy" id="handout-privacy">Your file stays on your phone. Only the words are sent to make your course.</p>
              </>
            )}
            {reading && (
              <div className="handout-card" role="status" aria-live="polite">
                <span className="handout-spinner" aria-hidden="true" />
                <span className="handout-card-text">
                  <strong>Analyzing your handout…</strong>
                  <small>Just a moment. AI is handling everything.</small>
                </span>
                <span className="reading-bar handout-progress" aria-hidden="true"><span style={{ width: `${reading.pct}%` }} /></span>
              </div>
            )}
            {handoutError && <p className="field-error" role="alert">{handoutError}</p>}
            {handout && !reading && (
              <>
                <div className="handout-card">
                  <span className="handout-doc" aria-hidden="true">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>
                  </span>
                  <span className="handout-card-text">
                    <strong>{handout.name}</strong>
                    <small><span className="handout-ready-dot" aria-hidden="true" />Ready. AI will split it into lessons.</small>
                  </span>
                  <button type="button" className="handout-remove" aria-label="Remove file" onClick={() => setHandout(null)}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
                  </button>
                </div>
                {handout.kind === "Photo" && (
                  <p className="muted handout-tiny">If some words were unclear, check the lesson against your photo.</p>
                )}
                {(handout.kind === "PDF" || handout.kind === "PPTX") && handout.scannedPages > 0 && (
                  <p className="muted handout-tiny">Some pages were pictures only. Your course uses the readable pages.</p>
                )}
              </>
            )}
            {formError && <p className="field-error" role="alert">{formError}</p>}

            <details className="topic-details">
              <summary>No handout? Type course name</summary>
              <p className="muted handout-tiny">Full course from course name. Topic is optional.</p>
              <label htmlFor="course">Course name</label>
              <input id="course" name="course" type="text" placeholder="Course name"
                value={form.course}
                onChange={(e) => { setForm({ ...form, course: e.target.value }); if (formError) setFormError(""); }} autoComplete="off" />
              <label htmlFor="topic">Topic (optional)</label>
              <input id="topic" name="topic" type="text" placeholder="Topic (optional)"
                value={form.topic}
                onChange={(e) => { setForm({ ...form, topic: e.target.value }); if (formError) setFormError(""); }} autoComplete="off" />
            </details>

            <span className="create-label" id="level-label">Level</span>
            <div className="segmented" role="group" aria-labelledby="level-label">
              {["Simple", "Exam", "Deep"].map((l) => (
                <button key={l} type="button" aria-pressed={form.level === l}
                  className={form.level === l ? "segmented-on" : ""}
                  onClick={() => setForm({ ...form, level: l })}>{l}</button>
              ))}
            </div>
            <p className="level-note">
              {form.level === "Simple" && "Simple: short lessons, everyday words first."}
              {form.level === "Exam" && "Exam: definition, numbered points, one example."}
              {form.level === "Deep" && "Deep: more detail and the common traps."}
            </p>

            <Button type="submit" isDisabled={creating || !!reading} className="h-[54px] w-full rounded-full text-[17px] font-semibold text-black shadow-none create-submit">{creating ? "Making your course…" : "Create course"}</Button>
            {creating && (
              <>
                <p className="muted create-note" role="status" aria-live="polite">
                  {retryWait > 0
                    ? `Course maker is resting on the free limit. Lesson 1 tries again in ${retryWait} seconds by itself, no need to tap.`
                    : "Making Lesson 1 now. It opens first, and the rest prepare while you learn."}
                </p>
                <button type="button" className="btn btn-ghost btn-small create-stop" onClick={() => { createAbortRef.current = true; setCreating(false); setRetryWait(0); }}>Stop</button>
              </>
            )}
          </form>
          </div>

          <aside className="create-side">
          <section id="lessons" aria-label="My courses">
            <h2 className="section-title">My courses</h2>
            <div className="lesson-list">
              {courses.filter((c) => !c.courseData?.demo && c.id !== DEMO_COURSE.id).map((c) => (
                <article className="lesson-row" key={c.id}>
                  <img src="/logo-icon.svg" alt="" width="52" height="52" />
                  <div className="lesson-meta">
                    <h3>{c.title}</h3>
                    <p>{c.course} · {c.level} · {masteredCount(c.courseData)} of {targetLessons(c.courseData)} lessons done{c.courseData.preparing ? " · preparing" : c.courseData.prepFailed ? " · tap Open to continue making" : ""}</p>
                  </div>
                  <button className="btn btn-small" onClick={() => openCourse(c.courseData)}>Open</button>
                  <button className="btn btn-ghost btn-small" aria-label={confirmDeleteId === c.id ? `Confirm delete course ${c.title}` : `Delete course ${c.title}`}
                    onClick={() => {
                      if (confirmDeleteId !== c.id) { setConfirmDeleteId(c.id); return; }
                      setConfirmDeleteId(null);
                      prepCancelRef.current[c.id] = true;
                      if (prep?.courseId === c.id) setPrep(null);
                      persistCourses(courses.filter((x) => x.id !== c.id));
                      if (amplifyReady && c.cloudId) cloudDeleteCourse(c.cloudId).catch(() => {});
                      const nextProgress = { ...progress }; delete nextProgress[c.id]; persistProgress(nextProgress);
                    }}>{confirmDeleteId === c.id ? "Tap again to delete" : "Delete"}</button>
                </article>
              ))}
            </div>
            <p className="muted lessons-note">
              {courses.filter((c) => !c.courseData?.demo && c.id !== DEMO_COURSE.id).length === 0
                ? "No course created yet. Add a handout and your course will live here, saved to your account."
                : "Courses are saved to your account. Close the app, come back, resume where you stopped."}
            </p>
          </section>
          </aside>
          </div>
        </section>
      )}

      {view === "course" && (() => {
        const doneCount = masteredCount(activeCourse);
        const target = targetLessons(activeCourse);
        const allDone = doneCount === target && Boolean(activeCourse.finalQuiz?.length);
        const prepHere = prep?.courseId === activeCourse.id ? prep : null;
        const needsContinue = Boolean(activeCourse.generation) && !prepHere && (activeCourse.preparing || activeCourse.prepFailed);
        const nextIndex = activeCourse.lessons.findIndex((l) => !lessonMastered(activeCourse, l.id));
        return (
          <section className="wrap course-shell" aria-label="Course map">
            <button className="back-btn" onClick={() => setView(authed ? "app" : "home")}>
              <Icon d={<path d="m14 6-6 6 6 6" />} size={20} /> Back
            </button>
            <p className="eyebrow">{activeCourse.course} · {activeCourse.level}{activeCourse.demo ? " · Demo course" : ""}</p>
            <h1 className="course-title">{activeCourse.title}</h1>
            <p className="lead-small">One small lesson at a time. Reach 100% mastery, fixing weak parts gently, and the next lesson opens.</p>
            {prepHere && !prepHere.failed && (
              <p className="muted course-progress-note" role="status" aria-live="polite">
                {prepHere.wait > 0
                  ? `Lesson 1 is ready. Making the rest while you learn, next one in ${prepHere.wait} seconds. No need to tap.`
                  : `Lesson 1 is ready. Making ${prepHere.step > target ? "the final exam quiz" : "Lesson " + prepHere.step} while you learn. No need to tap.`}
              </p>
            )}
            {prepHere?.failed && <p className="field-error" role="alert">{prepHere.error}</p>}
            {needsContinue && (
              <p className="muted course-progress-note" role="status">
                {activeCourse.lessons.length} of {target} lessons are ready and saved.{" "}
                <button className="btn btn-small" onClick={() => continuePreparing(activeCourse)}>Continue making</button>
              </p>
            )}
            <div className="course-progress" role="progressbar" aria-label={`${doneCount} of ${target} lessons done`}
              aria-valuemin="0" aria-valuemax={target} aria-valuenow={doneCount}>
              <div className="course-progress-fill" style={{ width: (doneCount / target) * 100 + "%" }} />
            </div>
            <p className="muted course-progress-note">{doneCount} of {target} lessons done{courseProgress(activeCourse).final ? ` · Final exam ${courseProgress(activeCourse).final.mastery}%` : ""}</p>
            <ol className="course-map">
              {activeCourse.lessons.map((l, i) => {
                const done = lessonMastered(activeCourse, l.id) ? courseProgress(activeCourse).completed?.[l.id] : null;
                const unlocked = lessonUnlocked(activeCourse, i);
                const status = done ? "Done" : unlocked ? (i === nextIndex && doneCount > 0 ? "Resume" : "Open") : "Locked";
                return (
                  <li key={l.id} className={`course-lesson ${done ? "course-done" : ""} ${!unlocked ? "course-locked" : ""}`}>
                    <span className="course-num" aria-hidden="true">{done ? "✓" : i + 1}</span>
                    <div className="lesson-meta">
                      <h2>Lesson {i + 1}: {l.topic}</h2>
                      <p>{done ? `Mastery ${done.mastery}% · Done` : unlocked ? "Listen, answer, master the weak part." : "Reach 100% mastery in the lesson before this one to open it."}</p>
                    </div>
                    <button className="btn btn-small" disabled={!unlocked}
                      aria-label={unlocked ? `${status} Lesson ${i + 1}: ${l.topic}` : `Lesson ${i + 1} locked`}
                      onClick={() => openCourseLesson(activeCourse, i)}>
                      {unlocked ? status : "Locked"}
                    </button>
                  </li>
                );
              })}
              {Array.from({ length: Math.max(0, target - activeCourse.lessons.length) }, (_, k) => {
                const i = activeCourse.lessons.length + k;
                return (
                  <li key={"preparing-" + i} className="course-lesson course-locked">
                    <span className="course-num" aria-hidden="true">{i + 1}</span>
                    <div className="lesson-meta">
                      <h2>Lesson {i + 1}: Preparing</h2>
                      <p>Making it while you learn. It opens after the lesson before it.</p>
                    </div>
                    <button className="btn btn-small" disabled aria-label={`Lesson ${i + 1} preparing`}>Preparing</button>
                  </li>
                );
              })}
              <li className={`course-lesson course-final ${allDone ? "" : "course-locked"}`}>
                <span className="course-num" aria-hidden="true">{courseProgress(activeCourse).final ? "✓" : "★"}</span>
                <div className="lesson-meta">
                  <h2>Final exam quiz</h2>
                  <p>{courseProgress(activeCourse).final
                    ? `Score ${courseProgress(activeCourse).final.mastery}% · You can try again anytime.`
                    : allDone ? "Mixed questions from all lessons. Short and sweet." : "Finish all lessons to open the final exam quiz."}</p>
                </div>
                <button className="btn btn-small" disabled={!allDone} onClick={startFinalQuiz}>
                  {allDone ? (courseProgress(activeCourse).final ? "Try again" : "Start") : "Locked"}
                </button>
              </li>
            </ol>
          </section>
        );
      })()}

      {view !== "home" && view !== "login" && view !== "signup" && view !== "app" && view !== "course" && (
        <section className="wrap app-shell">
          <button className="back-btn" onClick={() => { stopVoice(); setView("course"); }}>
            <Icon d={<path d="m14 6-6 6 6 6" />} size={20} /> Course map
          </button>
          <ol className="stepper" aria-label="Lesson steps">
            {["Listen", "Answer", "Master"].map((s, i) => (
              <li key={s} className={i === stepIndex ? "step-on" : i < stepIndex ? "step-done" : ""} aria-current={i === stepIndex ? "step" : undefined}>
                <span>{i + 1}</span>{s}
              </li>
            ))}
          </ol>
        </section>
      )}

      {view === "player" && (
        <section className="wrap player-grid" aria-label="Lesson player">
          <div className="player-main">
            <p className="eyebrow">Lesson {activeLessonIndex + 1} of {targetLessons(activeCourse)} · {activeCourse.title}</p>
            <h1 className="player-title">{lesson.topic}</h1>
            <p className="player-sub">Plain words · Real example first · Exam line marked</p>
            <p className="sweet-line">Take your time. Pause anytime. One small lesson only.</p>
            <p className="demo-label">Real voices from your phone or browser. Voice sound can change by device. Transcript is always here.</p>
            {voiceNote && <p className="auth-note" role="status">{voiceNote}</p>}
            <div className="artwork artwork-big">
              <img src="/logo-icon.svg" alt="EchoClass logo: headphones over an open book with a play button" />
            </div>
            <div className="scrub-row">
              <span>Line {currentLine + 1}</span>
              <input
                className="range" type="range" min="0" max={lesson.transcript.length - 1} step="1" value={currentLine}
                aria-label="Lesson line"
                style={{ "--fill": (lesson.transcript.length > 1 ? (currentLine / (lesson.transcript.length - 1)) * 100 : 100) + "%" }}
                onChange={(e) => seekLine(Number(e.target.value))}
              />
              <span>of {lesson.transcript.length}</span>
            </div>
            <div className="player-controls">
              <button className="round-btn round-big" aria-label="Previous line" onClick={() => seekLine(currentLine - 1)}>
                <Icon d={<><path d="M11 5 4 12l7 7" /><path d="M20 5l-7 7 7 7" /></>} size={26} />
              </button>
              <button className="play-btn play-big" aria-label={ended ? "Play lesson again" : voiceState === "playing" ? "Pause lesson" : voiceState === "paused" ? "Resume lesson" : "Play lesson"} onClick={togglePlay}>
                {voiceState === "playing" ? <PauseIcon size={38} /> : <PlayIcon size={38} />}
              </button>
              <button className="round-btn round-big" aria-label="Next line" onClick={() => seekLine(currentLine + 1)}>
                <Icon d={<><path d="m13 5 7 7-7 7" /><path d="m4 5 7 7-7 7" /></>} size={26} />
              </button>
            </div>
            <div className="speed-row" role="group" aria-label="Playback speed">
              {[0.75, 0.95, 1, 1.25].map((sp) => (
                <button key={sp} className={`pill ${speed === sp ? "pill-on" : ""}`} aria-pressed={speed === sp} onClick={() => changeSpeed(sp)}>
                  {sp}×
                </button>
              ))}
              <button className="pill" aria-label="Stop voice" onClick={stopVoice}>Stop</button>
            </div>
            <p className="muted center" role="status">{voiceState === "playing" ? `Playing line ${currentLine + 1} of ${lesson.transcript.length}.` : voiceState === "paused" ? "Paused. Tap play to resume." : "Tap play to listen. Tap any line to replay from there."}</p>
            {ended && <p className="sweet-line" role="status">Lesson finished. Beautiful work. Now answer gently.</p>}
            <button className="btn btn-big btn-full" onClick={startQuiz}>I am ready. Answer quiz</button>
          </div>

          <div className="player-side">
            <h2 className="side-title">Chapters</h2>
            <ol className="chapter-list">
              {lesson.chapters.map((c, i) => (
                <li key={i}>
                  <button className={`chapter ${i === activeChapter ? "chapter-on" : ""}`} onClick={() => seekLine(c.line)} aria-current={i === activeChapter ? "true" : undefined}>
                    <span className="chapter-time">Line {c.line + 1}</span>
                    <span>{c.title}</span>
                  </button>
                </li>
              ))}
            </ol>

            <h2 className="side-title">Transcript</h2>
            <div className="transcript">
              {lesson.transcript.map((line, i) => {
                const isExam = /exam line:/i.test(line.text);
                const isExample = /^for example/i.test(line.text.trim());
                return (
                <button key={i} data-transcript-line={i} className={`line ${i === currentLine ? "line-on" : i < currentLine ? "line-past" : ""} ${isExam ? "line-exam" : ""} ${isExample ? "line-example" : ""}`} onClick={() => seekLine(i)} aria-current={i === currentLine ? "true" : undefined} aria-label={`Play from this line: ${line.text.slice(0, 60)}`}>
                  {isExam && <span className="exam-pill">Exam line</span>}
                  <span className="line-text">{line.text}</span>
                  {i === currentLine && <span className="line-play" aria-hidden="true">{voiceState === "playing" ? <PauseIcon size={16} /> : <PlayIcon size={16} />}</span>}
                </button>
                );
              })}
            </div>

            <h2 className="side-title">Key points</h2>
            <ul className="key-points">
              {lesson.keyPoints.map((k, i) => <li key={i}>{k}</li>)}
            </ul>
            {lesson.analysis && (
              <>
                <h2 className="side-title">PDF analysis</h2>
                <p className="muted">{lesson.analysis.summary}</p>
                {lesson.analysis.examPoints?.length > 0 && (
                  <>
                    <p className="muted"><strong>Exam points from your PDF</strong></p>
                    <ul className="key-points">
                      {lesson.analysis.examPoints.map((k, i) => <li key={i}>{k}</li>)}
                    </ul>
                  </>
                )}
              </>
            )}
          </div>
          <div className="mini-player" aria-label="Mini player">
            <button className="play-btn mini-play" aria-label={voiceState === "playing" ? "Pause lesson" : "Play lesson"} onClick={togglePlay}>{voiceState === "playing" ? <PauseIcon size={22} /> : <PlayIcon size={22} />}</button>
            <div className="mini-meta"><strong>{lesson.topic}</strong><span>Line {currentLine + 1} of {lesson.transcript.length}</span></div>
            <button className="btn btn-small" onClick={startQuiz}>Quiz</button>
          </div>
        </section>
      )}

      {view === "quiz" && question && (
        <section className="wrap quiz-shell" aria-label="Quiz">
          <div className="quiz-progress" role="progressbar" aria-label={`Question ${qi + 1} of ${lesson.quiz.length}`}
            aria-valuemin="0" aria-valuemax={lesson.quiz.length} aria-valuenow={qi + 1}>
            <div className="quiz-progress-fill" style={{ width: ((qi + 1) / lesson.quiz.length) * 100 + "%" }} />
          </div>
          <p className="eyebrow">Question {qi + 1} of {lesson.quiz.length} · {lesson.course}</p>
          <p className="sweet-line quiz-encourage">{qi === 0 ? "One question only. Breathe, then choose." : qi + 1 === lesson.quiz.length ? "Last one. Almost there." : "Good. Keep going, one small step."}</p>
          <h1 className="quiz-q">{question.q}</h1>

          <div className="options" role="group" aria-label="Answer choices">
            {question.options.map((o, i) => {
              let cls = "option";
              if (picked === i) cls += " option-picked";
              if (checked && i === question.answer) cls += " option-right";
              if (checked && picked === i && i !== question.answer) cls += " option-wrong";
              return (
                <button key={i} className={cls} aria-pressed={picked === i} disabled={checked} onClick={() => setPicked(i)}>
                  <span className="option-letter" aria-hidden="true">{"ABCD"[i]}</span>
                  <span>{o}</span>
                  {checked && i === question.answer && <Icon d={<path d="m5 13 4 4L19 7" />} size={24} />}
                </button>
              );
            })}
          </div>

          {!checked && (
            <>
              <p className="confidence-label" id="confidence-label">How sure are you?</p>
              <div className="confidence-row segmented" role="group" aria-labelledby="confidence-label">
                {["Sure", "Not sure", "Guessing"].map((c) => (
                  <button key={c} className={confidence === c ? "segmented-on" : ""} aria-pressed={confidence === c} onClick={() => setConfidence(c)}>
                    {c}
                  </button>
                ))}
              </div>
              <button className="btn btn-big btn-full" disabled={picked === null || confidence === null} onClick={checkAnswer}>
                Check answer
              </button>
              {(picked === null || confidence === null) && (
                <p className="muted center">Pick an answer and say how sure you are.</p>
              )}
            </>
          )}

          {checked && (
            <div className={`feedback ${isCorrect ? "feedback-right" : "feedback-wrong"}`} role="status">
              <h2>{isCorrect ? ["Yes. That one is yours.", "Beautiful. Keep going.", "Correct. You are getting it.", "Yes. Small win, real win.", "Correct. Almost there."][qi % 5] : "Not yet. We will fix this together."}</h2>
              {!isCorrect && confidence === "Sure" && <p>You felt sure, and that is okay. Read this slowly. We will reteach this part gently.</p>}
              {!isCorrect && confidence !== "Sure" && <p>No shame. This is exactly what reteach is for.</p>}
              {isCorrect && confidence === "Guessing" && <p>You guessed, and it landed. Read the reason so it becomes real knowledge.</p>}
              {isCorrect && confidence === "Not sure" && <p>You knew more than you thought. Trust that small voice.</p>}
              <p>{question.explain}</p>
              <button className="btn btn-big btn-full" onClick={nextQuestion}>
                {qi + 1 < lesson.quiz.length ? "Next question" : weakIndexes.length || !isCorrect ? "Fix weak parts gently" : "See my mastery"}
              </button>
            </div>
          )}
        </section>
      )}

      {view === "reteach" && weakIndexes[reteachStep] !== undefined && (() => {
        const idx = weakIndexes[reteachStep];
        const q = lesson.quiz[idx];
        const pick = reteachPicks[idx];
        const attempted = idx in reteachDone;
        const fixed = reteachDone[idx] === true;
        const last = reteachStep + 1 >= weakIndexes.length;
        return (
          <section className="wrap quiz-shell reteach-shell" aria-label="Reteach one weak part">
            <p className="eyebrow">Almost there</p>
            <h1 className="quiz-q">One weak part only.</h1>
            <p className="lead-small reteach-lead">
              You already did the hard part. Read this in simpler words, then answer again. Fix every weak part to reach 100% mastery.
            </p>

            <h2 className="reteach-topic">{q.weak}</h2>
            <p className="reteach-text">{q.reteach}</p>

            <h3 className="reteach-question">{q.q}</h3>
            <div className="options">
              {q.options.map((o, i) => {
                let cls = "option";
                if (pick === i) cls += " option-picked";
                if (fixed && i === q.answer) cls += " option-right";
                if (attempted && !fixed && pick === i && i !== q.answer) cls += " option-wrong";
                return (
                  <button key={i} className={cls} aria-pressed={pick === i} disabled={fixed}
                    onClick={() => setReteachPicks({ ...reteachPicks, [idx]: i })}>
                    <span className="option-letter" aria-hidden="true">{"ABCD"[i]}</span>
                    <span>{o}</span>
                    {fixed && i === q.answer && <Icon d={<path d="m5 13 4 4L19 7" />} size={24} />}
                  </button>
                );
              })}
            </div>

            {attempted && !fixed && (
              <p className="reteach-note" role="status">Not yet. Breathe. Read the simpler words once more.</p>
            )}
            {fixed && (
              <p className="reteach-note reteach-note-success" role="status">Yes. You got it now. That part is yours.</p>
            )}

            <button className="btn btn-big btn-full" disabled={!fixed && pick === undefined}
              onClick={() => {
                if (!fixed) setReteachDone({ ...reteachDone, [idx]: pick === q.answer });
                else if (!last) { setReteachStep(reteachStep + 1); window.scrollTo({ top: 0 }); }
                else finishMastery();
              }}>
              {fixed ? (last ? "See my mastery" : "Next weak part") : attempted ? "Check once more" : "Check again"}
            </button>
          </section>
        );
      })()}

      {view === "mastery" && (
        <section className="wrap quiz-shell mastery-shell" aria-label="Mastery result">
          <p className="eyebrow">Mastery · {lesson.course}</p>
          <h1 className="quiz-q mastery-title">{quizContext === "final" ? "Sweet. Final exam done." : passed ? "Sweet. You passed this lesson." : "Almost there. One more try."}</h1>
          <p className="lead-small mastery-lead">
            {weakIndexes.length === 0
              ? "Clean run. You knew it, and you proved it gently."
              : fixedCount === weakIndexes.length
                ? "You found the weak parts and fixed them. That is real learning."
                : "You found the parts to grow. We will revisit them tomorrow, gently."}
          </p>

          <div className="mastery-score" aria-label={`Mastery ${masteryAfter} percent, before reteach ${masteryBefore} percent`}>
            <strong>{masteryAfter}%</strong>
            <span>mastery</span>
          </div>
          <div className="mastery-bar" role="progressbar" aria-label="Mastery after reteach" aria-valuemin="0" aria-valuemax="100" aria-valuenow={masteryAfter}>
            <div className="mastery-fill" style={{ width: masteryAfter + "%" }} />
          </div>
          <p className="mastery-before">
            Before reteach: {masteryBefore}% · First try {firstScore} of {lesson.quiz.length} correct
          </p>

          {weakIndexes.length > 0 && (
            <>
              <h2 className="side-title mastery-list-title">Weak parts</h2>
              <ul className="weak-list">
                {weakIndexes.map((idx) => (
                  <li key={idx}>
                    <span>{lesson.quiz[idx].weak}</span>
                    <strong className={reteachDone[idx] ? "result-right" : "result-wrong"}>
                      {reteachDone[idx] ? "Fixed" : "Revisit tomorrow"}
                    </strong>
                  </li>
                ))}
              </ul>
            </>
          )}
          {weakIndexes.length === 0 && <p className="mastery-clean">No weak parts this time.</p>}

          <p className="next-review-line">
            {quizContext === "final"
              ? <><strong>Course complete.</strong> Review tomorrow from memory, short and sweet.</>
              : passed
                ? activeLessonIndex + 1 < activeCourse.lessons.length
                  ? <><strong>Lesson {activeLessonIndex + 2} is open.</strong> Rest a little, then continue when you are ready.</>
                  : activeCourse.finalQuiz?.length
                    ? <><strong>All lessons done.</strong> The final exam quiz is open on your course map.</>
                    : <><strong>Sweet.</strong> The next part is still preparing on your course map. No need to tap.</>
                : <><strong>Pass rule:</strong> 100% mastery. Fix every weak part gently, then the next lesson opens.</>}
          </p>

          <div className="mastery-actions">
            {quizContext === "lesson" && passed && activeLessonIndex + 1 < activeCourse.lessons.length && (
              <button className="btn btn-big" onClick={() => openCourseLesson(activeCourse, activeLessonIndex + 1)}>Next lesson</button>
            )}
            {quizContext === "lesson" && passed && activeLessonIndex + 1 >= activeCourse.lessons.length && activeCourse.finalQuiz?.length > 0 && (
              <button className="btn btn-big" onClick={startFinalQuiz}>Final exam quiz</button>
            )}
            {quizContext === "lesson" && !passed && (
              <button className="btn btn-big" onClick={startQuiz}>Try quiz again</button>
            )}
            {quizContext === "final" && (
              <button className="btn btn-big" onClick={startFinalQuiz}>Try final exam again</button>
            )}
            <button className="btn btn-ghost btn-big" onClick={() => setView("course")}>Course map</button>
            <button className="btn btn-ghost btn-big" onClick={requireAuth}>Create another course</button>
          </div>
        </section>
      )}
      </div>

      {view === "home" && (<footer>
        <div className="footer-grid">
          <div className="footer-col footer-about">
            <div className="footer-brand"><img src="/logo-icon.svg" alt="" width="30" height="30" /><span>EchoClass</span></div>
            <p>Listen. Answer. Master.<br />Teacher that fits in your ear.</p>
          </div>
          <nav className="footer-col" aria-label="Product">
            <h2>Product</h2>
            <a href="#features" onClick={() => setView("home")}>Features</a>
            <a href="#how" onClick={() => setView("home")}>How it works</a>
            <a href="#faq" onClick={() => setView("home")}>FAQ</a>
            <button onClick={() => openCourse(DEMO_COURSE)}>Demo course</button>
          </nav>
          <nav className="footer-col" aria-label="Account">
            <h2>Account</h2>
            <button onClick={() => { setAuthNote(""); setView("login"); }}>Log in</button>
            <button onClick={() => { setAuthNote(""); setView("signup"); }}>Sign up</button>
            <button onClick={requireAuth}>Create course</button>
            <button onClick={requireAuth}>My courses</button>
          </nav>
        </div>
        <p className="footer-note">Honest demo: no fake users, no fake numbers. Real browser voices, sound changes by device. AI can make mistakes, check against your handout.</p>
      </footer>)}
    </main>
  );
}
