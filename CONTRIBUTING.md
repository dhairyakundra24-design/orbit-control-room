# Contributing to Orbit

Thanks for taking a look! Orbit is a small, dependency-light React project, so
contributions stay easy to review.

## Setup

```bash
npm install
npm run dev
```

## Before you open a PR

```bash
npm run lint
npm run build
```

Both must pass. The build runs `tsc -b`, so type errors fail CI.

## Guidelines

- **Keep the diff focused.** One feature or fix per PR.
- **Follow the existing patterns.** Styles live in `src/index.css` with tokens at
  the top; prefer CSS variables over hard-coded colors.
- **No new runtime UI dependencies** without discussing it in an issue first.
  The project intentionally ships with React only, plus inline SVG icons.
- **Accessibility matters.** Keep keyboard paths working, label interactive
  elements, and respect `prefers-reduced-motion`.
- **Update the README** if you add a feature or a script.

## Reporting bugs

Include browser, OS, steps to reproduce, and what you expected to happen. A
screenshot or short recording helps a lot.

## Feature ideas

Good first issues include: server-side log filtering, service sparkline hover
tooltips, a real status-page view, and an integration example for an SSE
backend.

By contributing you agree that your work is licensed under the MIT License.
