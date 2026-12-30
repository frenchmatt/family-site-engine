# family-site-engine

Shared application code for family-history websites. Two family sites run this same engine and swap only `data/`. This repository is a library and template. It is not a published website, and it contains no real family records.

The engine is a Vite + React + TypeScript static site. Application code lives in `src/`. A family site pins that `src/` at a tagged release and supplies its own `data/`.

Current release: `v1.0.7` (`ENGINE_VERSION`).

`v1.0.7` shows grandparent surname badges on origin cards from optional `branches` (or a single `branch`). The tree still uses Topola's relatives chart, centered on the home person from the site config. Family chips highlight and dim matching cards and scroll the first match into view. Swipe and pinch still pan and zoom the chart.

## How a family site consumes the engine

A family site is its own repository. It contains:

- a pinned copy of this engine at a tagged version, including `src/` and the supporting build files
- `ENGINE_VERSION`, set to that tag
- its own `data/` directory

`src/` must stay byte-for-byte identical to the tagged engine release. Family-specific names, photos, places, stories, and documents belong only in `data/`.

Supporting build files that a site copies from the same tag:

- `index.html`, `package.json`, `package-lock.json`
- `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`
- `public/favicon.svg`, `public/robots.txt`
- `scripts/`, `tests/`, `example-data/`
- `.gitignore`, after removing the `data` ignore rule

### Fetch a tagged release

This is a public repository. Clone it with the public GitHub URL, replacing `<owner>` with the repository owner, or use `<your-repo-url>` if the engine is hosted somewhere else.

Public clone URL:

```text
https://github.com/<owner>/family-site-engine.git
```

```bash
git clone --branch v1.0.5 --depth 1 https://github.com/<owner>/family-site-engine.git /tmp/family-site-engine
```

If git cannot fetch the repository, use the code-only release tarball `family-site-engine-v1.0.5.tar.gz`. `npm run package:template` writes that archive from a checkout of the tag. It contains the engine source, tests, scripts, and placeholder `example-data/`. It does not contain a family site's `data/`. The v1.0.5 release report includes that tarball.

```bash
mkdir -p /tmp/family-site-engine
tar -xzf family-site-engine-v1.0.5.tar.gz -C /tmp/family-site-engine
```

From the tag checkout, the same archive can be rebuilt with:

```bash
npm ci
npm run package:template
```

### Adopt `v1.0.5`

From the family site repository, after fetching the tag by clone or tarball:

```bash
# Replace engine files. Leave this site's data/ and .git alone.
rm -rf src tests scripts example-data public
tar -C /tmp/family-site-engine --exclude .git --exclude data --exclude node_modules --exclude dist -cf - . | tar -xf -
```

Then:

1. Delete the `data` line from `.gitignore` so the site can commit family files.
2. Create `data/` from the schema below, or copy `example-data/` to `data/` and replace the placeholders.
3. Keep `ENGINE_VERSION` at `v1.0.5`.
4. Install, test, and build:

```bash
npm ci
npm test
npm run build
npm run check:no-family-data
```

