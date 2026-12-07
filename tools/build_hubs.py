"""과목 허브(socio/biz/lit/lingua/math/sci 의 index.html) 생성. 공학코딩 허브와 같은 디자인.
코스 화면(browse.html)은 그대로 두고, 그 앞단에 코스 카드 허브를 둔다."""
import os, re, sys, html
sys.path.insert(0, os.path.dirname(__file__))
import build_home as bh
import build_techcode as tc

ROOT = tc.ROOT
e = html.escape
EXTRA = {  # 다음 단계 링크 설명
    "placement.html": ("진입 진단", "내 수준을 확인하고 시작할 위치를 찾습니다"),
    "guide.html": ("레벨2·3 가이드", "전문대·대학 수준을 독학으로 이어 가는 안내"),
    "olympiad/browse.html": ("심화", "올림피아드·경시 수준의 심화 문제"),
}
HERO_DESC = {
    "socio": "한국사·세계사, 사회와 문화, 지리, 정치와 법, 윤리를 15분 레슨과 문제로 차례대로 익힙니다.",
    "biz": "고교 경제부터 회계, 세무, 마케팅, 무역까지 경제와 경영의 기초를 문제로 확인하며 배웁니다.",
    "lit": "국어, 국문학, 세계문학을 읽기 전에 먼저 풀어 보는 레슨으로 공부합니다.",
    "lingua": "영어, 한자, 일본어, 중국어를 짧은 레슨과 문제로 단계별로 익힙니다.",
    "math": "개념을 깊게 파고드는 레슨과 에세이, 올림피아드 심화까지 수학을 탐구합니다.",
    "arts": "음악 이론과 감상, 음악사, 미술, 미술사, 스포츠와 건강을 레슨과 문제로 즐겁게 익힙니다.",
    "sci": "물리, 화학, 생명과학, 지구과학을 레슨과 문제로 원리부터 이해합니다.",
}
CRUMB = {"hum": "인문사회", "stem": "수학·과학", "arts": "예체능"}


def page(folder, name, group, desc, links):
    theme = group if group in ("hum", "arts") else "stem"
    courses = bh.load_courses(folder)
    cards = []
    for i, c in enumerate(courses, 1):
        tag = f"코스 {i}"
        if c["available"]:
            cards.append(f'<a class="tc-card" href="/{e(c["href"])}"><span class="k">{tag}</span><h3>{e(c["title"])}</h3>'
                         f'<p>{e(c["description"])}</p><span class="go">학습하기 →</span></a>')
        else:
            cards.append(f'<div class="tc-card off"><span class="k">{tag}</span><h3>{e(c["title"])}</h3>'
                         f'<p>{e(c["description"])}</p><span class="go">준비 중</span></div>')
    chips = "".join(f'<a href="/{folder}/{h}">{e(t)}</a>' for t, h in links)
    chips += f'<a href="/{folder}/learn/">전체 레슨 목록</a>' if os.path.isdir(os.path.join(ROOT, folder, "learn")) else ""
    nxt = ""
    items = [(EXTRA[h], h) for t, h in links if h in EXTRA]
    if items:
        n = "".join(f'<a class="tc-card" href="/{folder}/{h}"><span class="k">다음 단계</span><h3>{e(lbl)}</h3><p>{e(d)}</p><span class="go">열기 →</span></a>'
                    for (lbl, d), h in items)
        nxt = (f'<section class="tc-sec tc-{theme}" aria-labelledby="h-nx"><div class="tc-head"><div><h2 id="h-nx">더 나아가기</h2>'
               f'<p>수준 확인부터 심화까지 이어서 공부할 수 있습니다</p></div></div><div class="tc-grid">{n}</div></section>')
    main = f"""<main>
<section class="tc-hero {theme}"><div class="tc-in">
<p class="tc-crumb"><a href="/">edu-arena</a> › {CRUMB[theme]}</p>
<h1>{e(name)}</h1>
<p>{e(HERO_DESC[folder])}</p>
<div class="tc-jump">{chips}</div>
</div></section>
<section class="tc-sec tc-{theme}" id="courses" aria-labelledby="h-c">
<div class="tc-head"><div><h2 id="h-c">레벨1 코스</h2><p>{len(courses)}개 코스 · 설명과 문제가 번갈아 나오는 레슨</p></div><a class="tc-all" href="/{folder}/browse.html">전체 코스 화면 →</a></div>
<div class="tc-grid">{"".join(cards)}</div></section>
{nxt}
</main>"""
    s = open(os.path.join(ROOT, "techcode.html"), encoding="utf-8").read()
    s = re.sub(r"<main\b.*?</main>", lambda m: main, s, count=1, flags=re.S)
    url = f"https://edu-arena.org/{folder}/"
    ttl = f"{name} · edu-arena"
    s = re.sub(r"<title>.*?</title>", f"<title>{e(ttl)}</title>", s, count=1)
    s = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m.group(1) + e(HERO_DESC[folder]), s, count=1)
    s = re.sub(r'(<link rel="canonical" href=")[^"]*', lambda m: m.group(1) + url, s, count=1)
    s = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m.group(1) + e(f"{name} | edu-arena"), s, count=1)
    s = re.sub(r'(<meta property="og:description" content=")[^"]*', lambda m: m.group(1) + e(HERO_DESC[folder]), s, count=1)
    s = re.sub(r'(<meta property="og:url" content=")[^"]*', lambda m: m.group(1) + url, s, count=1)
    s = s.replace("</head>", "<style>.tc-card.off{opacity:.6;border-top-color:var(--grid)}.tc-card.off:hover{transform:none;box-shadow:none}.tc-card.off .go{color:var(--ink-soft)}</style></head>", 1)
    return s


def build():
    for folder, name, group, _d, links in bh.SUBJECTS:
        if folder not in HERO_DESC:
            continue
        with open(os.path.join(ROOT, folder, "index.html"), "w", encoding="utf-8") as f:
            f.write(page(folder, name, group, _d, links))
        print(folder, "허브 생성")


if __name__ == "__main__":
    build()
