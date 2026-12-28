---
name: create-frontend-app
description: >-
  Scaffold a new TypeScript frontend (React on Vite, or Next.js) with Tailwind CSS from the
  CJ-TS-TEMPLATES Copier template, into a new directory or a freshly created repository. Use when
  the user asks to create, generate, scaffold or bootstrap a new frontend, web app or UI project from
  the template, e.g. `/create-frontend-app APP=my-app` or `/create-frontend-app APP=my-app FRAMEWORK=next`.
argument-hint: APP=<name> [FRAMEWORK=react|next] [NODE_VERSION=24|26] [AUTH=true] [AUTHORIZATION=true] [OBSERVABILITY=true] [OBSERVABILITY_ENGINE=datadog|grafana] [GIT_REPO=github|gitlab] [CONTAINER=docker|podman] [DEST=<dir>] [DESCRIPTION="<text>"] [SETUP=false]
---

# Skill: Create a Frontend App

Scaffold a new application from the published template
`gh:cjgalvisc96/CJ-TS-TEMPLATES`. This skill is self-contained: it works from any directory and
any repository, with no checkout of the template. It needs Node.js, `uv` and `git`.

Arguments: `$ARGUMENTS`

## Arguments

| Variable | Meaning |
|----------|---------|
| `APP` | Application name in kebab-case (`my-app`). **Required.** |
| `FRAMEWORK` | `react` (a single-page app: Vite, TanStack Router) or `next` (server rendering: Next.js App Router). Default: `react`. |
| `NODE_VERSION` | `24` or `26`. Default: `24`. |
| `AUTH` | `true` or `false`: registration, login, logout and pages only for users. Default: `false`. |
| `AUTHORIZATION` | `true` or `false`: roles that decide what each user is offered; needs `AUTH=true`. Default: `false`. |
| `OBSERVABILITY` | `true` or `false`: OpenTelemetry traces, web vitals and errors from the browser. Default: `false`. |
| `OBSERVABILITY_ENGINE` | `datadog` or `grafana`: where telemetry goes. Default: `datadog`. |
| `GIT_REPO` | `github` or `gitlab`: which CI pipeline is generated. Default: `gitlab`. |
| `CONTAINER` | `docker` or `podman`: engine used by the local stack. Default: `docker`. |
| `DEST` | Project directory. Default: see step 2. |
| `DESCRIPTION` | One-line project description. |
| `SETUP=false` | Only render the files (skip `pnpm install`, `.env`, `git init` and the first commit). |

## Steps

### 1. Resolve the arguments

- If `APP` is missing, ask the user for it. If `FRAMEWORK` is missing, use `react`; suggest `next`
  when the request needs search engines to index the content or pages rendered on the server.
- If the request was phrased in prose ("create a next app called billing-web"), translate it
  into the variables above. Only these two frameworks exist: for any other, say so and stop.
- `AUTHORIZATION=true` needs `AUTH=true`: a role belongs to a user. If only roles were asked for, set both
  and say so.
- `APP` must match `^[a-z][a-z0-9]*(-[a-z0-9]+)*$`. If the user gave something else
  (`My App`, `my_app`), propose the kebab-case form and confirm before continuing.

### 2. Choose the destination

If `DEST` was given, use it. Otherwise look at the current directory:

- **A blank repository** — it holds nothing but `.git`, a `README*`, a `LICENSE*` and/or a
  `.gitignore` (a fresh clone of a newly created repo): scaffold **into it** (`DEST=.`). The
  template replaces `README.md` and `.gitignore`.
- **Not inside a git repository**: scaffold into `./<APP>`.
- **Inside a repository that already has content**: do not assume. Ask whether the project should
  go in a sibling directory (`../<APP>`), a subdirectory (`./<APP>`), or elsewhere.

Never write into a directory that already holds other files, and never delete anything to make
room — report it and ask for another destination.

### 3. Generate

```bash
uvx --from 'copier>=9.5,<10' copier copy --trust --defaults --overwrite \
  -d app_name=<APP> -d framework=<FRAMEWORK> \
  -d author_name="$(git config --get user.name)" \
  -d author_email="$(git config --get user.email)" \
  gh:cjgalvisc96/CJ-TS-TEMPLATES <DEST>
```

- Add `-d node_version=…`, `-d auth=…`, `-d authorization=…`, `-d observability=…`,
  `-d observability_engine=…`, `-d git_repo=…`, `-d container=…` and `-d description="…"` when given. If
  the destination is a clone whose `origin` remote is on GitHub and no `GIT_REPO` was given, suggest
  `github`.
- Prefix the command with `SETUP=false ` when the user asked for files only.
- `--trust` is required: the template's post-render tasks format the code with Biome, install the
  dependencies, seed `.env`, and — only when the destination is not already inside a git
  repository — run `git init` and create the first commit.

In an existing repository nothing is committed: leave the new files for the user to review and
commit, and do not commit or push unless asked.

### 4. Verify

Unless `SETUP=false` was given, confirm the project is born green:

```bash
cd <DEST> && task check:all
```

It needs [Task](https://taskfile.dev/); if `task` is missing, say so instead of improvising the
commands. If it fails, show the failing output and stop: a red gate on a freshly generated project is
a template bug to report, not something to patch in the new project.

### 5. Report

Tell the user where the project is, whether a first commit was created or the files are waiting
to be committed, and the next commands:

```bash
task run            # http://localhost:3000, with hot reload and a mock API
task test:e2e       # the production build in a real browser
task                # every task
```

With `AUTH=true`, say which users the mock API has (`README.md` of the project).

Mention that `dummy` is an example slice to copy, rename or delete, that `task run:live` uses the
real API at `API_URL` (`.env`), that the project carries its own agent harness (`.harness/`, linked
from `.claude/`) with rules, skills (`add-slice`, `add-page`) and specialists (`architect`,
`tester`), and that `task template:update` brings later template versions into it.
