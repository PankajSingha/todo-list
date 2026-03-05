# Todo List

A dynamic, project-based todo list application built with vanilla JavaScript and webpack. All data persists in the browser via `localStorage`.

## Features

- **Projects** — Create, switch between, and delete separate project lists. A "Default" project is created automatically on first launch.
- **Todos** — Each todo has a title, description, due date, priority (low / medium / high), notes, and an optional checklist.
- **Priority colours** — Todo cards are colour-coded by priority (green, amber, red).
- **Expand / Edit** — Click the expand button on any todo to view and inline-edit all of its details.
- **Checklist** — Add, toggle, and remove checklist items within each todo.
- **Delete** — Remove individual todos or entire projects.
- **Persistence** — Projects and todos are saved to `localStorage` on every change and restored on page load.
- **Date formatting** — Due dates are formatted with [date-fns](https://date-fns.org/).

## Architecture

Application logic and DOM rendering are kept in separate modules:

```
src/
├── index.js        Entry point – initialises app & renders UI
├── template.html   Minimal HTML shell (#sidebar + #main)
├── styles.css      Full UI styles
├── todo.js         Todo class (data model)
├── project.js      Project class (data model)
├── app.js          Business logic (CRUD, state) – no DOM code
├── storage.js      localStorage save / load + rehydration
└── dom.js          All DOM rendering & event listeners
```

## Getting Started

```bash
# Install dependencies
npm install

# Start the webpack dev server
npm start

# Or build for production
npm run build
```

The dev server will open automatically at `http://localhost:8080`.

## Tech Stack

- JavaScript (ES modules)
- Webpack 5
- date-fns
- localStorage (Web Storage API)
