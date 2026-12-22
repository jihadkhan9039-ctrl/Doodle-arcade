// GET /api/stats : public, read-only aggregate numbers.
const json = (o, s = 200, c = "public, max-age=30") => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": c } });
export async function onRequestGet({ env }) {
  if (!env.DB) return json({ error: "db_not_configured" }, 503, "no-store");
  const DB = env.DB, now = new Date().toISOString(), day = now.slice(0, 10), month = day.slice(0, 7);
  try {
    const [t, g, d, mo, r, c] = await DB.batch([
      DB.prepare("SELECT key,value FROM totals"),
      DB.prepare("SELECT game,plays FROM game_stats ORDER BY plays DESC LIMIT 20"),
      DB.prepare("SELECT visitors,plays FROM daily_stats WHERE day=?").bind(day),
      DB.prepare("SELECT visitors,plays FROM monthly_stats WHERE month=?").bind(month),
      DB.prepare("SELECT game,MAX(at) AS at FROM play_log GROUP BY game ORDER BY at DESC LIMIT 5"),
      DB.prepare("SELECT COUNT(*) AS n, COALESCE(AVG(mistakes),0) AS m FROM captcha_results"),
    ]);
    const tot = Object.fromEntries(t.results.map((x) => [x.key, x.value]));
    return json({
      visitors: tot.visitors || 0, plays: tot.plays || 0,
      games: g.results, today: d.results[0] || { visitors: 0, plays: 0 }, month: mo.results[0] || { visitors: 0, plays: 0 },
      recent: r.results.map((x) => ({ game: x.game, at: x.at.slice(0, 16).replace("T", " ") })),
      captcha: { completed: tot.captcha_completed || 0, avg_mistakes: Math.round(c.results[0].m * 10) / 10 },
    });
  } catch (e) { return json({ error: "query_failed" }, 500, "no-store"); }
}
