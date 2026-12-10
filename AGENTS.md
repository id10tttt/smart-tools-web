# Project Agent Guidelines

## Git Workflow
- After completing any code, copy, or asset modification, always run `npm run build` to verify TypeScript and Vite bundling succeed cleanly.
- Once verified, **automatically `git commit`** the changes with a clear, concise commit message (no need to ask the user for permission before committing).
- Only run `git push` when the user asks to push (or explicitly requests commit & push).

## Localization & Copywriting
- All non-`zh-CN` locales (`en`, `ja`, `es`, `fr`, `it`, `zh-TW`) must be **naturally localized** rather than literally translated from Chinese.
- Do not force terse Chinese-style telegraphic abbreviations into English or European languages; write idiomatic, complete phrases for headlines and body copy, and keep only space-constrained UI elements (nav items, badges, tags) concise.
- Whenever adding or updating user-facing copy, keep all 7 locales in sync.

## Media & COS Assets
- Large media assets (such as demo `.mp4` videos and documentation captures) should live under `docs-assets/` and be uploaded to Tencent COS via `scripts/upload_docs_images.sh`, referenced in code via `DOCS_IMAGE_BASE_URL`.
- Convert uploaded `.bmp` assets to optimized `.png` or `.jpg` before placing them in `public/showcase/`.
