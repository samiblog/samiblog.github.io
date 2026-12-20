# samiblog.github.io

[samiblog.cloud](https://samiblog.cloud) 블로그의 저장소입니다. GitHub Pages가 Jekyll로 빌드합니다. `main` 브랜치에 push하면 1~2분 뒤 사이트에 반영됩니다.

## 메뉴와 분야

메뉴는 홈 · 경제분석 · 경제이론역사 · AI 증강 리서치 · Lectern · Equion · 소개입니다. 분야는 글을 넣는 폴더로 정해지고, 분야의 이름·주소·한 줄 설명은 `_data/sections.yml` 한 곳에 있습니다. 메뉴, 첫 화면의 분야 목록, 글 머리의 분야 표시가 모두 이 파일을 씁니다.

| 분야 | 글을 넣는 폴더 | 글 주소 | 분야 첫 화면 |
|---|---|---|---|
| 경제분석 (Dynamic Reports) | `economy/_posts/` | `/economy/2027/01/파일이름/` | `/economy/` |
| 경제이론역사 | `thought/_posts/` | `/thought/파일이름/` | `/thought/` (연재별로 묶음) |
| AI 증강 리서치 | `research/_posts/` | `/research/파일이름/` | `/research/` |
| Lectern | `lectern-notes/_posts/` | `/lectern-notes/파일이름/` | `/lectern-notes/` |
| 공지 | `_posts/` | `/2026/12/11/파일이름/` | — |

- 메뉴의 Lectern 은 내려받기 페이지(`/lectern/`)로 갑니다. 블로그의 Lectern 글 목록은 `/lectern-notes/` 입니다.
- 메뉴의 Equion 은 분야가 아닌 도구 페이지(`/equion/`)입니다. 메뉴 링크는 `_includes/header.html` 에 직접 적었습니다.
- 분야 첫 화면의 소개 글은 각 폴더의 `index.md` 에 씁니다.
- 분야마다 RSS 가 따로 있습니다: `/feed/economy.xml`, `/feed/thought.xml`, `/feed/research.xml`, `/feed/lectern-notes.xml`. 전체는 `/feed.xml`.

## 글 쓰기

1. 분야 폴더의 `_posts/` 에 `YYYY-MM-DD-영문-주소.md` 이름으로 파일을 만듭니다.
   - 예: `economy/_posts/2027-01-12-monthly-2027-01.md` → `https://samiblog.cloud/economy/2027/01/monthly-2027-01/`
   - 파일 이름의 영문 부분이 글 주소가 됩니다. 한글 제목은 아래 `title`에 씁니다.
2. 파일 맨 위에 머리말을 넣고, 그 아래에 Markdown으로 본문을 씁니다.

   ```yaml
   ---
   title: "글 제목"
   date: 2027-01-12 10:00:00 +0900
   tags: [경제, 물가]
   description: "목록과 검색 결과에 보일 한두 문장 요약"
   kind: 월간 흐름        # 경제분석만: 월간 흐름 · 이슈 리포트 · 전망 점검
   series: 고전학파       # 경제이론역사 연재: 연재 이름
   order: 1               # 경제이론역사 연재: 연재 안의 차례
   ---
   ```

   `kind`·`series`·`order` 는 필요할 때만 씁니다. `description` 은 꼭 쓰는 편이 좋습니다 — 없으면 본문 첫 문단이 목록에 요약으로 나옵니다.
3. 커밋하고 push합니다.

`date`가 현재보다 미래면 그 시각이 지난 뒤 다음 빌드 때 공개됩니다. 공개하지 않을 초안은 `_drafts/` 폴더에 두면 빌드되지 않습니다.

이전·다음 글은 연재 글이면 연재 안의 차례로, 분야 글이면 그 분야 안에서, 공지면 전체 글에서 잇습니다.

## Lectern 문서를 그대로 올리기

Lectern 에서 쓴 문서는 머리말만 붙여 그대로 올립니다. 블로그가 Lectern 과 같은 모양으로 그립니다 (`assets/js/lectern.js`).

| Lectern 문서의 표시 | 블로그에서 |
|---|---|
| ```` ```vega-lite ```` · ```` ```echarts ```` · ```` ```plotly ```` | 차트 — 블로그 색 조합으로 칠하고, 밝은·어두운 화면을 따릅니다. Vega-Lite 에 값이 들어 있으면 '표로 보기' |
| ```` ```mermaid ```` · ```` ```dot ```` | 도해 — `:::key`·`:::warn`·`:::muted` 강조도 |
| `$…$` · `$$…$$` · ```` ```math ```` | 수식 (KaTeX). 달러 금액(`$105에서 $110`)은 Lectern 과 같은 규칙으로 글자로 둡니다 |
| `> [!NOTE]` 등 다섯 가지 | 강조글 — 종류는 색으로 |
| `<!-- box -->` ~ `<!-- /box -->` | 박스글 — 첫 줄 `**박스 1. 제목**` 은 제목 띠, `#박스-1` 로 가리킴 |
| 표·그림·차트 바로 위의 `표 1. 제목` | 캡션 — 가운데 굵게, `#표-1` 로 가리킴 |
| 그 아래 빈 줄 하나 뒤의 `주:`·`자료:` | 왼쪽에 작게 |
| `[목차]` · `[표 목차]` · `[그림 목차]` | 차례 |
| 숫자만 든 표의 열 | 오른쪽 맞춤 |
| 맨 앞의 `# 제목` | 숨김 (제목은 머리말의 `title`) |
| 문단 안에서 바꾼 줄 | 화면에서도 바뀜 (`hard_wrap`) |

라이브러리(Vega·ECharts·Plotly·Mermaid·Graphviz·KaTeX)는 그 블록이 있는 글에서만 jsDelivr 에서 불러옵니다. 판은 `lectern.js` 맨 위에 고정해 두었습니다.

올리기 전에 볼 것:

- **담은 곳 주석을 지웁니다.** Lectern 의 '담기'가 남긴 `<!-- 담은 곳: 경로 … -->` 는 화면에는 안 보이지만 페이지 원본에는 그대로 실려, PC 의 폴더 이름이 드러납니다.
- **다른 문서로 가는 상대 링크**(`../plans/x.md`)는 블로그에서 열리지 않습니다. 블로그 글 주소로 바꿉니다.
- **그림 파일**은 `assets/img/` 에 두고 `/assets/img/파일이름.png` 로 넣습니다. 차트의 자료 CSV 를 따로 두려면 `assets/data/` 에 둡니다.
- 본문에 `{{` 나 `{%` 가 있으면 Jekyll 이 명령으로 읽습니다. 그 부분을 `{% raw %}` … `{% endraw %}` 로 감쌉니다.
- 작업 폴더(리서치 지도·근거함·`.env`·API 키)는 이 저장소에 두지 않습니다. 이 저장소는 공개입니다.

## 이미지

`assets/img/` 에 파일을 두고 본문에서 `![설명](/assets/img/파일이름.png)` 으로 넣습니다.

## 구성

| 경로 | 내용 |
|---|---|
| `_config.yml` | 사이트 제목, 설명, 주소, 분야별 글 주소 규칙 |
| `_data/sections.yml` | 분야 — 메뉴·분야 목록·분야 표시 |
| `economy/` · `thought/` · `research/` · `lectern-notes/` | 분야 첫 화면(`index.md`)과 그 분야의 글(`_posts/`) |
| `_posts/` | 공지 글 |
| `about.md` | 소개 페이지 (`/about/`) |
| `tags.html` | 태그별 글 목록 (`/tags/`, 바닥글에서 링크) |
| `_layouts/` | 페이지 틀 — `home`(첫 화면), `section`(분야 첫 화면), `post`, `page` |
| `_includes/` | 머리글(메뉴), 바닥글, 글 목록의 한 줄(`post-item.html`) |
| `assets/css/style.css` | 디자인 |
| `assets/js/lectern.js` | Lectern 문서 표시 (차트·도해·수식·강조글·박스글·캡션·목차) |
| `CNAME` | 연결한 도메인 (`samiblog.cloud`) — 지우면 도메인 연결이 풀립니다 |

RSS 피드는 `/feed.xml`, 사이트맵은 `/sitemap.xml` 에 자동으로 만들어집니다. 글을 다른 분야로 옮겨 주소가 바뀌면 머리말에 `redirect_from: /옛/주소/` 를 적어 옛 주소에서 넘어오게 합니다.

## Lectern 메뉴 (`/lectern/`)

`/lectern/` 은 이 저장소가 아니라 [samiblog/lectern](https://github.com/samiblog/lectern) 저장소의 GitHub Pages 입니다. 이 블로그가 `samiblog.cloud` 도메인을 쓰기 때문에 그 저장소의 페이지가 `samiblog.cloud/lectern/` 에서 열립니다.

- lectern 에서 릴리스를 발행하면 `.github/workflows/pages.yml` 이 최신 설치 파일과 릴리스 노트로 페이지를 다시 만듭니다. 릴리스 없이 다시 만들려면 그 워크플로를 손으로 실행합니다(Actions › Run workflow).
- 페이지 틀은 lectern 저장소의 `.github/pages/index.html` 입니다. 이 블로그의 `assets/css/style.css` 를 같이 쓰므로, 메뉴(`_data/sections.yml`)를 바꾸면 그 틀의 메뉴도 같이 바꿔 주세요.
- 이 저장소에 `lectern/` 폴더를 만들지 마세요 (주소가 겹칩니다). 블로그의 Lectern 글이 `lectern-notes/` 에 있는 까닭입니다.

## Equion 메뉴 (`/equion/`)

`/equion/` 은 이 저장소의 `equion/index.html` 입니다. [samiblog/equion](https://github.com/samiblog/equion) 저장소에는 GitHub Pages 가 없어서, 소개와 내려받기를 이 블로그가 맡습니다.

- 새 판이 나오면 페이지의 판 번호·날짜·설치 파일 주소·크기·SHA-256 을 손으로 바꿉니다 (`gh release view vX.Y.Z --repo samiblog/equion` 으로 확인).
- 페이지 모양은 `assets/css/product.css` 에 있고, Lectern 내려받기 페이지와 같은 짜임입니다. 화면 그림은 `assets/img/equion/` 에 둡니다.
- 메뉴를 바꾸면 lectern 저장소의 페이지 틀 메뉴도 같이 바꿔 주세요 (위 'Lectern 메뉴').
