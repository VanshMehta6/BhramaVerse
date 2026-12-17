# Database design (MongoDB + Mongoose)

MongoDB is a **document** database: data is stored in **collections** of JSON-like **documents** instead of relational tables with rows. Relationships are expressed by storing an `ObjectId` that points to a document in another collection (a *reference*, comparable to a foreign key); Mongoose `populate()` performs the join-like lookup. Data that is always read together with its parent (for example a chakra's list of practices) is **embedded** in the document instead.

## Collections (17)
| Collection | Purpose | Key fields / indexes |
|---|---|---|
| users | accounts, roles, profile (UserProfile merged in: 1:1 data is embedded) | unique `email` |
| knowledgesources | citations; `verification` flag (needs-review / verified) | unique `key` |
| spiritualconcepts | Hindu concepts and scriptures | unique `slug`, `name`; text index |
| chakras | seven chakras | unique `slug`, `number` |
| cosmicphenomenas | cosmic topics with `epistemicStatus` | unique `slug`, `name`; `category+order` |
| comparisons | cosmic–spiritual analogy records | **unique compound** (`spiritualConcept`, `cosmicPhenomenon`) |
| meditationtechniques | techniques and steps | unique `slug` |
| meditationsessions | a user's completed or ended timer sessions | `user+createdAt` |
| userreflections | private journal entries | `user+createdAt` |
| quizquestions | questions (answer key hidden by default) | unique `key`; `category+difficulty` |
| quizattempts | graded attempts | `user+createdAt` |
| favorites | user's saved items | **unique compound** (`user`, `itemType`, `item`) |
| learningprogresses | what a user has viewed, counts, last viewed | **unique compound** (`user`, `itemType`, `item`) |
| dailyinsights | rotating daily insight | unique `key` |
| feedbacks | user feedback and admin responses | `status+createdAt` |
| timelineevents | universe timeline | unique `slug`, `order` |
| adminlogs | audit trail of admin actions | `createdAt` |

Not implemented as separate collections: *Scriptures / ScriptureReferences* are covered by `spiritualconcepts.textualReferences` plus `knowledgesources`; *UserProfiles* is merged into `users`. Both choices avoid collections without a real purpose.

## Relationships
```mermaid
erDiagram
  USER ||--o{ USERREFLECTION : writes
  USER ||--o{ MEDITATIONSESSION : records
  USER ||--o{ QUIZATTEMPT : takes
  USER ||--o{ FAVORITE : saves
  USER ||--o{ LEARNINGPROGRESS : tracks
  USER ||--o{ FEEDBACK : submits
  USER ||--o{ ADMINLOG : performs
  QUIZATTEMPT }o--o{ QUIZQUESTION : answers
  MEDITATIONTECHNIQUE ||--o{ MEDITATIONSESSION : used_in
  SPIRITUALCONCEPT ||--o{ COMPARISON : compared
  COSMICPHENOMENA ||--o{ COMPARISON : compared
  SPIRITUALCONCEPT }o--o{ SPIRITUALCONCEPT : related
  COSMICPHENOMENA }o--o{ COSMICPHENOMENA : related
  CHAKRA }o--o{ SPIRITUALCONCEPT : related
  TIMELINEEVENT }o--o{ COSMICPHENOMENA : related
  FAVORITE }o--|| CHAKRA : "item (polymorphic refPath)"
  KNOWLEDGESOURCE }o--o{ CHAKRA : cited_by
  KNOWLEDGESOURCE }o--o{ SPIRITUALCONCEPT : cited_by
  KNOWLEDGESOURCE }o--o{ COSMICPHENOMENA : cited_by
  KNOWLEDGESOURCE }o--o{ COMPARISON : cited_by
```
`favorites` and `learningprogresses` use a **polymorphic reference** (`refPath`): `item` points at a chakra, concept, phenomenon, comparison or technique depending on `itemType`.

## Data ownership
Every user-owned query filters by `user: req.user._id` (reflections, sessions, attempts, favorites, progress). Another user's `_id` returns 404, not 403, so existence is not leaked. Admins can see counts of reflections, never their text.

## Seeding
`npm run seed` upserts by stable `slug`/`key`. Re-running updates text and creates no duplicates. It never deletes and never touches `users`.

## Changes in this revision
- `knowledgesources.verification` (default `needs-review`) so unverified citations are never presented as verified.
- `users.passwordChangedAt`: JWTs issued before a password change are rejected.
- `learningprogresses`: a view within 30 minutes of the previous one is not counted again.
- Admin deletion of a spiritual concept or cosmic phenomenon is blocked while a comparison references it (prevents dangling references).
- `isArchived` flag (plugin `models/plugins/archivable.js`) on chakras, spiritual concepts, cosmic phenomena, comparisons, meditation techniques and quiz questions.
- `users.preferences.personalization` controls recommendations.
- Seeding is insert-only by default; `content:refresh` is the explicit overwrite migration.
- `knowledgesources.verifiedBy / verifiedAt / verificationNotes` record the editorial check; only `PATCH /admin/sources/:id/verify` changes them.
