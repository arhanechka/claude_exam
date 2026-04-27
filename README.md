# Quiz System

A two-part system that generates multiple-choice quiz questions from a PDF using Claude AI, then serves them as an interactive web quiz.

## Structure

```
quiz-system/
├── generator/   # Node.js script — reads a PDF and generates questions via Claude API
└── frontend/    # Vite/TypeScript app — displays the quiz in the browser
```

## Prerequisites

- Node.js 18+
- An Anthropic API key

---

## 1. Generator

Reads a PDF file, sends it to Claude, and writes `questions.json` to `frontend/public/`.

### Setup

```bash
cd generator
npm install
```

Create a `.env` file in the `generator/` directory:

```
ANTHROPIC_API_KEY=your_api_key_here
```

### Run

```bash
npm run generate <path-to-pdf>
```

Example:

```bash
npm run generate ./claude.pdf
```

The output is written to `../frontend/public/questions.json` automatically.

---

## 2. Frontend

A browser-based quiz app that reads `questions.json` from the public directory.

### Setup

```bash
cd frontend
npm install
```

### Run (dev server)

```bash
npm run dev
```

Then open the URL shown in the terminal (typically `http://localhost:5173`).

### Build for production

```bash
npm run build   # outputs to frontend/dist/
npm run preview # preview the production build locally
```

---

## Workflow

1. Run the generator with a PDF to populate `frontend/public/questions.json`.
2. Start the frontend dev server.
3. Open the browser and take the quiz.
