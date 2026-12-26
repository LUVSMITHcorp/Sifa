// Sifa Lite: tiny server-rendered pages for basic phones and slow networks.
// No JavaScript needed in the browser. Works on Opera Mini, KaiOS, Nokia and older Android browsers.
const URL_ = "https://tmueehnkfphgqyjoimhl.supabase.co";
const ANON = "sb_publishable_JXEZhD0vadCppu8Goz5_Rg_UnSglfRa";
const SECRET = process.env.SUPABASE_SERVICE_KEY || "";

const CAT = {app:"Apps",school:"Schools",employer:"Employers",housing:"Housing",finance:"Banks and lenders",health:"Health",seller:"Sellers",telecom:"Telecoms",exam_body:"Exam bodies",other:"Other"};
const PL = {banned:"Banned",restricted:"Restricted",login:"Can't log in",messaging:"Can't send messages",outage:"Outage",blocked:"Blocked",scam:"Scam",fees:"Fees",safety:"Safety",fairness:"Fairness",pay:"Pay",conditions:"Conditions",service:"Service",other:"Other"};
const TL = {report:"Report",rating:"Rating",question:"Question",warning:"Warning",win:"Win",story:"Story",open_voice:"Open voice"};
const CTRY = ["Nigeria","Ghana","Kenya","South Africa","Egypt","Ethiopia","Iran","Russia","India","Pakistan","Turkey","Brazil","United States","United Kingdom","Other"];
const ERR = {rate_limited:"Too many posts from this phone. Try again later.",duplicate:"You already sent this a moment ago.",too_short:"Please write a little more.",entity_required:"Choose a name first.",problem_and_country_required:"Choose what happened and the country.",failed:"Something went wrong. Please try again."};

