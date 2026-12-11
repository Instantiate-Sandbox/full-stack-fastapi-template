# Branding / text-rename chores

Fact: `scripts/check-branding.sh` is a guard that fails on old-name hits in display text. Write it first (RED), edit, then GREEN. Upstream URLs, LICENSE, release-notes, `.github/**`, identifiers and the generated client are deliberately left untouched.
Why: Issue #1 (rename to "Instantiate Template") was scoped to display text only; blanket find/replace would break URLs, licence text and CI guards.
How to apply: For any rename chore, reuse the guard script and keep the exclusion list from spec.md.
