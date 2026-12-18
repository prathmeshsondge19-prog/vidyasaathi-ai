# VidyaSaathi AI Firestore Security Specification

## 1. Data Invariants
1. **Strict Ownership**: Every document under `/users/{userId}` and its subcollections (`roadmapItems`, `quizAttempts`, `weakTopics`) belongs exclusively to the verified user whose `request.auth.uid == userId` and `email_verified == true`.
2. **Relational & Parent Integrity**: Subcollection documents (`roadmapItems`, `quizAttempts`, `weakTopics`) cannot exist without an existing or atomically batched parent `/users/{userId}` document, and their `ownerId` must always equal `userId` and `request.auth.uid`.
3. **Immutability & Temporal Integrity**: `ownerId` and `createdAt` are immutable after document creation. `createdAt` and `updatedAt` must always equal `request.time`. `quizAttempts` are strictly append-only (no `update`).
4. **Payload Bounds & Type Safety**: All strings have explicit `.size()` bounds (`syllabusText <= 25000`, `topic <= 300`, `module <= 160`), document IDs match `^[a-zA-Z0-9_-]+$` (`<= 128`), `preferredLanguage` is constrained to `['English', 'Hindi', 'Marathi']`, and `topicResults` is strictly bounded (`1 <= size <= 20`).

## 2. The Dirty Dozen Adversarial Payloads
1. **Cross-User Profile Read**: User B attempts `get(/users/userA)` -> `PERMISSION_DENIED`.
2. **Unverified Email Write**: User A with `email_verified: false` attempts `set(/users/userA, ...)` -> `PERMISSION_DENIED`.
3. **Owner Spoofing on Create**: User A attempts `set(/users/userA/roadmapItems/item1, { ownerId: 'userB', ... })` -> `PERMISSION_DENIED`.
4. **Shadow Field Injection on Profile**: User A creates `/users/userA` with extra field `isAdmin: true` -> `PERMISSION_DENIED`.
5. **Shadow Update on Roadmap Item**: User A updates `completed` plus shadow field `bonusPoints: 999` -> `PERMISSION_DENIED`.
6. **Client Timestamp Forgery**: User A writes `createdAt` set to a past client timestamp instead of `request.time` -> `PERMISSION_DENIED`.
7. **Immutable Owner Tampering**: User A updates `ownerId` on an existing `weakTopics` doc -> `PERMISSION_DENIED`.
8. **Immutable Quiz Tampering**: User A attempts `update` on `/users/userA/quizAttempts/q1` to raise `score` -> `PERMISSION_DENIED`.
9. **ID Poisoning**: User A attempts to create `/users/userA/roadmapItems/` with a 200-char or `$`-containing ID -> `PERMISSION_DENIED`.
10. **Denial-of-Wallet Oversized String**: User A sends a 100KB `syllabusText` (> 25000 chars) -> `PERMISSION_DENIED`.
11. **Invalid Enum Value**: User A sets `preferredLanguage: 'Klingon'` -> `PERMISSION_DENIED`.
12. **Unauthenticated List Scraping**: Unauthenticated client attempts `list(/users)` or `list(/users/userA/quizAttempts)` -> `PERMISSION_DENIED`.
