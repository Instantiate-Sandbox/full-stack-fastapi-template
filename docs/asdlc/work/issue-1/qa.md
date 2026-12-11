## Round 1 · 2026-12-11
Survey: user-facing names are "Full Stack FastAPI Template/Project" (README, Footer, index.html, .env PROJECT_NAME, docs headings) and "FastAPI Template" (route page titles). Also upstream URLs and `fastapi/full-stack-fastapi-template` repo guards in CI workflows.

Q1.1 [blocking] Should upstream GitHub URLs (CONTRIBUTING links, db.py comment, README links) be left as-is?
  Proposed default: Leave all links to github.com/fastapi/... unchanged (they point to real upstream resources); only change link text.

Q1.2 [blocking] Should CI workflow guards (`github.repository == 'fastapi/full-stack-fastapi-template'`) be left untouched?
  Proposed default: Yes, untouched — they're logic, not text, and changing risks altering CI/deploy behaviour.

Q1.3 [blocking] MIT LICENSE / README licence sentence ("The Full Stack FastAPI Template is licensed under…")?
  Proposed default: Keep LICENSE file untouched (original copyright must stay); change the README sentence to "Instantiate Template is licensed under…" and add a line "Based on Full Stack FastAPI Template by Sebastián Ramírez".

Q1.4 [blocking] Rename "FastAPI Project - X" doc headings (development.md, deployment.md, backend/frontend README) and route titles "… - FastAPI Template" to "Instantiate Template"?
  Proposed default: Yes → "Instantiate Template - Development" etc., and "Login - Instantiate Template" etc.

Q1.5 [nice-to-know] Release notes (release-notes.md, upstream history)?
  Proposed default: Leave unchanged (historical).

Q1.6 [nice-to-know] Code identifiers/slugs (package names `app`, docker/compose names, STACK_NAME, `full-stack-fastapi-project` in pyproject/package.json, DOCKER_IMAGE)?
  Proposed default: Do not rename identifiers; only display text. Env default PROJECT_NAME becomes "Instantiate Template" in .env, deployment docs and backend config default; leave STACK_NAME etc.

Q1.7 [nice-to-know] Are the generated frontend client/OpenAPI title and email templates (which use PROJECT_NAME) fine to change only via PROJECT_NAME?
  Proposed default: Yes; verify no hardcoded names remain in email templates and tests still pass.

## Answers
Q1.1: Leave all links to github.com/fastapi/... unchanged (they point to real upstream resources); only change link text. (proposed default accepted)
Q1.2: Yes, untouched — they're logic, not text, and changing risks altering CI/deploy behaviour. (proposed default accepted)
Q1.3: Keep LICENSE file untouched (original copyright must stay); change the README sentence to "Instantiate Template is licensed under…" and add a line "Based on Full Stack FastAPI Template by Sebastián Ramírez". (proposed default accepted)
Q1.4: Yes → "Instantiate Template - Development" etc., and "Login - Instantiate Template" etc. (proposed default accepted)
Q1.5: Leave unchanged (historical). (proposed default accepted)
Q1.6: Do not rename identifiers; only display text. Env default PROJECT_NAME becomes "Instantiate Template" in .env, deployment docs and backend config default; leave STACK_NAME etc. (proposed default accepted)
Q1.7: Yes; verify no hardcoded names remain in email templates and tests still pass. (proposed default accepted)

READY
