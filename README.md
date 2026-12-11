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