const esc = s => String(s == null ? "" : s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const cut = (s,n) => { s = String(s||""); return s.length > n ? s.slice(0,n-1) + "…" : s; };
const ago = t => { const s = Math.max(1,(Date.now()-new Date(t).getTime())/1000|0); return s<3600?(Math.max(1,s/60|0))+"m":s<86400?(s/3600|0)+"h":(s/86400|0)+"d"; };

const CSS = "body{font:18px/1.5 Arial,Helvetica,sans-serif;margin:0;background:#fff;color:#111}.w{padding:10px}.h{background:#0B1F3A;padding:10px;color:#fff}.h a{color:#fff;font-weight:bold;text-decoration:none;font-size:22px}.h small{color:#9fb0c8}a{color:#0645ad}h1{font-size:22px;margin:8px 0}h2{font-size:19px;margin:16px 0 6px;border-top:1px solid #ccc;padding-top:10px}.s{background:#eef3f8;padding:8px;margin:8px 0}input,select,textarea{font-size:18px;width:100%;padding:6px;margin:4px 0 10px;box-sizing:border-box}button{font-size:18px;padding:10px 16px;background:#12B76A;color:#0B1F3A;border:0;font-weight:bold}.p{border-top:1px solid #ccc;padding:8px 0}.t{font-size:14px;color:#555}.n{color:#0a7d48;font-weight:bold}.o{background:#fff4e5;padding:8px}.f{font-size:14px;color:#555;margin-top:20px}.hp{display:none}li{margin:4px 0}";

function page(title, body) {
  return "<!DOCTYPE html><html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>" + esc(title) + "</title><style>" + CSS + "</style></head><body><div class=\"h\"><a href=\"/lite\" accesskey=\"0\">Sifa</a> <small>lite</small></div><div class=\"w\">" + body + "<p class=\"f\">Sifa. Your name, protected. <a href=\"/\">Full site</a></p></div></body></html>";
}
const reply = (body, code) => ({ statusCode: code || 200, headers: {"Content-Type":"text/html; charset=utf-8","Cache-Control":"public, max-age=30"}, body });
const noCache = (body, code) => ({ statusCode: code || 200, headers: {"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store"}, body });

async function get(q) {
  const h = { apikey: ANON }; if (ANON.startsWith("eyJ")) h.Authorization = "Bearer " + ANON;
  const r = await fetch(URL_ + "/rest/v1/" + q, { headers: h });
  if (!r.ok) throw new Error("read " + r.status);
  return r.json();
}
async function rpc(name, body) {
  const h = { apikey: SECRET, "Content-Type": "application/json" };
  if (SECRET.startsWith("eyJ")) h.Authorization = "Bearer " + SECRET;
  const r = await fetch(URL_ + "/rest/v1/rpc/" + name, { method: "POST", headers: h, body: JSON.stringify(body) });
  const t = await r.text();
  if (r.ok) return t;
  const code = Object.keys(ERR).find(k => t.indexOf(k) > -1) || "failed";
  const e = new Error(code); e.code = code; throw e;
}

function postHtml(p, withMeToo) {
  let h = "<div class=\"p\"><div class=\"t\">" + esc(TL[p.type] || p.type) + (p.problem ? " · " + esc(PL[p.problem] || p.problem) : "") + (p.country ? " · " + esc(p.country) : "") + " · " + ago(p.created_at) + "</div>";
  if (p.entity) h += "<b><a href=\"/lite/e/" + esc(p.slug) + "\">" + esc(p.entity) + "</a></b><br>";
  if (p.body) h += esc(cut(p.body, 300));
  if (p.reply) h += "<div class=\"o\"><b>Reply from " + esc(p.entity || "the organisation") + ":</b> " + esc(cut(p.reply, 300)) + "</div>";
  if (withMeToo) h += "<form method=\"post\" action=\"/lite/metoo\"><input type=\"hidden\" name=\"p\" value=\"" + esc(p.id) + "\"><input type=\"hidden\" name=\"back\" value=\"" + esc(p.slug || "") + "\"><button>Happened to me too (" + esc(p.me_too || 0) + ")</button></form>";
  return h + "</div>";
}

async function home() {
  const [ents, wk, feed] = await Promise.all([
    get("public_entities?select=slug,name,category,reports_24h&order=reports_24h.desc,name.asc&limit=8"),
    get("public_week"),
    get("public_feed?order=created_at.desc&limit=6")
  ]);
  const w = wk[0] || { complaints: 0, countries: 0 };
  let b = "<h1>Your conversations, your voice.</h1>" +
    "<form method=\"get\" action=\"/lite/search\"><label>Check a name before you pay</label><input name=\"q\" placeholder=\"School, company, app\"><button>Search</button></form>" +
    "<p><a href=\"/lite/report\" accesskey=\"1\">1. Report a problem</a><br><a href=\"/lite/search?q=\" accesskey=\"2\">2. Browse the record</a></p>" +
    "<div class=\"s\"><span class=\"n\">" + esc(w.complaints) + "</span> reports. <span class=\"n\">" + esc(w.countries) + "</span> countries. One week.</div>";
  b += "<h2>Busiest this week</h2><ul>";
  ents.forEach(e => { b += "<li><a href=\"/lite/e/" + esc(e.slug) + "\">" + esc(e.name) + "</a> <span class=\"t\">" + esc(CAT[e.category] || "") + " · " + esc(e.reports_24h) + " today</span></li>"; });
  b += "</ul><h2>Latest</h2>" + (feed.length ? feed.map(p => postHtml(p, false)).join("") : "<p>Nothing posted yet. Be the first.</p>");
  return reply(page("Sifa lite", b));
}

async function search(q) {
  q = String(q || "").replace(/[*,()%]/g, " ").trim().slice(0, 60);
  let u = "public_entities?select=id,slug,name,category,reports_24h&order=reports_24h.desc,name.asc&limit=20";
  if (q) u += "&name=ilike.*" + encodeURIComponent(q) + "*";
  const rows = await get(u);
  let b = "<h1>" + (q ? "Results for “" + esc(q) + "”" : "The record") + "</h1><form method=\"get\" action=\"/lite/search\"><input name=\"q\" value=\"" + esc(q) + "\"><button>Search</button></form>";
  b += rows.length ? "<ul>" + rows.map(e => "<li><a href=\"/lite/e/" + esc(e.slug) + "\">" + esc(e.name) + "</a> <span class=\"t\">" + esc(CAT[e.category] || "") + "</span> · <a href=\"/lite/report?e=" + esc(e.id) + "\">Report</a></li>").join("") + "</ul>" : "<p>Nothing found for that name. That is not proof it is safe. Check official lists.</p>";
  return reply(page("Search · Sifa lite", b));
}

async function entity(slug) {
  const [e] = await get("public_entities?slug=eq." + encodeURIComponent(slug));
  if (!e) return reply(page("Not found", "<h1>Not found</h1><p><a href=\"/lite/search\">Search again</a></p>"), 404);
  const [st, gd, fd] = await Promise.all([
    get("public_status?entity_id=eq." + e.id + "&order=reports.desc"),
    get("public_guides?category=eq." + e.category + "&limit=2"),
    get("public_feed?entity_id=eq." + e.id + "&order=created_at.desc&limit=10")
  ]);
  const LV = { reported: "Reported", corroborated: "Corroborated", documented: "Documented" };
  const reg = e.registry_status === "listed" ? "Listed on " + (e.registry_source || "the official list") : e.registry_status === "not_listed" ? "Not found on " + (e.registry_source || "the official list") : e.registry_status === "revoked" ? "Removed from " + (e.registry_source || "the official list") : "Not yet checked against an official list.";
  let b = "<h1>" + esc(e.name) + "</h1><p class=\"t\">" + esc(CAT[e.category] || "") + " · " + esc(reg) + "</p><p><a href=\"/lite/report?e=" + esc(e.id) + "\" accesskey=\"1\">1. Report a problem with " + esc(e.name) + "</a></p>";
  b += "<h2>What people reported</h2>";
  b += st.length ? "<ul>" + st.map(s => "<li>" + esc(s.people) + (s.people == 1 ? " person" : " people") + ": " + esc((PL[s.problem] || s.problem).toLowerCase()) + ". <b>" + esc(LV[s.level] || s.level) + "</b>" + (s.acknowledged ? " · Acknowledged" : "") + "</li>").join("") + "</ul>" : "<p>No reports yet.</p>";
  if (gd.length) {
    b += "<h2>What to do</h2>";
    gd.forEach(g => { b += "<p><b>" + esc(g.title) + "</b></p><ol>" + (g.steps || []).map(s => "<li>" + esc(s.text || s.title) + "</li>").join("") + "</ol>"; });
  }
  b += "<h2>In their words</h2>" + (fd.length ? fd.map(p => postHtml(p, true)).join("") : "<p>Nothing posted yet.</p>");
  return reply(page(e.name + " · Sifa lite", b));
}

async function reportForm(eid) {
  const id = Number(eid);
  if (!id) {
    return reply(page("Report · Sifa lite", "<h1>Report a problem</h1><p>First find the name.</p><form method=\"get\" action=\"/lite/search\"><input name=\"q\" placeholder=\"School, company, app\"><button>Find it</button></form>"));
  }
  const [e] = await get("public_entities?id=eq." + id + "&select=id,name");
  if (!e) return reply(page("Not found", "<p>That name was not found. <a href=\"/lite/report\">Try again</a></p>"), 404);
  const opts = o => Object.keys(o).map(k => "<option value=\"" + esc(k) + "\">" + esc(o[k]) + "</option>").join("");
  const b = "<h1>Report: " + esc(e.name) + "</h1><form method=\"post\" action=\"/lite/report\"><input type=\"hidden\" name=\"e\" value=\"" + esc(e.id) + "\">" +
    "<label>What happened</label><select name=\"problem\">" + opts(PL) + "</select>" +
    "<label>Country</label><select name=\"country\">" + CTRY.map(c => "<option>" + esc(c) + "</option>").join("") + "</select>" +
    "<label>In your words (optional)</label><textarea name=\"body\" rows=\"5\" maxlength=\"1000\"></textarea>" +
    "<input class=\"hp\" name=\"website\" tabindex=\"-1\" autocomplete=\"off\">" +
    "<button>Send report</button></form><p class=\"t\">No name or account needed. Say what happened to you. Leave out names of private people.</p>";
  return noCache(page("Report · Sifa lite", b));
}

function parseForm(event) {
  let raw = event.body || "";
  if (event.isBase64Encoded) raw = Buffer.from(raw, "base64").toString("utf8");
  const out = {}; new URLSearchParams(raw).forEach((v, k) => { out[k] = v; }); return out;
}
const clientIp = ev => (ev.headers["x-nf-client-connection-ip"] || (ev.headers["x-forwarded-for"] || "").split(",")[0].trim() || "0");

async function postReport(event) {
  const f = parseForm(event);
  if (f.website) return noCache(page("Thank you", "<h1>Thank you</h1><p>Counted.</p>"));
  if (!SECRET) return noCache(page("Sifa lite", "<h1>Not ready yet</h1><p>Posting from lite is being set up. Please use the <a href=\"/\">full site</a>.</p>"), 503);
  try {
    await rpc("lite_post", { p_ip: clientIp(event), p_type: "report", p_entity: Number(f.e), p_problem: f.problem, p_country: f.country, p_body: f.body || "" });
    return noCache(page("Thank you", "<h1>Thank you</h1><p>Your report is counted. Your number is never shown.</p><p><a href=\"/lite\">Back to Sifa</a></p>"));
  } catch (err) {
    return noCache(page("Sifa lite", "<h1>Could not send</h1><p>" + esc(ERR[err.code] || ERR.failed) + "</p><p><a href=\"/lite/report?e=" + esc(f.e) + "\">Try again</a></p>"), 400);
  }
}

async function postMeToo(event) {
  const f = parseForm(event);
  const back = f.back ? "/lite/e/" + encodeURIComponent(f.back) : "/lite";
  if (!SECRET) return noCache(page("Sifa lite", "<p>Not ready yet. <a href=\"" + esc(back) + "\">Back</a></p>"), 503);
  try {
    await rpc("lite_corroborate", { p_ip: clientIp(event), p_post: Number(f.p) });
    return noCache(page("Thank you", "<h1>Counted</h1><p>Thank you. It was added.</p><p><a href=\"" + esc(back) + "\">Back</a></p>"));
  } catch (err) {
    return noCache(page("Sifa lite", "<p>" + esc(ERR[err.code] || ERR.failed) + "</p><p><a href=\"" + esc(back) + "\">Back</a></p>"), 400);
  }
}

exports.handler = async (event) => {
  try {
    const u = new URL(event.rawUrl || ("https://x" + event.path + (event.rawQuery ? "?" + event.rawQuery : "")));
    const path = u.pathname.replace(/\/+$/, "") || "/";
    const m = event.httpMethod;
    if (m === "POST") {
      if (path === "/lite/report") return await postReport(event);
      if (path === "/lite/metoo") return await postMeToo(event);
      return reply(page("Not found", "<p>Not found.</p>"), 404);
    }
    if (path === "/lite") return await home();
    if (path === "/lite/search") return await search(u.searchParams.get("q"));
    if (path === "/lite/report") return await reportForm(u.searchParams.get("e"));
    const e = path.match(/^\/lite\/e\/(.+)$/);
    if (e) return await entity(decodeURIComponent(e[1]));
    return reply(page("Not found", "<p>Not found. <a href=\"/lite\">Sifa lite</a></p>"), 404);
  } catch (err) {
    return noCache(page("Sifa lite", "<h1>Could not load</h1><p>Please try again in a moment.</p>"), 502);
  }
};
