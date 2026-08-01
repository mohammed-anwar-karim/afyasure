# AfyaSure Assist

AI Claims & Policy Assistant prototype — a React app converted from a single-file Claude Artifact.

## Getting started

```bash
npm install
npm run dev
```

Open the URL shown in the terminal (typically `http://localhost:5173`).

## Scripts

| Command         | Description              |
| --------------- | ------------------------ |
| `npm run dev`   | Start development server |
| `npm run build` | Production build         |
| `npm run preview` | Preview production build |

## Project structure

```
src/
├── main.jsx              # Entry point
├── App.jsx               # Root component
├── index.css             # Global styles
├── context/
│   └── AppContext.jsx    # Shared app state
├── data/
│   ├── docs.js           # Mock policy document corpus
│   ├── policies.js       # Policy schemes
│   ├── roles.js          # User roles
│   └── suggestions.js    # Chat suggestion chips
├── utils/
│   └── rag.js            # Simulated RAG retrieval
└── components/
    ├── Login.jsx
    ├── AppShell.jsx
    ├── Sidebar.jsx
    ├── Topbar.jsx
    ├── Queue.jsx
    ├── Dashboard.jsx
    └── chat/
        ├── ChatArea.jsx
        ├── Message.jsx
        ├── Composer.jsx
        └── CitationDrawer.jsx
```

The original single-file prototype is preserved as `AfyaSure_Assist_Prototype.html`.

## Metric and confidence definitions

These definitions appear in the **Audit Dashboard** (agent/officer roles) and in chat citation panels. Include them in your written report for completeness.

### Grounded confidence score

Measures how strongly the user's question matched approved policy clauses before an answer is generated.

**Formula:** Starting at 55%, plus 14% for each keyword overlap with retrieved clauses, plus 5% when a second supporting clause is found (maximum 95%).

| Range | Meaning |
| ----- | ------- |
| **55% or above** | Sufficient evidence — answer is shown with citations. |
| **Below 55%** | Insufficient evidence — answer is withheld and escalation is offered. |

### Audit dashboard metrics

| Metric | Definition |
| ------ | ---------- |
| **Questions this session** | Count of AI responses in the current browser session. |
| **Avg. grounded confidence** | Mean confidence score across all AI responses (retrieval strength, not user satisfaction). |
| **Routine containment** | Percentage of AI responses resolved in chat without escalation: `(answered − escalated) ÷ answered × 100`. |
| **Positive feedback** | Percentage of rated responses marked “Helpful”; unrated answers are excluded. |

### Example: maternity cover question

For *“When does maternity cover start?”* on **Corporate Gold (SCH-001)**, the assistant answers directly:

> Maternity cover under Corporate Gold (SCH-001) starts after a **10-month** continuous waiting period from your policy start date…

On **Family Silver (SCH-002)**, the waiting period is **12 months**. Agents without a selected scheme see both scheme-specific periods.
