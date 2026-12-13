# Security+ Sprint (SY0-801)

Independent, static study app for CompTIA Security+ **SY0-801 (V8)**. It is built for an experienced system administrator who wants a short path to a passing score: a weighted diagnostic, domain guides, reference tables, flashcards, original practice questions, a 90-minute mock, and interactive PBQ labs.

Progress stays in this browser (`localStorage`). Use **Sync** to export a compact code or a JSON file and import it on another computer or phone. There is no account and no server.

CompTIA and Security+ are trademarks of CompTIA Properties, LLC. This project is not affiliated with, endorsed by, or sponsored by CompTIA. Questions and labs are original. Confirm objectives against CompTIA’s official SY0-801 exam objectives before test day. SY0-701 (V7) remains available through June 11, 2027.

## Commands

```bash
npm install
npm run dev        # local study
npm test           # unit tests
npm run typecheck
npm run build      # static files in dist/
npm run preview
```

## Deploy

The production base path is `/security-plus-sprint/`, which is what GitHub Pages project sites require. Navigation uses hash routes (`#/dashboard`, `#/quiz`, and the rest), so a static host does not need rewrite rules. The Pages workflow also copies `index.html` to `404.html` so an accidental non-hash path still loads the app.

Local commands:

```bash
npm run dev       # http://localhost:5173/security-plus-sprint/
npm run preview   # same prefix, after npm run build
```

GitHub Pages (once this repo is on `coachschoen22-zach/security-plus-sprint` and Pages is set to GitHub Actions) deploys `main` to:

https://coachschoen22-zach.github.io/security-plus-sprint/

Exam parameters used in the app: up to 90 questions, 90 minutes, passing score 750 on a 100–900 scale. The practice score map is linear: `100 + 800 × (correct / total)`. On a 90-item mock, 750 is 81.25% (74 correct scales to 758; 73 scales to 749).
