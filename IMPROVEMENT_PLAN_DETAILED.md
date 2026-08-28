# Improvement Plan: create-cognign-app

## Scope
- CLI interactive flow (prompts, non-interactive behavior, template selection)
- Next.js default template structure and optional integrations
- Performance improvements guided by Vercel React/Next.js best practices

## Current Findings (Quick)
- `lib/prompts.js` contains duplicated prompt logic after `module.exports`, which will throw at runtime.
- CLI lists templates (`minimal`, `api-only`) that are not present in `templates/`.
- Non-interactive runs cannot disable auth/db/examples, but the template still requires Clerk/DB env vars.
- Bun is offered in prompts, yet template commands and success messaging do not support it.
- Optional integrations are not reflected in `package.json` and `env.ts` (always required).

## Plan

### Phase 1: Interactive Tool Correctness
1. Remove duplicate prompt blocks and unify project-name validation in `lib/prompts.js`.
2. Derive template options from the `templates/` directory and reuse for `list-templates`.
3. Add a non-interactive overwrite policy (e.g., `--overwrite` or abort with a clear error).
4. Expose non-interactive flags for `includeAuth`, `includeDatabase`, and `includeExamples`, with sensible defaults.
5. Align bun support across prompts, `TemplateProcessor` commands, and the success message.

### Phase 2: Template Modularity
1. Add a real `templates/minimal` folder or introduce conditional sections in the default template.
2. Update `templates/default/package.json` with conditional dependencies/scripts for auth/db.
3. Split `env.ts` validation by feature flags so disabled integrations do not require keys.
4. Extend `TemplateProcessor.shouldIncludeFile()` rules to exclude config and env files tied to disabled features.
5. Update root `README.md` and template `README.md` to match the actual template set.

### Phase 3: Next.js Performance Improvements (Vercel Best Practices)
1. `server-cache-react`: cache `auth()`/`currentUser()` to avoid duplicate calls across layouts/pages.
2. `async-parallel` + `async-api-routes`: parallelize `auth()` and `request.json()` where independent.
3. `server-serialization`: pass only the required fields into client components when needed.
4. `bundle-dynamic-imports`: lazy-load example-heavy components (optional, if keeping examples).
5. `async-suspense-boundaries`: add Suspense boundaries where server data fetching is introduced.

### Phase 4: DX and Testing
1. Add CLI tests for prompt config merging, template resolution, and non-interactive behavior.
2. Add a smoke test that creates each template and runs `next build`.
3. Document expected flags and defaults in `README.md`.

## Open Questions
- Should `minimal` be a separate template folder or a feature-flagged default template?
- What should `--no-interactive` default to for auth/db/examples (on or off)?

## Success Criteria
- CLI runs non-interactive with zero prompts and predictable defaults.
- Template list matches on-disk templates.
- Generated projects build without optional integrations configured.
- Performance improvements align with Vercel best-practice rules.
