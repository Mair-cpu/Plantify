# AI Workflow Rules

## Approach
Spec-driven and incremental. Build one unit from
`context/specs/00-build-plan.md` at a time. Write its spec
before coding it.

## Scoping Rules
- One feature unit at a time, small verifiable steps
- Do not mix frontend, server and rules changes unless the spec needs it

## When to Split Work
- UI and model training in the same step
- Multiple unrelated API routes
- Behavior not defined in the context files

## Handling Missing Requirements
- Never invent collections, fields, endpoints or behavior
- Add an open question to `progress-tracker.md`
- Ask before adding packages not in `architecture.md` or a spec
- No mock data in place of Firebase or the model unless a spec says so

## Delivery
- Give complete replacement files, not partial snippets

## Protected Files
Do not modify unless asked: `.env`, service account keys,
trained model weights, `node_modules/`.

## Keeping Docs in Sync
Update the matching context file when architecture, data,
standards or scope change.

## Before the Next Unit
1. The unit works end to end
2. No invariant is violated
3. `progress-tracker.md` is updated
4. `npm run build` passes
