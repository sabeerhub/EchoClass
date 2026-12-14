// Server only voice route. Teacher voice is calm and measured, close to the Muse speaking style Sabeer asked for. Exact Muse voice has no public API, so this is the closest SpeechifyAI voice, not a copy. The SpeechifyAI key lives in the Amplify
// environment variable SPEECHIFY_API_KEY and never reaches the browser,
// the repo, or chat. If the key is missing or SpeechifyAI fails, the
// client falls back to the phone browser voice.
export const runtime = "nodejs";

const VOICES = { Teacher: "beatrice_32", Student: "wyatt_32" };

export async function POST(request) {
  const key = process.env.SPEECHIFY_API_KEY;
  if (!key) return Response.json({ error: "voice_not_configured" }, { status: 503 });
  let body;
  try { body = await request.json(); } catch { return Response.json({ error: "bad_request" }, { status: 400 }); }
  const text = String(body?.text || "").trim().slice(0, 600);
  const who = body?.who === "Student" ? "Student" : "Teacher";
  if (!text) return Response.json({ error: "bad_request" }, { status: 400 });
  try {
    const res = await fetch("https://api.speechify.ai/v1/audio/speech", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ input: text, voice_id: VOICES[who], model: "simba-3.5", audio_format: "mp3" }),
    });
    if (!res.ok) return Response.json({ error: "voice_failed" }, { status: 502 });
    const data = await res.json();
    if (!data?.audio_data) return Response.json({ error: "voice_failed" }, { status: 502 });
    const bytes = Buffer.from(data.audio_data, "base64");
    return new Response(bytes, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "private, max-age=86400" } });
  } catch {
    return Response.json({ error: "voice_failed" }, { status: 502 });
  }
}
