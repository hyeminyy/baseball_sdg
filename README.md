# Field Frame — 야구장 사진 블로그

Next.js 16 + TypeScript + Tailwind CSS v4 기반의 야구장 사진 포트폴리오 블로그입니다.

---

## 로컬 개발 시작

```bash
cd field-frame
npm install
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 열면 바로 확인할 수 있습니다.

---

## 포스트 올리는 워크플로

### 1. 사진 파일 넣기

`public/photos/{slug}/` 폴더를 만들고 사진을 넣습니다.

```
public/photos/
└── jamsil-2026-july/       ← slug와 같은 이름
    ├── cover.jpg            ← 대표 이미지 (히어로 & 카드)
    ├── 01.jpg
    ├── 02.jpg
    └── ...
```

**권장 사진 규격:**
- 형식: JPEG (`.jpg`)
- 해상도: 최대 2048px (장변 기준) — 아래 리사이징 팁 참고
- 종횡비: 커버는 3:2 또는 4:3 권장, 갤러리 사진은 자유

### 2. JSON 포스트 파일 작성

`content/posts/{slug}.json` 파일을 만듭니다. `slug`는 URL 경로가 되므로 **영문 소문자 + 하이픈**만 사용하세요.

```json
{
  "title": "잠실의 7월",
  "date": "2026-07-15",
  "stadium": "잠실야구장",
  "players": ["양현종", "오스틴"],
  "cover": "/photos/jamsil-2026-july/cover.jpg",
  "photos": [
    "/photos/jamsil-2026-july/01.jpg",
    "/photos/jamsil-2026-july/02.jpg",
    "/photos/jamsil-2026-july/03.jpg"
  ],
  "body": "경기 후기나 촬영 메모를 여기에 씁니다."
}
```

| 필드 | 설명 |
|------|------|
| `title` | 포스트 제목 |
| `date` | 촬영 날짜 (ISO 8601: `YYYY-MM-DD`) |
| `stadium` | 구장 이름 (갤러리 필터에 표시됨) |
| `players` | 주요 선수 목록 (갤러리 필터에 해시태그로 표시됨) |
| `cover` | 대표 이미지 경로 (`/photos/...` 로 시작) |
| `photos` | 포스트 갤러리에 표시할 사진 경로 배열 |
| `body` | 포스트 본문 텍스트 |

### 3. Git Push → 자동 배포

```bash
git add content/posts/jamsil-2026-july.json public/photos/jamsil-2026-july/
git commit -m "feat: 잠실 2026-07-15 포스트 추가"
git push
```

Vercel에 연결되어 있으면 push 즉시 자동 배포됩니다.

---

## 사진 2048px 리사이징 팁

웹 최적화를 위해 올리기 전에 리사이징을 권장합니다.

### macOS — sips (내장)

```bash
# 폴더 내 모든 jpg를 장변 2048px으로 리사이즈
for f in *.jpg; do
  sips -Z 2048 "$f"
done
```

### ImageMagick

```bash
# 설치
brew install imagemagick

# 리사이즈 + 품질 85로 압축
mogrify -resize 2048x2048\> -quality 85 *.jpg
```

### Node.js — sharp

```bash
npm install -g sharp-cli
sharp -i *.jpg -o . resize 2048 --withoutEnlargement
```

---

## 프로필 수정

`content/profile.json` 파일을 직접 수정합니다.

```json
{
  "siteName": "Field Frame",
  "name": "본인 이름",
  "tagline": "한 줄 소개",
  "bio": "소개 본문",
  "instagram": "인스타그램_아이디",
  "email": "이메일@주소.com",
  "location": "Seoul, South Korea",
  "avatar": "/photos/profile/avatar.jpg"
}
```

프로필 사진은 `public/photos/profile/avatar.jpg`에 넣으세요 (정사각형 권장).

---

## Vercel 배포 방법

1. [vercel.com](https://vercel.com)에서 GitHub 레포를 Import합니다.
2. Framework Preset: **Next.js** (자동 감지)
3. Root Directory: `field-frame` (monorepo인 경우)
4. 환경 변수 설정 (선택):
   - `NEXT_PUBLIC_NEW_POST_URL` — GitHub 새 파일 작성 URL을 넣으면 갤러리 상단에 "+ 새 포스트" 버튼이 표시됩니다.
     ```
     https://github.com/{username}/{repo}/new/main/field-frame/content/posts
     ```
5. **Deploy** 클릭 — 이후 `main` 브랜치 push 시 자동 배포됩니다.

---

## 기술 스택

| 항목 | 버전/설명 |
|------|-----------|
| Next.js | 16 (App Router, 정적 생성) |
| TypeScript | 5 |
| Tailwind CSS | v4 (CSS-native 설정) |
| 폰트 | Hanken Grotesk (next/font) + Pretendard Variable (CDN) |
| 이미지 최적화 | next/image |
| 배포 | Vercel |
| 콘텐츠 | 파일 기반 (JSON + public/) |
