# samiblog.github.io

[samiblog.cloud](https://samiblog.cloud) 블로그의 저장소입니다. GitHub Pages가 Jekyll로 빌드합니다. `main` 브랜치에 push하면 1~2분 뒤 사이트에 반영됩니다.

## 글 쓰기

1. `_posts/` 폴더에 `YYYY-MM-DD-영문-주소.md` 이름으로 파일을 만듭니다.
   - 예: `_posts/2026-12-20-first-note.md` → `https://samiblog.cloud/2026/12/20/first-note/`
   - 파일 이름의 영문 부분이 글 주소가 됩니다. 한글 제목은 아래 `title`에 씁니다.
2. 파일 맨 위에 다음 머리말을 넣고, 그 아래에 Markdown으로 본문을 씁니다.

   ```yaml
   ---
   title: "글 제목"
   date: 2026-12-20 10:00:00 +0900
   tags: [경제, 메모]
   description: "목록과 검색 결과에 보일 한두 문장 요약 (생략 가능)"
   ---
   ```

3. 커밋하고 push합니다.

`date`가 현재보다 미래면 그 시각이 지난 뒤 다음 빌드 때 공개됩니다. 공개하지 않을 초안은 `_drafts/` 폴더에 두면 빌드되지 않습니다.

## 이미지

`assets/img/` 에 파일을 두고 본문에서 `![설명](/assets/img/파일이름.png)` 으로 넣습니다.

## 구성

| 경로 | 내용 |
|---|---|
| `_config.yml` | 사이트 제목, 설명, 주소 등 기본 설정 |
| `_posts/` | 블로그 글 |
| `about.md` | 소개 페이지 (`/about/`) |
| `tags.html` | 태그별 글 목록 (`/tags/`) |
| `_layouts/`, `_includes/` | 페이지 틀 |
| `assets/css/style.css` | 디자인 |
| `CNAME` | 연결한 도메인 (`samiblog.cloud`) — 지우면 도메인 연결이 풀립니다 |

RSS 피드는 `/feed.xml`, 사이트맵은 `/sitemap.xml` 에 자동으로 만들어집니다.

## Lectern 메뉴 (`/lectern/`)

`/lectern/` 은 이 저장소가 아니라 [samiblog/lectern](https://github.com/samiblog/lectern) 저장소의 GitHub Pages 입니다. 이 블로그가 `samiblog.cloud` 도메인을 쓰기 때문에 그 저장소의 페이지가 `samiblog.cloud/lectern/` 에서 열립니다.

- lectern 에서 릴리스를 발행하면 `.github/workflows/pages.yml` 이 최신 설치 파일과 릴리스 노트로 페이지를 다시 만듭니다.
- 페이지 틀은 lectern 저장소의 `.github/pages/index.html` 입니다. 이 블로그의 `assets/css/style.css` 를 같이 쓰므로, 메뉴를 바꾸면 그 틀의 메뉴도 같이 바꿔 주세요.
- 이 저장소에 `lectern/` 폴더를 만들지 마세요 (주소가 겹칩니다).
