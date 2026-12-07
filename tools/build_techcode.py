"""공학코딩 허브(techcode.html) 생성. 공학 4개 코스와 코딩 8개 묶음을 카드로 보여 준다."""
import os, re, sys, html
sys.path.insert(0, os.path.dirname(__file__))
import build_home as bh

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
e = html.escape

CSS = """<style>
main{padding-top:0}
.tc-hero{background:linear-gradient(135deg,#172033 0%,#1D3FA8 100%);color:#fff;padding:52px 0 56px;position:relative;overflow:hidden}
.tc-hero:after{content:"";position:absolute;right:-60px;top:-60px;width:320px;height:320px;border-radius:50%;background:radial-gradient(circle,rgba(255,216,77,.28),rgba(255,216,77,0) 65%)}
.tc-in{max-width:1040px;margin:0 auto;padding:0 20px;position:relative;z-index:1}
.tc-crumb{font-size:14px;margin:0 0 14px;color:#C9D4F2}.tc-crumb a{color:#C9D4F2}
.tc-hero h1{font-size:40px;line-height:1.2;margin:0 0 12px;letter-spacing:-.02em}
.tc-hero h1 mark{background:none;color:#FFD84D}
.tc-hero p{margin:0;max-width:640px;font-size:17px;line-height:1.75;color:#DCE4F8}
.tc-jump{display:flex;flex-wrap:wrap;gap:10px;margin-top:24px}
.tc-jump a{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:10px 18px;border-radius:999px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.3);color:#fff;text-decoration:none;font-weight:700}
.tc-jump a:hover{background:rgba(255,255,255,.22)}
.tc-sec{max-width:1040px;margin:0 auto;padding:44px 20px 4px}
.tc-head{display:flex;align-items:center;gap:16px;margin-bottom:20px}
.tc-ico{flex:none;width:56px;height:56px;border-radius:16px;display:grid;place-items:center;font-size:28px;font-weight:700;color:var(--c);background:var(--cs);font-family:var(--font)}
.tc-head h2{font-size:26px;margin:0;line-height:1.25;letter-spacing:-.02em}
.tc-head p{margin:2px 0 0;color:var(--ink-soft);font-size:15px;line-height:1.6}
.tc-all{margin-left:auto;flex:none;font-weight:700;color:var(--c);text-decoration:none;white-space:nowrap}
.tc-all:hover{text-decoration:underline}
.tc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(236px,1fr));gap:14px}
.tc-card{display:flex;flex-direction:column;gap:6px;text-decoration:none;color:inherit;background:#fff;border:1px solid var(--grid);border-top:4px solid var(--c);border-radius:12px;padding:18px 18px 16px;transition:transform .15s,box-shadow .15s,border-color .15s}
.tc-card:hover{transform:translateY(-3px);box-shadow:0 10px 24px rgba(23,32,51,.10);border-color:var(--c)}
.tc-card .k{font-size:12px;font-weight:700;letter-spacing:.04em;color:var(--c);background:var(--cs);align-self:flex-start;border-radius:6px;padding:3px 8px}
.tc-card h3{font-size:19px;margin:4px 0 0;letter-spacing:-.02em;line-height:1.35}
.tc-card p{margin:0;font-size:14.5px;line-height:1.65;color:var(--ink-soft)}
.tc-card .go{margin-top:auto;padding-top:8px;font-size:14px;font-weight:700;color:var(--c)}
.tc-hero.hum{background:linear-gradient(135deg,#2A1B0E 0%,#7A4B1E 100%)}
.tc-hero.arts{background:linear-gradient(135deg,#0F2A25 0%,#1E6B5C 100%)}
.tc-arts{--c:#1E6B5C;--cs:#E2F2EE}
.tc-hum{--c:#7A4B1E;--cs:#F6ECE1}.tc-stem{--c:#1D3FA8;--cs:#E7ECFA}
.tc-eng{--c:#1D3FA8;--cs:#E7ECFA}.tc-cod{--c:#1E6B5C;--cs:#E2F2EE}
@media (max-width:640px){.tc-hero h1{font-size:31px}.tc-head{flex-wrap:wrap}.tc-all{margin-left:72px}}
</style>
"""


def main_html():
    tech = bh.load_courses("tech")
    eng = "".join(
        f'<a class="tc-card" href="/{e(c["href"])}"><span class="k">공학 {i}</span><h3>{e(c["title"])}</h3>'
        f'<p>{e(c["description"])}</p><span class="go">학습하기 →</span></a>'
        for i, c in enumerate(tech, 1))
    cod = "".join(
        f'<a class="tc-card" href="/code/{e(h)}"><span class="k">{e(k)}</span><h3>{e(t)}</h3><span class="go">살펴보기 →</span></a>'
        for k, t, h in bh.CODE_COURSES)
    return f"""<main>
<section class="tc-hero"><div class="tc-in">
<p class="tc-crumb"><a href="/">edu-arena</a> › 수학·과학</p>
<h1>공학<mark>코딩</mark></h1>
<p>과학 원리를 회로·기계·공정·컴퓨터에 쓰는 공학과, 컴퓨팅 사고부터 언어별 과정·실습·자격증까지 다루는 코딩을 한곳에 모았습니다.</p>
<div class="tc-jump"><a href="#eng">⚙ 공학 {len(tech)}개 코스</a><a href="#code">&lt;/&gt; 코딩 {len(bh.CODE_COURSES)}개 묶음</a></div>
</div></section>
<section class="tc-sec tc-eng" id="eng" aria-labelledby="h-eng">
<div class="tc-head"><span class="tc-ico" aria-hidden="true">⚙</span><div><h2 id="h-eng">공학</h2><p>전기전자·기계·화학공정·컴퓨터 공학 개론</p></div><a class="tc-all" href="/tech/browse.html">공학 전체 보기 →</a></div>
<div class="tc-grid">{eng}</div></section>
<section class="tc-sec tc-cod" id="code" aria-labelledby="h-code">
<div class="tc-head"><span class="tc-ico" aria-hidden="true">&lt;/&gt;</span><div><h2 id="h-code">코딩</h2><p>컴퓨팅 사고, 언어별 과정, 개념 모듈, 실습, 자격증</p></div><a class="tc-all" href="/code/browse.html">코딩 전체 보기 →</a></div>
<div class="tc-grid">{cod}</div></section>
</main>"""


def build():
    p = os.path.join(ROOT, "techcode.html")
    s = open(p, encoding="utf-8").read()
    s = re.sub(r"<main\b.*?</main>", lambda m: main_html(), s, count=1, flags=re.S)
    s = re.sub(r"<style>\n\.tc-hero.*?</style>\n", "", s, flags=re.S)
    s = s.replace("</head>", CSS + "</head>", 1)
    s = s.replace('content="전체 레슨 목록 | edu-arena"', 'content="공학코딩 | edu-arena"')
    s = re.sub(r'(<meta property="og:description" content=")[^"]*', r"\1공학과 코딩 과정을 한곳에서. 회로·기계·공정·컴퓨터 공학, 컴퓨팅 사고부터 언어별 과정, 실습, 자격증까지.", s, count=1)
    open(p, "w", encoding="utf-8").write(s)
    print("techcode.html 생성")


if __name__ == "__main__":
    build()
