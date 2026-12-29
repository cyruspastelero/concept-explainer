<p align="center">
  <img src="assets/logo/lockup.svg" alt="Concept Explainer" height="56">
</p>

<p align="center">
  <b>Tell your coding agent what to explain. Get one interactive page that teaches it.</b>
</p>

<p align="center">
  <a href="https://github.com/cyruspastelero/concept-explainer/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/cyruspastelero/concept-explainer/actions/workflows/ci.yml/badge.svg"></a>
  <a href="https://github.com/cyruspastelero/concept-explainer/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/cyruspastelero/concept-explainer?color=171717"></a>
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-d2430e"></a>
  <img alt="Node 18.3 or newer" src="https://img.shields.io/badge/node-%E2%89%A518.3-171717">
  <img alt="Zero dependencies" src="https://img.shields.io/badge/dependencies-0-666666">
</p>

<p align="center">
  <a href="https://cyruspastelero.github.io/concept-explainer/examples/taskflow.html"><b>Live demo</b></a>
  &nbsp;·&nbsp;
  <a href="#quick-start"><b>Quick start</b></a>
  &nbsp;·&nbsp;
  <a href="#docs"><b>Docs</b></a>
</p>

<p align="center">
  <a href="https://cyruspastelero.github.io/concept-explainer/examples/taskflow.html"><img src="docs/media/demo.gif" alt="A Concept Explainer page: the opening question, a request in two steps, the map, code and a quiz" width="860"></a>
</p>

