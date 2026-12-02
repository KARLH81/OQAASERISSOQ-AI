# OQAASERISSOQ AI — Android internal-test app

The Android app provides six Kalaallisut tools: Allanneq, Nutserineq, Nipilersuut, Pitsanngorsaruk, Meeqqat Create and Ulluinnarni Allagaq. Ulluinnarni Allagaq helps prepare short, respectful everyday messages for school, childcare, work, housing, municipal services and appointments. It uses only user-provided facts and placeholders for missing details; users should not enter sensitive personal information. Requests go through the Vercel server endpoint; the OpenAI API key stays on the server and is never shipped in the APK. Results can be copied or shared from Android. Users can also clear the visible input and response from the screen after confirmation.

The web version is available at https://oqaaserissoq-ai.vercel.app.

## Build and verify

- JDK 17, Android SDK 35, Gradle 8.11.1.
- `gradle assembleDebug lintDebug --no-daemon` builds the internal-test APK.
- `node --test tests/chat.test.mjs` exercises backend handling with mocked responses and makes no API calls or charges.
- GitHub Actions runs the tests and APK build and stores the debug APK as an artifact.

## Current limits

This is an internal-test foundation, not yet a full Play Store release. It has no account/login, saved creations, server-enforced usage limits, subscription, audio generation, image generation or video generation. Device testing, release signing, privacy disclosures and Play Console checks remain. Kalaallisut outputs need human review.

The creator account must remain free, and the creator controls which other accounts receive free access. That access control is not implemented yet. No paid subscription is planned.

Language work can proceed with original or explicitly licensed examples and human reviewers. User drafts are not automatically approved training data. Do not add university content without permission.

## Delivery work

- [Five-track completion board](docs/PROJECT_COMPLETION.md)
- [Future-proof architecture decisions](docs/ARCHITECTURE_DECISIONS.md)
- [Samsung S25 internal beta checklist](docs/SAMSUNG_S25_BETA_TEST.md)
- [Kalaallisut human-review worksheet](docs/KALAALLISUT_HUMAN_REVIEW_TEMPLATE.md)


## Optional Kalaallisut analyzer

The backend can use a separately deployed HTTPS Kalaallisut analyzer as an optional quality aid. No GiellaLT source code or corpus is copied into this repository. The adapter remains off unless both `KALAALLISUT_ANALYZER_URL` is set and `KALAALLISUT_ANALYZER_RIGHTS_APPROVED=true`. Analyzer findings are suggestions only and never replace human review. See [the integration and rights note](docs/KALAALLISUT_ANALYZER_INTEGRATION.md).
