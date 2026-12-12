"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button, ButtonLink } from "@/components/base/buttons/button";

/* EchoClass: white minimalist Apple design, orange #FF6B00, black, white.
   References: Apple Podcasts (artwork, chapters, transcript), Duolingo
   (one question at a time, instant feedback, reteach, mastery).
   Real phase 1: browser Web Speech API voices (Kavi and Jordan, line by
   line), lesson creation through the server API route. No fake users. */

const DEMO = {
  id: "demo-photosynthesis",
  topic: "Photosynthesis: How Plants Make Food",
  course: "Biology",
  level: "Exam",
  demo: true,
  chapters: [
    { line: 0, title: "What photosynthesis is" },
    { line: 3, title: "What the plant needs" },
    { line: 6, title: "What the plant makes" },
    { line: 9, title: "Why it matters and exam shape" },
  ],
  transcript: [
    { who: "Kavi", text: "Welcome. One topic only: photosynthesis, how plants make their own food. Plain words, step by step." },
    { who: "Jordan", text: "A plant cannot go to the market. It makes food inside its leaves, using sunlight. That making process is photosynthesis." },
    { who: "Kavi", text: "Say the definition like this: photosynthesis is how green plants make food from sunlight, water, and carbon dioxide." },
    { who: "Jordan", text: "The plant needs three things. One, sunlight. Two, water from the soil, through the roots. Three, carbon dioxide from the air, through tiny holes in the leaf." },
    { who: "Kavi", text: "Inside the leaf is a green colour called chlorophyll. Chlorophyll catches the sunlight. No chlorophyll, no catching light." },
    { who: "Jordan", text: "Think of the leaf as a small kitchen. Sunlight is the fire. Water and carbon dioxide are the ingredients. Chlorophyll is the cook." },
    { who: "Kavi", text: "The kitchen makes two things. First, glucose, the plant food, a kind of sugar. The plant uses it to grow." },
    { who: "Jordan", text: "Second, oxygen. The plant releases oxygen into the air. That is the oxygen we breathe. Thank you, leaf." },
    { who: "Kavi", text: "Careful, common trap: plants do not eat soil. Soil gives water and minerals, but the food itself is made in the leaf." },
    { who: "Jordan", text: "Why it matters: almost all life eats plants, or eats animals that ate plants. Photosynthesis feeds the world and fills the air with oxygen." },
    { who: "Kavi", text: "Exam shape: definition first. Then needs, numbered. Then products, numbered. Then one sentence on why it matters." },
    { who: "Jordan", text: "That is the whole topic. Needs in, food and oxygen out. Now answer gently. Weak parts get fixed, one at a time." },
  ],
  keyPoints: [
    "Photosynthesis: green plants make food from sunlight, water, and carbon dioxide.",
    "Needs: sunlight, water, carbon dioxide. Chlorophyll catches the light.",
    "Makes: glucose (plant food) and oxygen (released into the air).",
    "Trap: plants do not eat soil. Food is made in the leaf.",
    "Exam answer: definition, needs, products, why it matters.",
  ],
  quiz: [
    {
      q: "What is photosynthesis?",
      options: ["Plants eating soil", "Green plants making food from sunlight, water, and carbon dioxide", "Plants sleeping at night"],
      answer: 1,
      weak: "Definition of photosynthesis",
      explain: "It is food-making in the leaf: sunlight, water, and carbon dioxide become glucose and oxygen.",
      reteach: "Say it like this: the leaf is a kitchen. Sunlight, water, and carbon dioxide go in. Plant food and oxygen come out.",
    },
    {
      q: "Which three things does the plant need?",
      options: ["Sunlight, water, carbon dioxide", "Soil, sand, stones", "Rain, wind, thunder"],
      answer: 0,
      weak: "What the plant needs",
      explain: "Sunlight for energy, water from roots, carbon dioxide from air through the leaf.",
      reteach: "Three needs only: sunlight, water, carbon dioxide. Fire, ingredient, ingredient. Soil is not food.",
    },
    {
      q: "What does chlorophyll do?",
      options: ["It makes the roots long", "It catches sunlight in the leaf", "It drinks water"],
      answer: 1,
      weak: "Chlorophyll catches light",
      explain: "Chlorophyll is the green colour in the leaf. Its job is catching sunlight.",
      reteach: "Green leaf, green chlorophyll. Chlorophyll is the cook that catches the fire, the sunlight.",
    },
    {
      q: "What two things does photosynthesis make?",
      options: ["Glucose and oxygen", "Water and soil", "Carbon dioxide and sunlight"],
      answer: 0,
      weak: "What the plant makes",
      explain: "Glucose feeds the plant. Oxygen goes into the air for us to breathe.",
      reteach: "Out of the kitchen: glucose for the plant, oxygen for the air. Needs go in, these two come out.",
    },
    {
      q: "Why does photosynthesis matter to us?",
      options: ["It makes leaves pretty", "It feeds almost all life and gives oxygen", "It makes rain fall"],
      answer: 1,
      weak: "Why photosynthesis matters",
      explain: "Almost all life eats plants or plant-eaters, and the oxygen we breathe comes from photosynthesis.",
      reteach: "Food chain starts with the leaf, and our oxygen comes from the leaf. That is why it matters.",
    },
  ],
};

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
  const [view, setView] = useState("home"); // home | login | signup | player | quiz | reteach | mastery
  const [lesson, setLesson] = useState(DEMO);
  const [saved, setSaved] = useState([]);
  const [form, setForm] = useState({ topic: "", course: "", level: "Exam" });
  const [formError, setFormError] = useState("");
  const [uploadNote, setUploadNote] = useState("");
  const [authNote, setAuthNote] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [authErrors, setAuthErrors] = useState({});
  const [forgotNote, setForgotNote] = useState("");
  const [authed, setAuthed] = useState(false); // demo auth only, no password stored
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
  const [speed, setSpeed] = useState(1);
  const [ended, setEnded] = useState(false);
  const [voiceNote, setVoiceNote] = useState("");
  const voiceRef = useRef({ line: 0, speed: 1, active: false });
  const [creating, setCreating] = useState(false);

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
    } catch {}
  }, []);

  const persist = (list) => {
    setSaved(list);
    try { localStorage.setItem("echoclass-lessons-v1", JSON.stringify(list)); } catch {}
  };

  const pickVoices = () => {
    const all = window.speechSynthesis?.getVoices() || [];
    const en = all.filter((v) => /^en/i.test(v.lang));
    const pool = en.length ? en : all;
    const female = pool.find((v) => /female|zira|samantha|aria|jenny|google uk english female/i.test(v.name));
    const male = pool.find((v) => /male|david|daniel|christopher|google uk english male/i.test(v.name));
    const kavi = male || pool[0] || null;
    const jordan = female && female !== kavi ? female : pool.find((v) => v !== kavi) || kavi;
    return { kavi, jordan };
  };

  const speakLine = (index) => {
    const lines = lesson.transcript;
    if (!("speechSynthesis" in window)) {
      setVoiceNote("Voice is not supported on this browser. Read the transcript, then answer the quiz.");
      setVoiceState("idle"); voiceRef.current.active = false; return;
    }
    if (index >= lines.length) {
      voiceRef.current.active = false; setVoiceState("idle"); setEnded(true);
      setCurrentLine(lines.length - 1); return;
    }
    voiceRef.current.line = index; voiceRef.current.active = true;
    setCurrentLine(index); setEnded(false);
    const line = lines[index];
    const utter = new SpeechSynthesisUtterance(line.text);
    const voices = pickVoices();
    utter.voice = line.who === "Jordan" ? voices.jordan : voices.kavi;
    utter.pitch = line.who === "Jordan" ? 1.15 : 0.9;
    utter.rate = voiceRef.current.speed;
    utter.onend = () => { if (voiceRef.current.active && voiceRef.current.line === index) speakLine(index + 1); };
    utter.onerror = (e) => {
      if (e.error === "canceled" || e.error === "interrupted") return;
      if (voiceRef.current.active && voiceRef.current.line === index) speakLine(index + 1);
    };
    window.speechSynthesis.speak(utter);
    setVoiceState("playing");
  };

  const playVoice = (fromLine) => {
    if (!("speechSynthesis" in window)) {
      setVoiceNote("Voice is not supported on this browser. Read the transcript, then answer the quiz."); return;
    }
    window.speechSynthesis.cancel();
    setVoiceNote("");
    // Small delay lets cancel settle before speaking (Chrome quirk).
    setTimeout(() => speakLine(fromLine), 60);
  };

  const togglePlay = () => {
    if (voiceState === "playing") { window.speechSynthesis?.pause(); setVoiceState("paused"); return; }
    if (voiceState === "paused") { window.speechSynthesis?.resume(); setVoiceState("playing"); return; }
    playVoice(ended ? 0 : currentLine);
  };

  const stopVoice = () => {
    voiceRef.current.active = false;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setVoiceState("idle");
  };

  const seekLine = (index) => {
    const next = Math.max(0, Math.min(lesson.transcript.length - 1, index));
    setCurrentLine(next); setEnded(false);
    if (voiceState === "playing" || voiceState === "paused") playVoice(next);
  };

  const changeSpeed = (sp) => {
    setSpeed(sp); voiceRef.current.speed = sp;
    if (voiceState === "playing" || voiceState === "paused") playVoice(currentLine);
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

  const createLesson = async (e) => {
    e.preventDefault();
    if (creating) return;
    if (!form.topic.trim()) { setFormError("Topic is required. Example: Photosynthesis."); return; }
    setFormError(""); setCreating(true);
    try {
      const res = await fetch("/api/lesson", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: form.topic.trim(), course: form.course.trim(), level: form.level }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.lesson) {
        setFormError(data.error || "Lesson maker could not finish. Breathe, then tap Create lesson again.");
        return;
      }
      const l = { ...data.lesson, id: "lesson-" + Date.now(), demo: false };
      const record = { id: l.id, topic: l.topic, course: l.course, level: l.level, mastery: null, createdAt: Date.now(), lesson: l };
      persist([record, ...saved.filter((s) => s.id !== record.id)]);
      openLesson(l);
    } catch {
      setFormError("No connection to the lesson maker. Check your data, then tap Create lesson again.");
    } finally {
      setCreating(false);
    }
  };

  const startQuiz = () => {
    stopVoice();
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
      else { persist(saved.map((s) => (s.id === lesson.id ? { ...s, mastery: masteryAfter } : s))); setView("mastery"); }
    }
    window.scrollTo({ top: 0 });
  };

  const firstScore = answers.filter((a) => a.correct).length;
  const fixedCount = Object.values(reteachDone).filter(Boolean).length;
  const masteryBefore = Math.round((firstScore / lesson.quiz.length) * 100);
  const masteryAfter = Math.round(((firstScore + fixedCount) / lesson.quiz.length) * 100);
  const weakIndexes = answers.map((a, i) => (!a.correct ? i : -1)).filter((i) => i >= 0);

  const finishMastery = () => {
    persist(saved.map((s) => (s.id === lesson.id ? { ...s, mastery: masteryAfter } : s)));
    setView("mastery");
    window.scrollTo({ top: 0 });
  };

  const deleteSaved = (id) => persist(saved.filter((s) => s.id !== id));

  const stepIndex = view === "player" ? 0 : view === "quiz" ? 1 : 2;

  return (
    <main>
      <a className="skip" href="#main">Skip to content</a>
      <header className="topbar">
        <button className="brand" onClick={() => setView("home")} aria-label="EchoClass home">
          <img src="/favicon.svg" alt="" width="38" height="38" />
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
            <Button variant="secondary" className="h-11 rounded-full px-5 text-[15px] font-semibold shadow-none" onClick={() => { setView("app"); setTimeout(() => document.getElementById("lessons")?.scrollIntoView({ behavior: "smooth" }), 50); }}>My lessons</Button>
            <Button className="h-11 rounded-full px-5 text-[15px] font-semibold text-black shadow-none" onClick={() => { setAuthed(false); setView("home"); }}>Log out</Button>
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
              <span>Menu</span>
              <button ref={navCloseRef} className="nav-close" type="button" aria-label="Close menu" onClick={() => closeNav(true)}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            </div>
            {authed ? (<>
              <a href="#create" onClick={() => { setView("app"); closeNav(); }}>Create lesson</a>
              <a href="#lessons" onClick={() => { setView("app"); closeNav(); }}>My lessons</a>
            </>) : (<>
              <a href="#features" onClick={() => { setView("home"); closeNav(); }}>Features</a>
              <a href="#how" onClick={() => { setView("home"); closeNav(); }}>How it works</a>
              <a href="#faq" onClick={() => { setView("home"); closeNav(); }}>FAQ</a>
            </>)}
            <button type="button" onClick={() => { closeNav(); openLesson(DEMO); }}>Demo lesson</button>
            <div className="mobile-nav-auth">
              {authed ? (<>
                <Button variant="secondary" className="h-[52px] w-full rounded-full text-[16px] font-semibold shadow-none" onClick={() => { closeNav(); setView("app"); }}>My lessons</Button>
                <Button className="h-[52px] w-full rounded-full text-[16px] font-semibold text-black shadow-none" onClick={() => { closeNav(); setAuthed(false); setView("home"); }}>Log out</Button>
              </>) : (<>
                <Button variant="secondary" className="h-[52px] w-full rounded-full text-[16px] font-semibold shadow-none" onClick={() => { closeNav(); setAuthNote(""); setView("login"); window.scrollTo({ top: 0 }); }}>Log in</Button>
                <Button className="h-[52px] w-full rounded-full text-[16px] font-semibold text-black shadow-none" onClick={() => { closeNav(); setAuthNote(""); setView("signup"); window.scrollTo({ top: 0 }); }}>Sign up</Button>
              </>)}
            </div>
          </nav>
        </>)}
      </header>

      <div id="main">

      {(view === "login" || view === "signup") && (
        <section className="wrap auth-shell" aria-label={view === "login" ? "Log in" : "Sign up"}>
          <button className="back-btn" onClick={() => setView("home")}><Icon d={<path d="m14 6-6 6 6 6" />} size={20} /> Back to home</button>
          <div className="auth-card">
            <img className="auth-logo" src="/favicon.svg" alt="EchoClass logo" width="56" height="56" />
            <h1 className="auth-title">{view === "login" ? "Welcome back." : "Create your account."}</h1>
            <p className="lead-small">{view === "login" ? "Log in to create lessons and open My lessons." : "Start learning. Create lessons and save your mastery."}</p>
            <form className="auth-form" noValidate onSubmit={(e) => {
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
              if (Object.keys(errs).length) return;
              setAuthed(true); setNavOpen(false); setAuthNote(""); setForgotNote(""); setView("app"); window.scrollTo({ top: 0 });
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
              <p className="muted auth-demo-note">Demo account for now. No password is stored.</p>
              {authNote && <p className="form-error" role="status">{authNote}</p>}
              <button className="btn btn-big btn-full" type="submit">{view === "login" ? "Log in" : "Sign up"}</button>
            </form>
            <div className="auth-divider" aria-hidden="true"><span>or</span></div>
            <button className="btn btn-ghost btn-full" onClick={() => openLesson(DEMO)}>Try demo lesson, no account needed</button>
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
              <p className="lead">Teacher that fits in your ear.</p>
              <div className="cta-row">
                <Button className="h-[54px] rounded-full px-8 text-[17px] font-semibold text-black shadow-none" onClick={() => openLesson(DEMO)}>Start demo</Button>
                <Button variant="secondary" className="h-[54px] rounded-full px-8 text-[17px] font-semibold shadow-none" onClick={requireAuth}>Create lesson</Button>
              </div>
              <article className="hero-lesson">
                <img src="/favicon.svg" alt="" width="52" height="52" />
                <div className="lesson-meta">
                  <h2>Photosynthesis: How Plants Make Food</h2>
                  <p>Biology · Demo lesson · Two voices</p>
                </div>
                <button className="play-btn play-small" aria-label="Play demo lesson" onClick={() => openLesson(DEMO)}><PlayIcon size={22} /></button>
              </article>
              <div className="product-preview" aria-label="EchoClass lesson preview">
                <div className="preview-head"><span>Biology · Photosynthesis</span><span>Demo lesson · No account needed</span></div>
                <div className="preview-body">
                  <img src="/favicon.svg" alt="" width="72" height="72" />
                  <div>
                    <h2>Photosynthesis: How Plants Make Food</h2>
                    <p>Kavi and Jordan · Plain words · Chapters and transcript</p>
                  </div>
                  <button className="play-btn play-small" aria-label="Open demo lesson player" onClick={() => openLesson(DEMO)}><PlayIcon size={22} /></button>
                </div>
                <div className="preview-progress" aria-hidden="true"><span /></div>
                <ol className="preview-chapters">
                  <li><span>1</span>What photosynthesis is</li>
                  <li><span>2</span>What the plant needs</li>
                  <li><span>3</span>What the plant makes</li>
                </ol>
                <p className="preview-note">Real voices from your phone or browser. Press play and hear Kavi and Jordan. Transcript and quiz follow along.</p>
              </div>
            </div>
          </section>

          <section className="wrap" id="features">
            <h2 className="section-title">Features</h2>
            <p className="lead-small">Built for one job: understand the topic, find the weak part, fix only that part.</p>
            <div className="features-grid">
              {[
                ["Podcast lesson, plain words", "Two voices explain one topic step by step. No long grammar. Listen while you walk, cook, or ride."],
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
                ["1", "Listen", "Type a topic or use your handout. Hear a short two-voice lesson in plain words, with chapters and a transcript you can follow."],
                ["2", "Answer", "One question at a time. Say how sure you are, then check. You get the reason at once, with encouragement."],
                ["3", "Master", "Parts that are not yet clear become weak parts. EchoClass reteaches only those parts, simpler, then checks you again. Your mastery score rises."],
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
                ["Is the demo free?", "Yes. The Photosynthesis demo lesson and quiz are free to try here, no account needed."],
                ["Do I need an account?", "The demo lesson is open to everyone. Create lesson and My lessons need log in or sign up first. Accounts are demo for now and no password is stored. Lessons you make are saved on this phone only."],
                ["Can the lesson make a mistake?", "Yes. AI can make mistakes. Always check the lesson against your handout, and tell your lecturer if something does not match."],
                ["What happens when I am not yet correct?", "No shame. EchoClass marks that part as weak, reteaches only that part in simpler words, then asks you again gently. Your mastery score shows before and after."],
              ].map(([q,a])=>(
                <details className="faq-item" key={q}><summary>{q}</summary><p>{a}</p></details>
              ))}
            </div>
          </section>


          <section className="wrap">
            <div className="cta-card">
              <h2>Start with one topic.</h2>
              <p>Listen. Answer. Master. Teacher that fits in your ear.</p>
              <div className="cta-row">
                <Button className="h-[54px] rounded-full px-8 text-[17px] font-semibold text-black shadow-none" onClick={() => { setAuthNote(""); setView("signup"); }}>Sign up</Button>
                <Button variant="secondary" className="h-[54px] rounded-full px-8 text-[17px] font-semibold shadow-none" onClick={() => { setAuthNote(""); setView("login"); }}>Log in</Button>
              </div>
              <p className="cta-note">Demo lesson is open. Create lesson and My lessons open after log in or sign up.</p>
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
                The demo lesson above is real: Photosynthesis, with real browser voices, quiz,
                and reteach of only the weak part.
              </p>
            </div>
          </section>
        </>
      )}

      {view === "app" && authed && (
        <section className="wrap create-shell" aria-label="Create lesson">
          <div className="create-layout">
          <div className="create-main">
          <p className="eyebrow">Your EchoClass</p>
          <h1 className="auth-title">Create lesson</h1>
          <p className="lead-small">Type one topic. Hear it in plain words, answer, master the weak parts.</p>

          <form className="create-form" id="create" onSubmit={createLesson} noValidate>
            <label htmlFor="topic">Topic</label>
            <input id="topic" name="topic" type="text" placeholder="Photosynthesis"
              value={form.topic} aria-invalid={!!formError} aria-describedby={formError ? "err-topic" : undefined}
              onChange={(e) => { setForm({ ...form, topic: e.target.value }); if (formError) setFormError(""); }} autoComplete="off" />
            {formError && <p className="field-error" id="err-topic" role="alert">{formError}</p>}

            <label htmlFor="course">Course <span className="optional">(optional)</span></label>
            <input id="course" name="course" type="text" placeholder="Biology"
              value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })} autoComplete="off" />

            <span className="create-label" id="level-label">Level</span>
            <div className="segmented" role="radiogroup" aria-labelledby="level-label">
              {["Simple", "Exam", "Deep"].map((l) => (
                <button key={l} type="button" role="radio" aria-checked={form.level === l}
                  className={form.level === l ? "segmented-on" : ""}
                  onClick={() => setForm({ ...form, level: l })}>{l}</button>
              ))}
            </div>
            <p className="level-note">
              {form.level === "Simple" && "Simple: short lesson, everyday words first."}
              {form.level === "Exam" && "Exam: definition, numbered points, one example."}
              {form.level === "Deep" && "Deep: more detail and the common traps."}
            </p>

            <span className="create-label">Handout <span className="optional">(optional)</span></span>
            <button type="button" className="upload-area" aria-describedby={uploadNote ? "upload-note" : undefined}
              onClick={() => setUploadNote("Handout upload is the next step, not ready yet. Type the topic above and EchoClass will make a real lesson now. Nothing is uploaded.")}>
              <span className="upload-icon" aria-hidden="true">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 16V5"/><path d="m7 10 5-5 5 5"/><path d="M5 20h14"/></svg>
              </span>
              <span><strong>Add handout</strong><small>Photo or PDF · Next step, not ready yet</small></span>
            </button>
            {uploadNote && <p className="auth-note" id="upload-note" role="status">{uploadNote}</p>}

            <Button type="submit" isDisabled={creating} className="h-[54px] w-full rounded-full text-[17px] font-semibold text-black shadow-none create-submit">{creating ? "Making your lesson…" : "Create lesson"}</Button>
            <p className="muted create-note" role="status">{creating ? "Kavi and Jordan are preparing plain words. Breathe, this takes a few seconds." : "Real lesson, made for your topic. AI can make mistakes, check against your handout."}</p>
          </form>
          </div>

          <aside className="create-side">
          <section id="lessons" aria-label="My lessons">
            <h2 className="section-title">My lessons</h2>
            <div className="lesson-list">
              <article className="lesson-row">
                <img src="/favicon.svg" alt="" width="52" height="52" />
                <div className="lesson-meta">
                  <h3>Photosynthesis: How Plants Make Food</h3>
                  <p>Biology · Demo lesson{saved.find((s) => s.id === DEMO.id)?.mastery != null ? ` · Mastery ${saved.find((s) => s.id === DEMO.id).mastery}%` : " · Mastery after quiz"}</p>
                </div>
                <button className="btn btn-small" onClick={() => openLesson(DEMO)}>Open</button>
              </article>
              {saved.filter((s) => s.id !== DEMO.id).map((s) => (
                <article className="lesson-row" key={s.id}>
                  <img src="/favicon.svg" alt="" width="52" height="52" />
                  <div className="lesson-meta">
                    <h3>{s.topic}</h3>
                    <p>{s.course} · {s.level}{s.mastery !== null && s.mastery !== undefined ? ` · Mastery ${s.mastery}%` : " · Not finished yet"}</p>
                  </div>
                  <button className="btn btn-small" onClick={() => (s.lesson ? openLesson(s.lesson) : (setForm({ topic: s.topic, course: s.course, level: s.level }), setFormError("This old lesson has no saved content. Tap Create lesson to make it real.")))}>Open</button>
                  <button className="btn btn-ghost btn-small" onClick={() => deleteSaved(s.id)} aria-label={`Delete lesson ${s.topic}`}>Delete</button>
                </article>
              ))}
            </div>
            <p className="muted lessons-note">
              {saved.length === 0
                ? "No lesson created yet. Lessons you create are saved on this phone only."
                : "Saved on this phone only. Nothing is uploaded."}
            </p>
          </section>
          </aside>
          </div>
        </section>
      )}

      {view !== "home" && view !== "login" && view !== "signup" && view !== "app" && (
        <section className="wrap app-shell">
          <button className="back-btn" onClick={() => { stopVoice(); setView(authed ? "app" : "home"); }}>
            <Icon d={<path d="m14 6-6 6 6 6" />} size={20} /> Back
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
            <p className="eyebrow">{lesson.course} · {lesson.level}</p>
            <h1 className="player-title">{lesson.topic}</h1>
            <p className="player-sub">Kavi and Jordan · Two voices · Plain words</p>
            <p className="sweet-line">Take your time. Pause anytime. One topic only.</p>
            <p className="demo-label">Real voices from your phone or browser. Voice sound can change by device. Transcript is always here.</p>
            {voiceNote && <p className="auth-note" role="status">{voiceNote}</p>}
            <div className="artwork artwork-big">
              <img src="/favicon.svg" alt="EchoClass logo: orange echo arcs forming a C with a black play button" />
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
              {[0.75, 1, 1.25, 1.5].map((sp) => (
                <button key={sp} className={`pill ${speed === sp ? "pill-on" : ""}`} aria-pressed={speed === sp} onClick={() => changeSpeed(sp)}>
                  {sp}×
                </button>
              ))}
              <button className="pill" aria-label="Stop voice" onClick={stopVoice}>Stop</button>
            </div>
            <p className="muted center" role="status">{voiceState === "playing" ? `Now speaking: ${lesson.transcript[currentLine]?.who}` : voiceState === "paused" ? "Paused. Tap play to resume." : "Tap play. Kavi and Jordan will speak line by line."}</p>
            {ended && <p className="sweet-line" role="status">Lesson finished. Beautiful work. Now answer gently.</p>}
            <button className="btn btn-big btn-full" onClick={startQuiz}>I am ready. Answer quiz</button>
          </div>

          <div className="player-side">
            <h2 className="side-title">Chapters</h2>
            <ol className="chapter-list">
              {lesson.chapters.map((c, i) => (
                <li key={c.line}>
                  <button className={`chapter ${i === activeChapter ? "chapter-on" : ""}`} onClick={() => seekLine(c.line)} aria-current={i === activeChapter ? "true" : undefined}>
                    <span className="chapter-time">Line {c.line + 1}</span>
                    <span>{c.title}</span>
                  </button>
                </li>
              ))}
            </ol>

            <h2 className="side-title">Transcript</h2>
            <div className="transcript">
              {lesson.transcript.map((line, i) => (
                <button key={i} className={`line ${i === currentLine ? "line-on" : ""}`} onClick={() => seekLine(i)} aria-current={i === currentLine ? "true" : undefined}>
                  <span className="line-who">{line.who} · Line {i + 1}</span>
                  <span>{line.text}</span>
                </button>
              ))}
            </div>

            <h2 className="side-title">Key points</h2>
            <ul className="key-points">
              {lesson.keyPoints.map((k) => <li key={k}>{k}</li>)}
            </ul>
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
                <button key={o} className={cls} aria-pressed={picked === i} disabled={checked} onClick={() => setPicked(i)}>
                  <span className="option-letter" aria-hidden="true">{"ABC"[i]}</span>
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
              <h2>{isCorrect ? ["Yes. That one is yours.", "Beautiful. Keep going.", "Correct. You are getting it.", "Yes. Small win, real win.", "Correct. Almost there."][qi] : "Not yet. We will fix this together."}</h2>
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
              You already did the hard part. Read this in simpler words, then answer again.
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
                  <button key={o} className={cls} aria-pressed={pick === i} disabled={fixed}
                    onClick={() => setReteachPicks({ ...reteachPicks, [idx]: i })}>
                    <span className="option-letter" aria-hidden="true">{"ABC"[i]}</span>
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
          <h1 className="quiz-q mastery-title">Sweet. You mastered this lesson.</h1>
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
            <strong>Next review: tomorrow.</strong> Answer the same {lesson.quiz.length} questions from memory. Short and sweet.
          </p>

          <div className="mastery-actions">
            <button className="btn btn-big" onClick={requireAuth}>Create another lesson</button>
            <button className="btn btn-ghost btn-big" onClick={() => {
              if (authed) { setView("app"); setTimeout(() => document.getElementById("lessons")?.scrollIntoView({ behavior: "smooth" }), 50); }
              else requireAuth();
              window.scrollTo({ top: 0 });
            }}>My lessons</button>
          </div>
        </section>
      )}
      </div>

      <footer>
        <div className="footer-grid">
          <div className="footer-col footer-about">
            <div className="footer-brand"><img src="/favicon.svg" alt="" width="30" height="30" /><span>EchoClass</span></div>
            <p>Listen. Answer. Master.<br />Teacher that fits in your ear.</p>
          </div>
          <nav className="footer-col" aria-label="Product">
            <h2>Product</h2>
            <a href="#features" onClick={() => setView("home")}>Features</a>
            <a href="#how" onClick={() => setView("home")}>How it works</a>
            <a href="#faq" onClick={() => setView("home")}>FAQ</a>
            <button onClick={() => openLesson(DEMO)}>Demo lesson</button>
          </nav>
          <nav className="footer-col" aria-label="Account">
            <h2>Account</h2>
            <button onClick={() => { setAuthNote(""); setView("login"); }}>Log in</button>
            <button onClick={() => { setAuthNote(""); setView("signup"); }}>Sign up</button>
            <button onClick={requireAuth}>Create lesson</button>
            <button onClick={requireAuth}>My lessons</button>
          </nav>
        </div>
        <p className="footer-note">Honest demo: no fake users, no fake numbers. Real browser voices, sound changes by device. AI can make mistakes, check against your handout.</p>
      </footer>
    </main>
  );
}
