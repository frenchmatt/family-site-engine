# Example data schema

A family site keeps its own files in `data/`. The engine repo ships only this placeholder set so `npm test` and `npm run build` work without any real family records. The examples below use placeholder names only.

Copy these files into `data/` and replace every placeholder with that family's records. Do not commit real names, photos, or places to the engine repo.

## site.config.json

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

Optional `origins` is the **Where we came from** section. Each entry has `name`, `place`, and `conf` (`Confirmed`, `Likely`, or `Lead`), plus optional `note`, `sources`, and `branches` (or a single `branch`) for grandparent surname badges. Omit `origins` to hide the section. Entries without `branches` or `branch` still render.

## people.json

- `people`: list of people
  - required: `id`, `name`, `short`, `branch`, `branchLabel`, `relation`, `conf` (`Confirmed`, `Likely`, or `Lead`)
  - optional: `living`, `born`, `birthPlace`, `died`, `deathPlace`, `places`, `spouse`, `parents`, `story`, `docs`, `siblings`, `note`, `sources`
  - optional `photo`: `{ "kind": "portrait", "file": "photos/example-person.jpg", "caption": "Example Person", "credit": "Example credit", "sourceUrl": "https://example.com/photo" }`
- `unions`: `{ "a": "parentA", "b": "parentB", "children": ["home"], "line": "Confirmed", "lead": false, "conf": "Lead" }`
  - optional `conf` sets the connector line only: `Confirmed` solid, `Likely` dashed, `Lead` dotted. It does not fade the child card. When `conf` is absent, `lead: true` still draws a Lead line and fades the child card.
- `docs`: map of document id to `{ "label": "Example record", "file": "images/example-record.jpg" }`
  - `file` may also point at a PDF, HTML, Markdown, or text proof in `images/` or `docs/`
- `paths`: migration routes with `id`, `branch`, `title`, `people`, and `stops` (`place`, `when`, optional `note`)
- optional `openQuestions` and `note`

Living people keep the names supplied in `people.json` and omit birth dates, death dates, and addresses.

## events.json

```json
[
  { "year": 1900, "when": "1900", "branch": "north", "kind": "Birth", "text": "Example Person was born.", "people": ["home"], "photo": "photos/example-person.jpg" }
]
```

## stories.json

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

## treasures.json

```json
[
  { "file": "images/example-record.jpg", "title": "Example record", "year": 1900, "branch": "north", "caption": "An example document." }
]
```

## mysteries.json

```json
{
  "intro": "Questions that are still open.",
  "asks": [{ "question": "Who was Example Person's parent?", "detail": "The record does not say." }],
  "note": "Optional note."
}
```

## images/ and photos/

Document scans live in `images/`. Optional PDF, HTML, Markdown, and text proofs live in `docs/`. Portraits and headstones live in `photos/`, with card and timeline thumbnails in `photos/thumbs/`. The placeholder set includes tiny example files for those paths.

Optional event `photo` shows a timeline thumbnail. When it is omitted, the timeline uses the first listed person who has a photo.
