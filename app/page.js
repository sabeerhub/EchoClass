"use client";
import {useState} from "react";
const steps=[["1 · Listen","Upload a handout or type a topic. Get a short two-voice podcast lesson in plain words."],["2 · Answer","A quiz checks what you really understood, one question at a time."],["3 · Master","EchoClass reteaches only your weak parts, simpler, until your mastery score rises."]];
export default function Home(){
 const [picked,setPicked]=useState(null);
 const options=["A chat app","System software that manages hardware","The phone screen"];
 return(<main>
  <nav><div className="brand"><img src="/favicon.svg" alt=""/>EchoClass</div><a className="btn" href="#demo">Try demo</a></nav>
  <div className="wrap">
   <h1>Listen. Answer. <span className="orange">Master.</span></h1>
   <p className="lead">Teacher that fits in your ear. For students with too many courses and no time. Upload a handout, hear the lesson, answer the quiz, master the weak parts.</p>
   <p><a className="btn" href="#demo">Try the demo lesson</a></p>
   <section className="grid">{steps.map(([t,d])=>(<article className="card" key={t}><b>{t}</b><h3>{t.split("· ")[1]}</h3><p>{d}</p></article>))}</section>
   <section className="demo" id="demo">
    <h2>Demo: CSC308 Operating Systems</h2>
    <p>Lesson heard. Now answer.</p>
    <h3>What is an operating system?</h3>
    {options.map((o,i)=>(<button key={o} className={"opt"+(picked===i&&i===1?" right":"")} onClick={()=>setPicked(i)}>{o}</button>))}
    {picked!==null&&<p role="status">{picked===1?"Correct. Definition first, then the five jobs, then one example. That earns exam marks.":"Not yet. Reteach: an operating system is system software that manages hardware and serves apps. Try again."}</p>}
   </section>
   <section className="card"><h3>Built honest</h3><p>No fake users, no fake numbers. EchoClass will be tested with 10 real students and the before and after scores published.</p></section>
  </div>
  <footer>EchoClass · Listen. Answer. Master.</footer>
 </main>)}