**Why can you see a new task before your teammate gets the email?**
[Follow the task in the demo](https://cyruspastelero.github.io/concept-explainer/examples/taskflow.html#flows).
Then [explore the map](https://cyruspastelero.github.io/concept-explainer/examples/taskflow.html#map)
or [see how the task is stored](https://cyruspastelero.github.io/concept-explainer/examples/taskflow.html#data).

<p align="center">
  <a href="https://github.com/cyruspastelero/concept-explainer/releases/download/v0.3.0/concept-explainer-ad-14s.mp4"><img src="docs/media/launch-ad.gif" alt="The 14-second launch ad: open one lesson, follow each step, see what connects, read the real code, then check yourself" width="960"></a>
  <br>
  <a href="https://github.com/cyruspastelero/concept-explainer/releases/download/v0.3.0/concept-explainer-ad-14s.mp4">Watch it with sound</a>, made with <a href="https://github.com/cyruspastelero/demo-studio">demo-studio</a>
</p>

## Quick start

You need Git, Node.js 18.3 or newer, and a coding agent that can read files and run Node.
The CLI has no npm dependencies.

### 1. Clone the skill

```sh
git clone https://github.com/cyruspastelero/concept-explainer.git ~/concept-explainer
```

### 2. Connect your agent

**Codex, Cursor, Gemini CLI and other agents** can read the skill directly. Include this line in your first prompt.

> Read `~/concept-explainer/SKILL.md` and use it for this lesson.

**Claude Code** users can link the skill and its rule into `~/.claude` with a [one-time install](docs/commands.md#what-install-does).

```sh
node ~/concept-explainer/bin/concept-explainer.mjs install
```

### 3. Ask one question

Open your project in the agent and try a prompt like this one.

> I'm new to this repo. Pick one user action and trace it from the first click to the saved record.
> Show me the line that saves it. What would I see if the save failed?

By default, the agent shows a [time and cost estimate](docs/cost.md) and waits for your approval.
When the lesson is ready, open the HTML file at the path the agent gives you.

### Update to a new version

Pull the latest version, then rebuild your saved lessons so they get the new reader.

```sh
cd ~/concept-explainer && git pull
node bin/concept-explainer.mjs library rebuild
```

`node bin/concept-explainer.mjs --version` shows which one you have. See [what's new in 0.3.0](CHANGELOG.md#030-2026-12-29).

<details>
<summary>Try a sample locally without an agent</summary>

From the clone, validate the sample and build a standalone page without adding it to your library.

```sh
cd ~/concept-explainer
node bin/concept-explainer.mjs validate examples/taskflow.explainer.json --strict
node bin/concept-explainer.mjs build examples/taskflow.explainer.json --no-library --style clean
```

Open `examples/taskflow.html` in your browser.

</details>

## How the lesson works

The [skill](SKILL.md) asks the agent to choose one thing you should be able to predict.
In Taskflow, the app saves the task before a worker sends the email. Once you've traced those steps,
you can answer a harder question. **If the email service goes down, is the task still there?**

- **Follow one example.** The agent adapts the explanation to your experience and introduces terms as you need them.
- **Inspect the evidence.** Select a component or step to see its role and follow source references where available.
  The diagrams use [Galley](https://github.com/cyruspastelero/galley)’s hand-drawn lines and icons.
- **Try a different case.** When quizzes are enabled, the agent asks you to apply the same idea and explains the answer.

The agent writes lesson data in JSON. The CLI renders the same interface across models.
Strict validation flags problems such as repeated headings used as explanations and quiz answers
without reasons. With `--repo`, it also checks code references. A passing build can't tell you
whether the agent interpreted the source correctly.

## What it can explain

| Start with | Ask your agent | Live example |
| --- | --- | --- |
| Repository | Where does a new task go after I click Save? | [Taskflow](https://cyruspastelero.github.io/concept-explainer/examples/taskflow.html) |
| Pull request | What changed in pagination, and what should I test? | [Cursor paging](https://cyruspastelero.github.io/concept-explainer/examples/pr-cursor-paging.html) |
| Proposal | Which option fits our latency requirements? | [Live updates](https://cyruspastelero.github.io/concept-explainer/examples/proposal-live-updates.html) |
| Concept | What happens if I send the same payment twice? | [Idempotency keys](https://cyruspastelero.github.io/concept-explainer/examples/concept-idempotency-keys.html) |
| Commit or range | Which behavior changed between these two commits? | |
| Migration | How will reads work while both databases are live? | |
| Incident | What failed first, and which logs show it? | |

[Browse the diagram gallery](https://cyruspastelero.github.io/concept-explainer/examples/gallery.html)
or compare the [lesson types](references/types.md).

## Reading and sharing

Each lesson is one HTML file that works offline. Share the file or host it and link directly to a
chapter, step or code walkthrough. Review the embedded snippets and file paths before sharing.

By default, the CLI also saves a searchable copy in `~/.concept-explainer`. Run
`node ~/concept-explainer/bin/concept-explainer.mjs library path` to find your [library](docs/library.md).
Keep the lesson JSON so your agent can update it when the source changes.

To open the library from an app icon on macOS, Linux or Windows, run
`node ~/concept-explainer/bin/concept-explainer.mjs install --launcher`.
[How the launcher works](references/launcher.md).

The CLI has no telemetry. Your coding agent may send source material to its AI provider.
See [security and privacy](SECURITY.md).

## Docs

| Page | Read it for |
| --- | --- |
| [What a page looks like](docs/features.md) | Diagrams, walkthroughs, links to any view, styles and Settings |
| [Commands](docs/commands.md) | Every CLI command and what `install` changes |
| [The library](docs/library.md) | Search, serve, the Dock app, sharing bundles |
| [Cost and estimates](docs/cost.md) | Price per run and model |
| [Consistency](docs/consistency.md) | The data contract and the tests that guard the look |
| [`references/`](references/) | The agent-facing specs: data schema, types, visuals, explaining method |
| [Changelog](CHANGELOG.md) | What changed in each release |

## Credits

Type and greys from [Geist](https://vercel.com/geist). Lesson pacing inspired by
[Brilliant](https://brilliant.org), the Playful style by [Duolingo](https://www.duolingo.com)'s design
language, and explanation design by Bret Victor's
[Explorable Explanations](https://worrydream.com/ExplorableExplanations/), Red Blob Games and the C4
model.

Concept Explainer is independent and not affiliated with or endorsed by Vercel, Brilliant or Duolingo.
It includes none of their logos, mascots or illustrations.

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) and run `npm run check`
before opening a PR. Report vulnerabilities using [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE). The Galley pen and icons use Apache 2.0. The fonts use the SIL Open Font License.
See [NOTICE](NOTICE) for credits and license files.
