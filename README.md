# DSAvisualiser

DSAvisualiser is an academic project for building an interactive platform that helps students learn data structures and algorithms through visual, step-by-step explanations.

The planned platform will combine algorithm visualisation with complexity analysis, performance metrics, audio explanations, an AI-powered DSA tutor, quizzes, and learning-progress tracking.

## Project Goals

- Visualise data structures and algorithms interactively.
- Show algorithm execution step by step.
- Explain operations in clear, accessible language.
- Display time and space complexity, including best, average, and worst cases.
- Track comparisons, swaps, iterations, and other runtime operations.
- Support algorithm comparison using the same input.
- Provide quizzes, practice activities, and learning-progress tracking.

## Planned Features

### Algorithm Visualisation

Planned algorithms include :

- Bubble sort, selection sort, insertion sort, merge sort, and quick sort
- Linear search and binary search
- Graph traversal
- Tree traversal
- Other commonly used data structures and algorithms

### Step-by-Step Execution

Users will be able to play, pause, reset, and step through an algorithm while controlling the execution speed and viewing the current operation.

### Complexity and Performance Analysis

Each algorithm will include time and space complexity details. During execution, the platform is intended to track comparisons, swaps, iterations, operations, and execution time where applicable.

### Audio Explanations and AI Tutor

Optional spoken explanations will describe algorithm operations. An AI tutor is planned to answer questions using the current algorithm, input, execution step, operation, and complexity information as context.

### Quizzes and Learning Progress

The platform will provide DSA quizzes and practice questions, with progress tracking for studied algorithms, completed topics, quiz performance, and achievements.

## Planned Architecture

The system is expected to use a layered architecture:

```text
Frontend (React + TypeScript)
        |
     REST API
        |
Backend (Node.js)
       / \\
      /   \\
Database  AI service
```

The architecture may evolve as development progresses. The current design notes are available in [System Architecture](docs/architecture/system-architecture.md) and [Database Design](docs/architecture/database-design.md).

## Technology Stack

- **Frontend:** React, TypeScript, HTML5, CSS, and Tailwind CSS
- **Backend:** Node.js and REST APIs
- **Database:** PostgreSQL or MongoDB, pending final project decisions
- **AI:** AI/LLM API integration
- **Tools:** Git, GitHub, VS Code, and Postman

## Repository Structure

```text
.
├── docs/
│   ├── architecture/
│   ├── requirements/
│   └── weekly-progress/
├── generate_report.py
├── CHANGELOG.md
├── LICENSE
└── README.md
```

## Weekly Progress Reports

`generate_report.py` creates Form-3 progress reports from Git history. To generate a weekly report locally:

```bash
python generate_report.py weekly
```

The GitHub Actions workflow in `.github/workflows/auto_weekly_report.yml` runs the weekly report process on Thursdays and archives generated PDFs in `weekly_reports/`.

The report generator requires Python and these packages:

```bash
pip install reportlab matplotlib
```

## Development Status

**Current phase:** Project setup and requirements analysis

Completed or in progress:

- Initial repository structure
- Project objectives and feature planning
- Requirements analysis
- System architecture planning
- Database design
- UI planning
- Technology setup

Planned next steps include implementing the visualisation engine, algorithms, complexity analysis, performance metrics, audio explanations, AI tutoring, quizzes, testing, and deployment.

## Documentation

- [Project Proposal](docs/requirements/project-proposal.md)
- [Requirements](docs/requirements/requirements.md)
- [System Architecture](docs/architecture/system-architecture.md)
- [Database Design](docs/architecture/database-design.md)
- [Weekly Progress](docs/weekly-progress/week-01.md)

## Development Approach

For each major feature, the project will follow this cycle:

```text
Plan -> Assign -> Implement -> Test -> Review -> Document -> Integrate
```

## Team

Team responsibilities will be assigned and documented as development progresses.

## License

This project is being developed as an academic final-year Computer Science project.
