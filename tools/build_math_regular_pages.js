// 정규수학 단원별 정적 페이지 생성 (검색 로봇이 본문을 바로 읽도록).
// 개념·예제 풀이·한눈에 정리만 싣고, 템플릿 생성 연습문제와 유제는 제외(뷰어 링크로 안내).
// 실행: node tools/build_math_regular_pages.js [단원id 예: h7-01]
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "..");
const MR = path.join(ROOT, "math-regular");
const marked = require(path.join(MR, "assets/marked.umd.js")).marked || require(path.join(MR, "assets/marked.umd.js"));
const katex = require(path.join(MR, "assets/katex/katex.min.js"));
const tcCss = fs.readFileSync(path.join(ROOT, "tools/build_techcode.py"), "utf8").match(/CSS = """([\s\S]*?)"""/)[1];
const tpl = fs.readFileSync(path.join(ROOT, "techcode.html"), "utf8").replace(tcCss, "");
const cat = JSON.parse(fs.readFileSync(path.join(MR, "catalog.json"), "utf8"));
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const BOX = { "문제": ["problem", "📝"], "생각 길잡이": ["guide", "🧭"], "핵심": ["key", "💡"], "정석": ["key", "💡"], "조심": ["warn", "⚠️"], "주의": ["warn", "⚠️"],
  "왜 그럴까?": ["why", "🤔"], "알아 두기": ["note", "📎"], "참고": ["note", "📎"], "기억해요": ["remember", "🔖"], "확인 문제": ["check", "✅"], "복습": ["note", "📎"] };

function mdToHtml(md) {
  const math = [];
  const keep = (tex, display) => `@@MATH${math.push({ tex, display }) - 1}@@`;
  md = md.replace(/^([ \t]*)```math\n([\s\S]*?)\n[ \t]*```/gm, (_, ind, tex) => ind + keep(tex.replace(new RegExp("^" + ind, "gm"), ""), true));
  md = md.replace(/\$\$([\s\S]+?)\$\$/g, (_, t) => keep(t, true));
  md = md.replace(/\$([^$\n]+?)\$/g, (_, t) => keep(t, false));
  let html = marked.parse(md, { gfm: true });
  html = html.replace(/@@MATH(\d+)@@/g, (_, i) => {
    const m = math[+i];
    try { return katex.renderToString(m.tex, { displayMode: m.display, throwOnError: false, strict: false, output: "html" }); }
    catch { return `<code>${esc(m.tex)}</code>`; }
  });
  return html;
}

