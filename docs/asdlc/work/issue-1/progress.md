# Progress – issue #1 (chore: rename app text to "Instantiate Template")

## Done
- intake: issue rewritten, labelled asdlc:chore + asdlc:clarify

- clarify: round 1 answered (all defaults accepted); qa.md marked READY

## Resume here
Phase: spec. Inputs: qa.md answers (display text only; keep upstream URLs, CI guards, LICENSE, release notes, identifiers; change PROJECT_NAME default; page titles; README licence + attribution line).

- spec: spec.md written; awaiting approval.

- plan: plan.md written (4 tasks); awaiting approval.

## Resume here
Phase: implement. Inputs: plan.md, spec.md.

- implement: Tasks 1–4 done. scripts/check-branding.sh passes (RED before edits, GREEN after). No old-name hits in email templates, generated client or frontend/tests. LICENSE, release-notes, .github, URLs untouched.
- Not run: frontend `npm run build`/lint (node_modules missing, `npm ci` unavailable → tsc not found); backend pytest and Playwright need services. Record as skipped in verify.

## Resume here
Phase: verify. Run repo verify commands; write verify.md.

- review: self-reviewed diff vs spec (text-only, matches scope/non-goals); merged origin/master (onboarding files restored), guard passes. PR opened. Skipped suites (build/pytest/Playwright) rely on CI.
