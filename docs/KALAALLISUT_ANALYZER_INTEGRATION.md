# Kalaallisut analyzer integration and rights gate

## Implemented boundary

OQAASERISSOQ can call an external HTTPS analyzer before an AI request. The adapter sends only `{ language: "kal", text }`, accepts bounded `normalized` and `issues` fields, labels all returned diagnostics as untrusted suggestions, and keeps the existing AI path working if the analyzer is unavailable.

The adapter is disabled by default. It requires both:

- `KALAALLISUT_ANALYZER_URL=https://...`
- `KALAALLISUT_ANALYZER_RIGHTS_APPROVED=true`

This prevents accidental transfer of user text or use of a linguistic resource before its deployment, licence and privacy terms are approved.

## GiellaLT

The registry pins the reviewed upstream point to commit `27f62196624448472fd69c33611b6cb7f8ed8e81` (2026-12-01). No GiellaLT source code, corpus or regression-test data is copied into OQAASERISSOQ. A separately deployed analyzer must preserve its own GPL-3.0-or-later obligations, source availability and notices. App-store and commercial distribution must be reviewed against the repository's section-7 exception before enabling production traffic.

Analyzer output is not Gold Dataset evidence and does not prove natural Kalaallisut quality. Human review remains required.

## Norynta pilot

The 2026-12-02 supplier email describes a proposed ten-hour West Greenlandic read-speech pilot and proposed rights for AI training, evaluation, commercial apps, derived datasets and trained-model distribution. The full contract clauses have not been verified in this repository. The resource remains blocked from training and production until all of the following are recorded:

- signed order and final licence;
- signed per-speaker consent and provenance manifest;
- exact withdrawal effect on raw files, derived data and trained models;
- retention/deletion and privacy/security terms;
- prompt-text ownership and licence;
- raw-audio redistribution permission;
- delivered sample acceptance and human quality review.

No payment or supplier commitment is made by this change.
