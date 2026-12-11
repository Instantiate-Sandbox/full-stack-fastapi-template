---
id: REQ-1
title: Light/dark mode
status: draft
issue: 6
repos: [Instantiate-Sandbox/full-stack-fastapi-template]
---
# REQ-1 Light/dark mode

Users can choose light, dark or system theme; the UI is accessible (WCAG 2.2 AA) in each.

Note: a ThemeProvider and Appearance switcher already exist in the frontend; scope (gaps vs. new) to be confirmed in clarify.

## Draft acceptance criteria
- Switch between light/dark/system from the UI
- Choice persists; system follows OS
- All pages legible in both modes (AA contrast)
- No wrong-theme flash on load
- Playwright coverage