// 정적 페이지에 싣지 않을 부분을 제거: 연습문제 세트 전체, 예제 안의 '비슷한 유형'
function trim(md) {
  const parts = md.split(/\n(?=## )/);
  const keep = [];
  for (const p of parts) {
    if (/^## 연습문제/.test(p)) continue;
    keep.push(/^## (필수\s*)?예제/.test(p) ? p.replace(/\n### 비슷한 유형[\s\S]*$/, "\n") : p);
  }
  return keep.join("\n").replace(/\n---\s*(?=\n##|\s*$)/g, "\n");
}

function decorate(html, imgBase) {
  html = html.replace(/<blockquote>\n?([\s\S]*?)<\/blockquote>/g, (m, inner) => {
    const lab = inner.match(/^<p><strong>([^<]+)<\/strong>\s*/);
    if (lab && lab[1].trim() === "이 단원에서 배워요") return inner.replace(lab[0], "<p>").replace(/^<p>(?:\s*<br\s*\/?>)?/, '<div class="goals"><b>이 단원에서 배워요</b><p>') + "</div>";
    if (!lab || !BOX[lab[1].trim()]) return m;
    const [cls, ic] = BOX[lab[1].trim()];
    return `<div class="box ${cls}"><div class="lab"><i>${ic}</i>${esc(lab[1].trim())}</div><p>${inner.slice(lab[0].length)}</div>`;
  });
  html = html.replace(/<p><strong>풀이<\/strong><\/p>/g, '<p class="soltitle">✍️ 풀이</p>')
             .replace(/<p><strong>답<\/strong>/g, '<p class="answer"><strong>답</strong>')
             .replace(/<ol>/g, '<ol class="steps">')
             .replace(/<table>/g, '<div class="tw"><table>').replace(/<\/table>/g, "</table></div>");
  html = html.replace(/<img src="([^"]+)"/g, (m, s) => /^(https?:|data:|\/)/.test(s) ? m : `<img loading="lazy" src="${imgBase}${encodeURI(s)}"`);
  return html;
}

const CSS = `<style>
.katex{font-size:1.08em}.katex-display{overflow-x:auto;overflow-y:hidden;padding:6px 0}
.mr main{max-width:820px;margin:0 auto;padding:24px 20px 8px;line-height:1.85;font-size:16.5px}
.mr h1{font-size:30px;line-height:1.3;margin:0 0 8px;letter-spacing:-.02em}
.mr h2{font-size:22px;margin:38px 0 10px;padding-top:6px;border-top:1px solid var(--grid)}
.mr .crumb{font-size:14px;color:var(--ink-soft);margin:0 0 12px}.mr .crumb a{color:var(--ink-soft)}
.mr .lead{color:var(--ink-soft);margin:0 0 6px}
.mr .cta{display:flex;flex-wrap:wrap;gap:10px;margin:18px 0 8px}
.mr .btn{display:inline-flex;align-items:center;min-height:44px;font-weight:700;padding:10px 18px;border-radius:8px;border:1px solid #4156d6;background:#4156d6;color:#fff;text-decoration:none}
.mr .btn.ghost{background:#fff;color:#4156d6}
.mr img{max-width:100%;height:auto;display:block;margin:12px auto}
.mr .box{border:1px solid var(--grid);border-left-width:5px;border-radius:8px;background:#fff;padding:10px 16px;margin:14px 0}
.mr .box .lab{font-weight:700;font-size:14px;margin-bottom:2px}.mr .box .lab i{font-style:normal;margin-right:6px}
.mr .box p{margin:.3em 0}
.mr .box.problem{border-left-color:#4156d6}.mr .box.guide{border-left-color:#E0A800;background:#FFFBEA}.mr .box.key{border-left-color:#1E8E5A;background:#F1FAF5}
.mr .box.warn{border-left-color:#C03B3B;background:#FDF2F2}.mr .box.why,.mr .box.note,.mr .box.remember,.mr .box.check{border-left-color:#7B8BB8;background:#F6F8FD}
.mr .goals{background:#EEF2FF;border-radius:10px;padding:12px 18px;margin:16px 0}.mr .goals p{margin:.3em 0}
.mr .soltitle{font-weight:700;margin:14px 0 2px}.mr ol.steps{padding-left:22px;margin:4px 0}.mr ol.steps li{margin:4px 0}
.mr .answer{background:#FFF7CC;border-radius:8px;padding:6px 12px;margin:10px 0;display:inline-block}
.mr .tw{overflow-x:auto;margin:14px 0}.mr table{border-collapse:collapse;min-width:60%}.mr th,.mr td{border:1px solid var(--grid);padding:7px 12px;text-align:left}.mr th{background:#EEF2FF}
.mr .more{background:#F6F8FD;border:1px solid var(--grid);border-radius:10px;padding:14px 18px;margin:34px 0 14px}
.mr .pn{display:flex;justify-content:space-between;gap:12px;margin:24px 0 10px;font-size:15px}.mr .pn a{color:#4156d6}
.mr .idx h2{border:0;margin:28px 0 6px;font-size:21px}.mr .idx ul{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:8px 18px}
.mr .idx li a{display:block;padding:8px 12px;border:1px solid var(--grid);border-radius:8px;background:#fff;color:var(--ink);text-decoration:none}.mr .idx li a:hover{border-color:#4156d6}
.mr .idx li small{display:block;color:var(--ink-soft)}
</style>
<link rel="stylesheet" href="/math-regular/assets/katex/katex.min.css">
`;

function wrap({ title, desc, url, main }) {
  let s = tpl.replace(/<main\b[\s\S]*?<\/main>/, () => `<main>${main}</main>`);
  s = s.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
       .replace(/(<meta name="description" content=")[^"]*/, (m, a) => a + esc(desc))
       .replace(/(<link rel="canonical" href=")[^"]*/, (m, a) => a + url)
       .replace(/(<meta property="og:title" content=")[^"]*/, (m, a) => a + esc(title))
       .replace(/(<meta property="og:description" content=")[^"]*/, (m, a) => a + esc(desc));
  if (!/og:url/.test(s)) s = s.replace(/(<meta property="og:title")/, `<meta property="og:url" content="${url}">$1`);
  s = s.replace(/(<meta property="og:url" content=")[^"]*/, (m, a) => a + url);
  s = s.replace("</head>", CSS + "</head>").replace("<body>", '<body class="mr">').replace(/<body([^>]*)>/, (m, a) => /class=/.test(a) ? m : '<body class="mr"' + a + ">");
  return s;
}

const chapters = [];
for (const c of cat.courses) for (const u of c.units) for (const ch of u.chapters) if (ch.v >= 2) chapters.push({ c, u, ch, id: `${c.id}-${ch.no}` });

const only = process.argv[2];
const outDir = path.join(MR, "learn");
fs.mkdirSync(outDir, { recursive: true });
const urls = [];
chapters.forEach((x, i) => {
  const { c, u, ch, id } = x;
  urls.push(`https://edu-arena.org/math-regular/learn/${id}.html`);
  if (only && only !== id) return;
  const md = fs.readFileSync(path.join(MR, ch.path), "utf8");
  const imgBase = "/math-regular/" + path.dirname(ch.path).split("/").map(encodeURIComponent).join("/") + "/";
  const body = decorate(mdToHtml(trim(md).replace(/^# .*\n/, "")), imgBase);
  const prev = chapters[i - 1], next = chapters[i + 1];
  const link = (y, dir) => y ? `<a href="/math-regular/learn/${y.id}.html">${dir === "p" ? "← " : ""}${esc(y.c.name)} ${y.ch.no}. ${esc(y.ch.title)}${dir === "n" ? " →" : ""}</a>` : "<span></span>";
  const viewer = `/math-regular/index.html?p=${encodeURIComponent(ch.path).replace(/%2F/g, "/")}`;
  const title = `${ch.title} — ${c.name} ${ch.no}단원 개념·예제 풀이 | 정규수학 | edu-arena`;
  const desc = `${c.name} ${ch.no}. ${ch.title}: ${ch.desc}. 핵심 개념과 예제 12개의 풀이를 단계별로 정리했습니다.`;
  const main = `<p class="crumb"><a href="/">edu-arena</a> › <a href="/math-regular/index.html">정규수학</a> › <a href="/math-regular/learn/">단원 목록</a> › ${esc(c.name)}</p>
<h1>${esc(ch.no)}. ${esc(ch.title)}</h1>
<p class="lead">${esc(c.name)} · ${esc(u.name)} — ${esc(ch.desc)}</p>
<div class="cta"><a class="btn" href="${viewer}">이 단원 풀어 보기 →</a><a class="btn ghost" href="/math-regular/learn/">전체 단원 목록</a></div>
${body}
<div class="more"><b>더 풀어 보고 싶다면</b><p style="margin:.3em 0">이 단원에는 비슷한 유형 문제와 연습문제 180문항이 있어요. 힌트와 풀이를 눌러서 확인하며 직접 풀어 보세요.</p><div class="cta"><a class="btn" href="${viewer}">연습문제 풀어 보기 →</a></div></div>
<nav class="pn" aria-label="이웃 단원">${link(prev, "p")}${link(next, "n")}</nav>`;
  fs.writeFileSync(path.join(outDir, id + ".html"), wrap({ title, desc, url: `https://edu-arena.org/math-regular/learn/${id}.html`, main }));
});

if (!only) {
  // 단원 목록 페이지
  let idx = "";
  for (const c of cat.courses) {
    const items = chapters.filter(x => x.c.id === c.id);
    if (!items.length) continue;
    idx += `<h2>${esc(c.name)} <small style="font-weight:400;color:var(--ink-soft);font-size:14px">${esc(c.level)}</small></h2><ul>` +
      items.map(x => `<li><a href="/math-regular/learn/${x.id}.html"><small>${esc(x.u.name)}</small>${esc(x.ch.no)}. ${esc(x.ch.title)}</a></li>`).join("") + "</ul>";
  }
  const main = `<div class="idx"><p class="crumb"><a href="/">edu-arena</a> › <a href="/math-regular/index.html">정규수학</a> › 단원 목록</p>
<h1>정규수학 전체 단원 목록</h1>
<p class="lead">중학 수학부터 고등 선택과목(기하)까지, 단원마다 핵심 개념과 예제 풀이를 읽고 연습문제로 이어 갈 수 있습니다.</p>
<div class="cta"><a class="btn" href="/math-regular/index.html">과정별로 고르기 →</a></div>${idx}</div>`;
  fs.writeFileSync(path.join(outDir, "index.html"), wrap({ title: "정규수학 전체 단원 목록 | edu-arena",
    desc: "중학 수학 1~3, 공통수학, 대수, 미적분, 확률과 통계, 기하까지 정규수학 전체 단원의 개념과 예제 풀이 목록.", url: "https://edu-arena.org/math-regular/learn/", main }));
  const today = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(path.join(ROOT, "sitemap-math-regular.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    ["https://edu-arena.org/math-regular/index.html", "https://edu-arena.org/math-regular/learn/", ...urls].map(u => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join("\n") + "\n</urlset>\n");
  let sm = fs.readFileSync(path.join(ROOT, "sitemap.xml"), "utf8");
  if (!sm.includes("sitemap-math-regular.xml")) {
    sm = sm.replace("</sitemapindex>", `  <sitemap><loc>https://edu-arena.org/sitemap-math-regular.xml</loc><lastmod>${today}</lastmod></sitemap>\n</sitemapindex>`);
    fs.writeFileSync(path.join(ROOT, "sitemap.xml"), sm);
  }
}
console.log("pages:", only ? only : chapters.length);
