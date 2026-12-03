# Prompt Gym Security Specification

## 1. Data Invariants
1. **Identity Isolation**: A user document `/users/{userId}` and all subcollections (`challengeProgress`, `attempts`, `bookmarks`) can only be read or written by the authenticated user whose `request.auth.uid == userId` and `request.auth.token.email_verified == true` (for writes).
2. **No PII Leakage**: Listing `/users` is strictly forbidden (`allow list: if false`). Individual `/users/{userId}` reads are restricted strictly to the owner.
3. **Referential Integrity**: Subcollection documents (`challengeProgress`, `attempts`, `bookmarks`) cannot exist without a parent `/users/{userId}` document (`exists(...)` Master Gate on create/update) and must store `userId == request.auth.uid`.
4. **Immutable Audit & Creation Fields**: `uid`, `userId`, `challengeId`, and `createdAt` cannot be modified after creation. `attempts` are strictly append-only (no update or delete).
5. **Bounded Progression & Resource Limits**: XP increments per update are capped (`<= existing().xp + 500`), `completedCount` increments by at most 1 per update, scores are integers `0..100`, and all string fields have strict `.size()` upper bounds.
6. **Temporal Integrity**: All `createdAt` and `updatedAt` timestamps must equal `request.time`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated User Read**: `GET /users/user_1` with `auth: null` -> `PERMISSION_DENIED`.
2. **Cross-User PII Read**: `GET /users/user_2` authenticated as `user_1` -> `PERMISSION_DENIED`.
3. **User Collection Scraping**: `LIST /users` authenticated as `user_1` -> `PERMISSION_DENIED`.
4. **Unverified Email Write**: `CREATE /users/user_1` with `email_verified: false` -> `PERMISSION_DENIED`.
5. **Shadow Field Injection on User Create**: `CREATE /users/user_1` with extra `{ isAdmin: true }` -> `PERMISSION_DENIED`.
6. **Initial XP Spoofing**: `CREATE /users/user_1` with `{ xp: 99999 }` -> `PERMISSION_DENIED`.
7. **Massive XP Jump on Update**: `UPDATE /users/user_1` jumping `xp` from `100` to `50000` -> `PERMISSION_DENIED`.
8. **Client Timestamp Forgery**: `CREATE /users/user_1` with backdated `createdAt` instead of `request.time` -> `PERMISSION_DENIED`.
9. **ID Poisoning**: `CREATE /users/user_1/bookmarks/bad$id..with..chars` -> `PERMISSION_DENIED`.
10. **Orphaned Subcollection Write**: `CREATE /users/user_1/attempts/att_1` when `/users/user_1` does not exist -> `PERMISSION_DENIED`.
11. **Attempt History Tampering**: `UPDATE /users/user_1/attempts/att_1` changing `score: 100` -> `PERMISSION_DENIED`.
12. **Best Score Regression / Oversized Prompt**: `UPDATE /users/user_1/challengeProgress/c1` with `lastPrompt` > 2000 chars or `bestScore < existing.bestScore` -> `PERMISSION_DENIED`.
