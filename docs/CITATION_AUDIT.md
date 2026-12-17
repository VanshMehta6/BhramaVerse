# Citation audit and editorial verification

## Two different checks

BrahmaVerse now tracks two independent statuses per KnowledgeSource:

- `bibliographicVerification`: title, author/translator, edition, publisher/journal, year and stable record URL have a bibliographic record mapped. This is metadata checking only.
- `verification`: an editor has checked the exact educational claims that cite the source and recorded page, chapter, verse, section or DOI locators in `verificationNotes`. This is the public claim-level status.

**Bibliographic metadata must never automatically mark educational claims verified.** The `sources:audit` migration sets only `bibliographicVerification`; it leaves claim-level `verification` at `needs-review`.

## Coverage

The seed catalog contains 36 source records. The bibliographic audit map contains a page/record URL for all 36, including specific NASA Universe/Stars and ESA Cosmic eras/Herschel pages rather than generic institutional homepages. Run `npm run citations:check` to verify that every content source key exists, every source is referenced, and every source has a mapped bibliographic record. This is a deterministic reference-integrity check, not proof of claim accuracy.

## Required editorial review before publishing

Every published content entry and comparison must be checked claim by claim. For each source link, editor must confirm:

1. Exact wording of the educational claim.
2. Exact source passage, page, chapter, verse, section or DOI.
3. Whether source supports claim as stated, including uncertainty and scope.
4. Whether a second source or more recent review is needed.
5. Whether Hindu philosophical claims accurately identify school, text, translation and historical context.
6. Whether scientific claims distinguish observation, established model, hypothesis and speculation.

Do not mark a source's claims reviewed based only on its bibliographic identity. Admin → Knowledge Sources → Mark claims reviewed requires substantive notes and exact locators. The public page separately displays bibliography and claim-review status.

## Specific institutional references

- NASA Universe overview: https://science.nasa.gov/universe/overview/
- NASA Stars: https://science.nasa.gov/universe/stars/
- ESA Cosmic eras: https://www.esa.int/Science_Exploration/Space_Science/Cosmic_eras
- ESA Herschel science objectives: https://www.esa.int/Science_Exploration/Space_Science/Herschel/Science_objectives

These pages are more specific than institutional homepages, but editor must still check whether each exact page supports the claim attached to it.

## Apply bibliographic metadata to MongoDB

After `npm run seed` and MongoDB setup:

```powershell
cd backend
npm run citations:check
npm run sources:audit
```

This updates bibliographic URL/status fields only. It does not modify user data, educational content or claim-level editorial verification.
