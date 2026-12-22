// POST /api/track  { type: "visit"|"play"|"captcha_complete", game, session, mistakes, result_id }
const GAMES = new Set(["animal-battle", "random-battle", "not-a-robot"]);
const SCORE = [100, 85, 70, 55, 40, 20];
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store" } });
const sha = async (t) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)))].map((x) => x.toString(16).padStart(2, "0")).join("");

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ error: "db_not_configured" }, 503);
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== new URL(request.url).host) return json({ error: "forbidden" }, 403);
  let b;
  try { b = await request.json(); } catch { return json({ error: "bad_json" }, 400); }
  const type = b && b.type, game = b && b.game;
  if (!["visit", "play", "captcha_complete"].includes(type)) return json({ error: "bad_type" }, 400);
  if (type !== "visit" && !GAMES.has(game)) return json({ error: "bad_game" }, 400);
  const session = typeof b.session === "string" && /^[\w-]{8,64}$/.test(b.session) ? b.session : null;

  const ip = request.headers.get("CF-Connecting-IP") || "0";
  const salt = env.HASH_SALT || "";
  const now = new Date(), iso = now.toISOString(), day = iso.slice(0, 10), month = day.slice(0, 7), win = Math.floor(now / 60000);
  const DB = env.DB;

  // Rate limit: 40 requests / minute / (hashed) IP.
  const rk = await sha("rl|" + ip + "|" + salt);
  await DB.prepare("INSERT INTO rate_limits(key,win,count) VALUES(?,?,1) ON CONFLICT(key,win) DO UPDATE SET count=count+1").bind(rk, win).run();
  const rl = await DB.prepare("SELECT count FROM rate_limits WHERE key=? AND win=?").bind(rk, win).first();
  if (rl && rl.count > 40) return json({ error: "rate_limited" }, 429);
  if (Math.random() < 0.05) await DB.prepare("DELETE FROM rate_limits WHERE win<?").bind(win - 10).run();

  if (type === "visit") {
    const vh = await sha("v|" + ip + "|" + (request.headers.get("user-agent") || "") + "|" + day + "|" + salt);
    const ins = await DB.prepare("INSERT OR IGNORE INTO daily_visitors(day,hash) VALUES(?,?)").bind(day, vh).run();
    if (ins.meta.changes === 1) {
      await DB.batch([
        DB.prepare("UPDATE totals SET value=value+1 WHERE key='visitors'"),
        DB.prepare("INSERT INTO daily_stats(day,visitors) VALUES(?,1) ON CONFLICT(day) DO UPDATE SET visitors=visitors+1").bind(day),
        DB.prepare("INSERT INTO monthly_stats(month,visitors) VALUES(?,1) ON CONFLICT(month) DO UPDATE SET visitors=visitors+1").bind(month),
        DB.prepare("DELETE FROM daily_visitors WHERE day<?").bind(day),
      ]);
    }
    return json({ ok: true });
  }

  if (type === "play") {
    const st = [
      DB.prepare("UPDATE totals SET value=value+1 WHERE key='plays'"),
      DB.prepare("INSERT INTO game_stats(game,plays,last_played) VALUES(?,1,?) ON CONFLICT(game) DO UPDATE SET plays=plays+1,last_played=excluded.last_played").bind(game, iso),
      DB.prepare("INSERT INTO daily_stats(day,plays) VALUES(?,1) ON CONFLICT(day) DO UPDATE SET plays=plays+1").bind(day),
      DB.prepare("INSERT INTO monthly_stats(month,plays) VALUES(?,1) ON CONFLICT(month) DO UPDATE SET plays=plays+1").bind(month),
      DB.prepare("INSERT INTO play_log(game,at) VALUES(?,?)").bind(game, iso),
      DB.prepare("DELETE FROM play_log WHERE id <= (SELECT MAX(id)-200 FROM play_log)"),
    ];
    if (session) st.push(DB.prepare("INSERT INTO game_sessions(id,game,plays,first_at,last_at) VALUES(?,?,1,?,?) ON CONFLICT(id,game) DO UPDATE SET plays=plays+1,last_at=excluded.last_at").bind(session, game, iso, iso));
    await DB.batch(st);
    return json({ ok: true });
  }

  // captcha_complete: the percentage is recomputed server-side from the mistake count.
  const m = Number.isInteger(b.mistakes) && b.mistakes >= 0 && b.mistakes <= 99 ? b.mistakes : null;
  if (m === null || typeof b.result_id !== "string" || !/^NAR-[A-Z0-9]{4,10}$/.test(b.result_id)) return json({ error: "bad_result" }, 400);
  const ins = await DB.prepare("INSERT OR IGNORE INTO captcha_results(result_id,mistakes,human_percent,created_at) VALUES(?,?,?,?)").bind(b.result_id, m, SCORE[Math.min(m, 5)], iso).run();
  if (ins.meta.changes === 1) await DB.prepare("UPDATE totals SET value=value+1 WHERE key='captcha_completed'").run();
  return json({ ok: true });
}