5. Confirm `src/` still matches the tag. See [Identical-code check](#identical-code-check).

Do not edit files under `src/` in a family site. If the UI needs a change, change it in this engine, tag a new release, and update every site to that tag.

## Data schema

`src/data.ts` loads these files from `data/`:

| File | Role |
| --- | --- |
| `site.config.json` | Site title, branches, map center, and place coordinates |
| `people.json` | People, unions, documents, and migration paths |
| `events.json` | Timeline events |
| `stories.json` | Story cards |
| `treasures.json` | Document gallery |
| `mysteries.json` | Open questions |
| `images/` | Document scans |
| `docs/` | Optional PDF, HTML, Markdown, and text proofs |
| `photos/` | Portraits and headstones |
| `photos/thumbs/` | Tree-card and timeline thumbnails, same filenames as `photos/` |

### `site.config.json`

```json
{
  "title": "Example Family",
  "subtitle": "A short line under the title.",
  "eyebrow": "North · South",
  "description": "A family history site.",
  "homePersonId": "home",
  "families": [
    { "id": "north", "label": "North", "color": "#0072B2", "memberIds": ["home", "parentA"] },
    { "id": "south", "label": "South", "color": "#E69F00", "memberIds": ["parentB"] }
  ],
  "generationLabels": { "0": "Home", "1": "Parents" },
  "treeIntro": "Everyone in the family, with the oldest generation at the top.",
  "footer": "Notes for the footer.",
  "mapCenter": [0, 0],
  "mapZoom": 2,
  "places": { "Example Town": [0, 0] },
  "origins": [
    {
      "name": "North",
      "place": "Example Town",
      "conf": "Confirmed",
      "note": "Example origin note.",
      "sources": [{ "label": "Example source" }],
      "branches": ["north"]
    }
  ]
}
```

Every person id must appear in exactly one `families[].memberIds` list. `homePersonId` must match a person.

Optional `origins` draws a **Where we came from** section. Omit the field, or set it to `[]`, to hide that section. Each entry uses:

- required: `name` (line or family name), `place`, `conf` (`Confirmed`, `Likely`, or `Lead`)
- optional: `note`, `sources` (`{ "label": "Example source", "url": "https://example.com/source" }`)
- optional: `branches` (family ids such as `["north"]`) for grandparent surname badges. If `branches` is omitted, a single `branch` id is used instead. Entries without either field still render.

The section shows each entry's `conf` label and any matching surname badges.

### `people.json`

- `people`: list of people
  - required: `id`, `name`, `short`, `branch`, `branchLabel`, `relation`, `conf` (`Confirmed`, `Likely`, or `Lead`)
  - optional: `living`, `born`, `birthPlace`, `died`, `deathPlace`, `places`, `spouse`, `parents`, `story`, `docs`, `siblings`, `note`, `sources`
  - optional `photo`: `{ "kind": "portrait", "file": "photos/example-person.jpg", "caption": "Example Person", "credit": "Example credit", "sourceUrl": "https://example.com/photo" }`
- `unions`: `{ "a": "parentA", "b": "parentB", "children": ["home"], "line": "Confirmed", "lead": false, "conf": "Lead" }`
  - optional `conf`: connector-line confidence (`Confirmed` solid, `Likely` dashed, `Lead` dotted). When `conf` is set, the line uses that value and the child card is not faded or restyled by the union. A Lead parent of a Confirmed child can therefore keep a dotted line while the child card stays normal.
  - when `conf` is absent, the engine keeps the previous behavior: `lead: true` draws a Lead line and fades the child card; otherwise the line follows the child's `conf`.
- `docs`: map of document id to `{ "label": "Example record", "file": "images/example-record.jpg" }`
  - `file` may be an image, PDF, HTML, Markdown, or plain-text path under `images/` or `docs/`
  - the document viewer shows images with zoom, embeds a PDF with an open-in-new-tab fallback, shows HTML in a sandboxed iframe, and renders Markdown or text inline
- `paths`: migration routes with `id`, `branch`, `title`, `people`, and `stops` (`place`, `when`, optional `note`)
- optional `openQuestions` and `note`

Living people keep the names supplied in `people.json` and omit birth dates, death dates, and addresses.

### `events.json`

```json
[
  { "year": 1900, "when": "1900", "branch": "north", "kind": "Birth", "text": "Example Person was born.", "people": ["home"], "photo": "photos/example-person.jpg" }
]
```

Optional `photo` is a path under `photos/`. When it is omitted, the timeline uses the first listed person who has a `photo`. The event shows `photos/thumbs/<filename>` when that thumbnail path can be resolved. Events without a photo stay text-only.

### `stories.json`

```json
[
  {
    "id": "example-story",
    "title": "An example story",
    "image": "images/example-record.jpg",
    "imageCaption": "Example record",
    "paragraphs": ["Example Person is named in this record."],
    "sources": [{ "label": "Example source" }],
    "branches": ["north"]
  }
]
```

### `treasures.json`

```json
[
  { "file": "images/example-record.jpg", "title": "Example record", "year": 1900, "branch": "north", "caption": "An example document." }
]
```

### `mysteries.json`

```json
{
  "intro": "Questions that are still open.",
  "asks": [{ "question": "Who was Example Person's parent?", "detail": "The record does not say." }],
  "note": "Optional note."
}
```

`example-data/` holds a tiny placeholder set that matches this schema. The engine uses it for standalone `npm test` and `npm run build` when `data/` is absent. The same schema is summarized in `example-data/README.md`.

`npm run dev` and `npm run build` copy `data/images`, `data/photos`, and `data/docs` into `public/data` so the browser can load them. The tree is drawn in the browser by Topola from the people and unions.

## Update to a new engine version

1. Read the new tag's notes and confirm the data schema is unchanged, or update `data/` if the schema changed.
2. Fetch the engine and replace the site's engine files with that tag, leaving `data/` untouched:

```bash
git clone --branch v1.0.5 --depth 1 https://github.com/<owner>/family-site-engine.git /tmp/family-site-engine
rm -rf src tests scripts example-data public
tar -C /tmp/family-site-engine --exclude .git --exclude data --exclude node_modules --exclude dist -cf - . | tar -xf -
```

3. Delete the `data` line from `.gitignore` again if the engine copy restored it.
4. Set `ENGINE_VERSION` to the new tag.
5. Run `npm ci`, `npm test`, `npm run build`, and `npm run check:no-family-data`.
6. Run the identical-code check against the new tag.

Keep both family sites on the same tag so they continue to run identical code.

## Identical-code check

A family site can prove its `src/` matches a tagged engine release.

Clone the engine next to the site, then from the site root:

```bash
git clone https://github.com/<owner>/family-site-engine.git ../family-site-engine
git -C ../family-site-engine fetch --tags
npm run check:identical-src -- --engine ../family-site-engine --ref v1.0.5
```

The script hashes every file under the site's `src/` and compares that hash with `src/` from the tagged engine commit. It prints the SHA-256 on success. On failure it lists missing, extra, and changed files.

`--ref` defaults to the contents of `ENGINE_VERSION`. You can also set `FAMILY_SITE_ENGINE` instead of `--engine`.

To print the local `src/` hash only:

```bash
npm run hash:src
```

## Engine development

This repository must stay free of family data. Do not add a committed `data/` folder, real names, photos, or places. Use only the fixtures in `example-data/` and `tests/fixtures/`.

```bash
npm ci
npm test
npm run build
npm run check:no-family-data
```

`npm run build` copies `example-data/` into a gitignored `data/` directory when no site `data/` is present, so the engine builds on its own.

`npm run check:no-family-data` fails if this engine tracks `data/`, if `src/` contains photos, or if a packaged template contains family files. On a family site that has real `data/people.json`, the same command also fails if `src/`, `tests/`, the README examples, or a packaged template contains a name, id, or place from that site's data.

## Privacy

A family site is static. `robots.txt` disallows indexing, and pages include a noindex tag. Living people keep the names supplied in `data/people.json` and omit birth dates, death dates, and addresses.
