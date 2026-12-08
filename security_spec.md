# Security Specification — Mind, Machine & Society Studio

## 1. Data Invariants
1. **Strict Ownership**: Every document under `/users/{userId}/books/{bookId}` belongs exclusively to `userId`. Only the authenticated, email-verified user whose `request.auth.uid == userId` can read, create, update, or delete their textbook documents.
2. **Immutable Ownership & Creation Timestamp**: `ownerId` must equal both `userId` and `request.auth.uid` on create and must never change on update. `createdAt` must equal `request.time` on create and must never change on update. `updatedAt` must always equal `request.time`.
3. **Zero Shadow Fields**: Document keys are strictly restricted to the 12 schema fields defined in `firebase-blueprint.json` (`ownerId`, `schemaVersion`, `title`, `subtitle`, `pageSize`, `insideMarginMm`, `outsideMarginMm`, `styles`, `units`, `backMatter`, `createdAt`, `updatedAt`).
4. **Path ID & Size Hardening**: Both `userId` and `bookId` must match `^[a-zA-Z0-9_\-]+$` with max length 128. Every string, map, and list has explicit type and size upper bounds to prevent resource exhaustion.
5. **Default Deny**: Any path outside `/users/{userId}/books/{bookId}` is denied unconditionally.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Read**: `GET /users/alice/books/main` with `auth == null` -> `PERMISSION_DENIED`.
2. **Unverified Email Write**: `CREATE /users/alice/books/main` with `email_verified: false` -> `PERMISSION_DENIED`.
3. **Cross-Tenant Read**: Bob (`uid: "bob"`) attempts `GET /users/alice/books/main` -> `PERMISSION_DENIED`.
4. **Cross-Tenant List**: Bob attempts `LIST /users/alice/books` -> `PERMISSION_DENIED`.
5. **Identity Spoofing on Create**: Alice creates `/users/alice/books/main` with `ownerId: "bob"` -> `PERMISSION_DENIED`.
6. **Shadow Field Injection**: Alice includes extra key `isAdmin: true` in create or update payload -> `PERMISSION_DENIED`.
7. **Immutable Field Tampering**: Alice attempts to alter `createdAt` or `ownerId` during update -> `PERMISSION_DENIED`.
8. **Client-Spoofed Timestamp**: Alice supplies a forged client `updatedAt` timestamp instead of `request.time` -> `PERMISSION_DENIED`.
9. **Path ID Poisoning**: Alice targets `/users/alice/books/../../other` or a 200-character book ID -> `PERMISSION_DENIED`.
10. **Invalid Page Size Enum**: Alice writes `pageSize: "A0"` instead of `"A4"` or `"B5"` -> `PERMISSION_DENIED`.
11. **Oversized Title / Array Exhaustion**: Alice writes a 500-character `title` or 25 entries in `units` -> `PERMISSION_DENIED`.
12. **Value Poisoning on Update**: Alice updates `styles` with a string instead of a validated map, or `units[0]` with a string instead of a map -> `PERMISSION_DENIED`.
