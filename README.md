# CJ-TS-TEMPLATES

Creates a new TypeScript frontend that works from the first commit: an example screen with its data,
tests, CI, containers and documentation. The frontend counterpart of
[CJ-PY-TEMPLATES](https://github.com/cjgalvisc96/CJ-PY-TEMPLATES).

- **Framework**: React (Vite, TanStack Router) or Next.js (App Router), with React Compiler
- **Architecture**: [Feature-Sliced Design](https://feature-sliced.design/), enforced by a linter
- **UI**: Tailwind CSS 4 with design tokens, dark mode, accessibility tested
- **Data**: TanStack Query, React Hook Form and zod, against a mock API or a real one
- **Optional**: login and roles, and observability with OpenTelemetry (Datadog or Grafana)
- **Quality**: TypeScript 7 (strict), Biome, Knip, Vitest, Playwright, a size budget and security scans,
  in GitHub or GitLab CI

![The example screen](docs/screenshots/example-light.png)

## Create a project

You need [Node.js](https://nodejs.org/) 24 or newer, [uv](https://docs.astral.sh/uv/) (it runs the
generator), git, [Task](https://taskfile.dev/), and Docker (or Podman) for the containers.

```bash
git clone https://github.com/cjgalvisc96/CJ-TS-TEMPLATES
cd CJ-TS-TEMPLATES
task create-app APP=my-app
```

The project is created next to this folder, with its dependencies installed and a first commit. Run it:

```bash
cd ../my-app
task run           # http://localhost:3000, with hot reload and a mock API
task check:all     # every quality check
task test:e2e      # the production build in a real browser
task               # everything else it can do
```

### More examples

```bash
task create-app APP=my-app FRAMEWORK=next
task create-app APP=my-app AUTH=true AUTHORIZATION=true
task create-app APP=my-app OBSERVABILITY=true OBSERVABILITY_ENGINE=grafana
task create-app APP=my-app GIT_REPO=github DESCRIPTION="Billing dashboard"
task create-app APP=my-app DEST=~/code/my-app      # in a folder of your choice
```

### With Claude Code

`task install-skill` installs the `/create-frontend-app` skill for every project. Then, where the project
should live:

```
/create-frontend-app APP=my-app FRAMEWORK=next
```

## Options

Only `APP` is required.

| Option | Default | Values | What it decides |
|---|---|---|---|
| `APP` | required | e.g. `my-app` | The name: lowercase, with dashes |
| `FRAMEWORK` | `react` | `react`, `next` | A single-page app served as static files, or server rendering on Node.js |
| `AUTH` | `false` | `true`, `false` | Registration, login, logout and pages only for users |
| `AUTHORIZATION` | `false` | `true`, `false` | Roles: show only what each one may do. Needs `AUTH=true` |
| `OBSERVABILITY` | `false` | `true`, `false` | Traces, web vitals and errors from the browser (and the Next.js server) |
| `OBSERVABILITY_ENGINE` | `datadog` | `datadog`, `grafana` | Where they go: Datadog, simulated locally, or a local Grafana |
| `GIT_REPO` | `gitlab` | `gitlab`, `github` | Which CI pipeline to create |
| `NODE_VERSION` | `24` | `24`, `26` | The Node.js version |
| `CONTAINER` | `docker` | `docker`, `podman` | What runs the local stack |
| `DESCRIPTION` | — | text | One line about the project |

<details>
<summary>Less common options</summary>

| Option | Default | Values | What it decides |
|---|---|---|---|
| `OUTPUT` | next to this folder | a folder | Create the project inside it, as `OUTPUT/APP` |
| `DEST` | `OUTPUT/APP` | a folder | Create the project exactly there, e.g. in an empty repository you just cloned |
| `SETUP` | `true` | `true`, `false` | `false` only writes the files: no dependencies, no `.env`, no first commit |
| `TEMPLATE` | the published template | `local` | What to create the project from. `local` is this clone, with your changes |

</details>

Choose `next` when search engines must index the content or the first load must arrive rendered.
Otherwise `react` is simpler to run: static files behind nginx.

## Architecture

Code is split by what it means to the business. A layer only imports from the ones below it, and slices
of one layer do not import each other:

```
src/
├── app/         # routes, providers, global styles
├── pages/       # one slice per screen
├── widgets/     # large blocks shared by pages
├── features/    # what the user does: create-dummy, delete-dummy
├── entities/    # what the business has: dummy
└── shared/      # UI kit, HTTP client, settings
```

Why not the DDD layers of the backend templates: the business rules live in the API. What grows in a
frontend is the number of screens and actions, and this keeps each one separate. Both frameworks share
these layers and differ only in the routes.

The browser only calls its own origin, and the server forwards `/api` to `API_URL`. So there is no CORS
to configure, and one image runs in every environment. The example uses the API of a
CJ-PY-TEMPLATES project created with the same `AUTH` and `AUTHORIZATION`: `task run:live` connects to it.

**Login.** With `next`, the tokens stay in `HttpOnly` cookies that scripts cannot read. With `react` there is
no server to do that: the access token stays in memory and the refresh token in `localStorage`, behind a
strict Content-Security-Policy. Roles decide what the screen offers; the API is what refuses.

**Observability.** The browser sends OpenTelemetry to its own origin (`/otlp`), and the server forwards it to
a collector. Requests carry the trace on, so the spans of the backend join those of the browser.

## Update a project

Improvements made here can reach the projects already created. In a project:

```bash
task template:check     # is there a newer version?
task template:update    # get it, keeping your changes
```

If both changed the same lines, you get conflict markers to resolve, as with git.

To publish a version, here on `main`: `task release VERSION=v1.0.0`. From the first release on, projects get the
latest release; until then, they get the latest commit of `main`.

## Screenshots

Taken with Playwright from generated projects.

**Dark mode**, which follows the system

![The example in dark mode](docs/screenshots/example-dark.png)

**Deleting asks first**, in a native dialog

![Confirmation dialog](docs/screenshots/delete-dialog.png)

**Login**, with `AUTH=true`

![Login page](docs/screenshots/login.png)

**Roles**, with `AUTHORIZATION=true`: a member can create but is not offered to delete

![The example as a member](docs/screenshots/member.png)

**Observability**, with `OBSERVABILITY=true OBSERVABILITY_ENGINE=grafana`: what users experience

![Grafana dashboard with web vitals, requests, errors and traces](docs/screenshots/grafana.png)

<details>
<summary>The same screen with <code>FRAMEWORK=next</code></summary>

![The example on Next.js](docs/screenshots/next-light.png)

</details>

## Change the template

The files of a project are in `template/`, and the options in `copier.yml`. Template expressions, in contents
and in file names, use `[= value =]`, `[% if ... %]` and `[# comment #]`. The usual `{{ }}` is left to JSX, Task
and GitHub Actions, so it needs no escaping. Check a change with:

```bash
task test                          # create one project per framework, run its checks and browser tests
task test FRAMEWORK=next           # just one, or with other options
task test:stack                    # run a project's containers for real
task test:update                   # update an existing project
```

CI runs them on every push to `main` and every pull request.

## License

[MIT](LICENSE)
