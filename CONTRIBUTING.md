**English** | [Tiếng Việt](https://github.com/dawviz/dawviz/blob/main/CONTRIBUTING.vi.md)

# Contributing to DAW Visualizer

Thanks for your interest! All code and docs in this project are **public**, and you don't have to write code to help.

| You want to… | What to do |
| :--- | :--- |
| Fix a typo or clarify a doc | Edit the `.md` file in [`docs/`](docs/README.md) (the "Edit this page" button on the docs site opens the right file) and open a pull request |
| Translate the app into a new language | Follow [docs/I18N.md](docs/I18N.md): add `locales/<code>.json` and one line in `locales/index.json`, then run `npm run i18n:check` |
| Report a project file that opens wrong | [Open an issue](https://github.com/dawviz/dawviz/issues/new/choose) with the **format and DAW version** and, if you may share it publicly, a small sample file; say what you expected (for example the BPM or the number of notes) |
| Send a sample project | Use the [sample file form](https://github.com/dawviz/dawviz/issues/new?template=sample-file.yml): name the DAW and version, confirm you have the right to share the file and say whether it may be public. Most wanted: Logic Pro, Pro Tools, Cubase and FL Studio projects, Ableton or Bitwig projects in odd time signatures, and projects with volume/pan automation |
| Share a preset, effect or asset | See [docs/COMMUNITY-CONTENT.md](docs/COMMUNITY-CONTENT.md) and the [dawviz-community](https://github.com/dawviz/dawviz-community) repo; community moderators review every submission |
| Become a moderator | After at least 3 merged contributions, ask a reviewer or maintainer to nominate you ([nomination form](https://github.com/dawviz/dawviz/issues/new?template=nominate-moderator.yml)) |
| Fix a bug or add a feature | Read [AI_CONTEXT.md](AI_CONTEXT.md), then [ARCHITECTURE.md](ARCHITECTURE.md) and the doc section for the area you touch; then [open an issue](https://github.com/dawviz/dawviz/issues/new/choose) or a pull request |

Questions and ideas are welcome in [Discussions](https://github.com/dawviz/dawviz/discussions).

## Setup

```bash
npm install            # Node >= 22.18
npm run dev            # start the web app (Vite) and open the printed URL
npm test               # parsers, Render Core and app logic (no browser needed)
npm run test:components  # React component tests (Vitest)
npm run i18n:check     # check the language files
npm run docs:sync      # regenerate SKELETON and indexes, check links
npm run docs:site      # build the docs website into dist-docs/
```

## Pull request rules

1. **Code and docs change together.** When behaviour changes, update the source doc in `docs/` (never edit `docs/split/**`, `SKELETON.md` or the index block in `AI_CONTEXT.md` by hand), then run `npm run docs:sync`. If people see the change in the app (a button, a field, a shortcut), update the user guide in [`docs/manual/`](docs/manual/README.md) **in both languages**. CI runs `npm run docs:check` and tells you if you forgot something or broke a link.
2. **Add tests.** Pure functions: `node --test`; UI: Vitest. If you couldn't run something, say so in the PR.
3. **Don't guess what hasn't been checked.** Keep the `[VERIFY]` and `[PROVISIONAL]` labels until there is real data; agreed limits are in [ARCHITECTURE.md](ARCHITECTURE.md) section 6 and [PROGRESS.md](PROGRESS.md) section 2.
4. **Every UI string goes through i18n**; library errors and warnings are translated by their code.
5. **No new dependencies** in `packages/*` (the parsers and i18n have no outside dependencies).
6. **Keep private data out of the repo**: keys, paths on your own machine, music project files you may not publish. Add sample files to `test/fixtures` only when you have the right to make them public, and name the source in the PR.
7. **Merging goes through the merge queue.** Once your PR is approved and green, it joins the queue (`gh pr merge <N> --auto`); the queue tests it on top of the latest `main` and merges it if CI stays green. Before you push, run `npm run docs:sync`, `npm run typecheck` and the tests for the part you changed, so CI does not fail on something you could catch locally.
8. **Languages.** Code, identifiers and error codes are in English. The user guide and the contributor files (README, CONTRIBUTING) come in English and Vietnamese. Product and design docs (`docs/product`, `docs/design`, `PROGRESS.md`…) are written in Vietnamese; you may open issues and PRs in English.

## Licence

The project uses the **Apache License 2.0** ([LICENSE](LICENSE)) for code, docs and translations. By sending a pull request you agree that your contribution is licensed the same way (section 5 of Apache-2.0; no CLA to sign).

**DCO (Developer Certificate of Origin):** every commit needs a `Signed-off-by: Name <email>` line, added automatically by `git commit -s`. It confirms you have the right to submit the work under [DCO 1.1](https://developercertificate.org/). CI (the `DCO` workflow) rejects a PR with a commit missing this line; fix it quickly with `git rebase --signoff <base>`. How the project handles spam: [docs/COMMUNITY-MODERATION.md](docs/COMMUNITY-MODERATION.md). Presets and assets carry their own SPDX licence in the file. Sample files in `test/fixtures` have their own sources, see [test/fixtures/README.md](test/fixtures/README.md).
