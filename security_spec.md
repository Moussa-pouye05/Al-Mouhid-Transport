# Security Specification — AL MOUHID TRANSPORT

## 1. Data Invariants
1. **Quote Creation Integrity**: Public clients may create documents in `/quotes/{quoteId}` only with `status == 'À contacter'`, `trackingRef == ''`, exact required keys, bounded strings, bounded `destinations` list (`1 <= size <= 10`), and server timestamps (`createdAt == request.time`, `updatedAt == request.time`).
2. **PII Isolation**: Public clients CANNOT read, list, update, or delete `/quotes` or `/transportContacts`. Only verified Admins (`isAdmin()`) can read or mutate PII records.
3. **Public Tracking Lookup Without Enumeration**: Unauthenticated visitors may perform `get` on `/transports/{trackingRef}` (which contains zero PII—only route, schedule, cargo category, step, status, and timestamps), while `list`, `create`, `update`, and `delete` on `/transports` are restricted strictly to `isAdmin()`.
4. **Admin Email Spoofing Guard**: Bootstrapped admin access checks both `request.auth.token.email == 'moussa.pouye.dev@gmail.com'` AND `request.auth.token.email_verified == true`, or existence in `/admins/$(request.auth.uid)`.
5. **Path Hardening & Bounded Payloads**: Every single-document rule validates `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars) and enforces `.size()` limits on every string and array.
6. **Immutable Creation Timestamps**: On update, `createdAt` must equal `existing().createdAt` and `updatedAt` must equal `request.time`.
7. **Video Chunk Integrity & Privacy**: Public clients may create immutable video chunks in `/quotes/{quoteId}/videoChunks/{chunkId}` ONLY when the parent `/quotes/{quoteId}` exists, `chunkId` matches `^chunk_[0-9]{3}$`, `index` is `0..23`, `totalChunks` is `1..24`, `mimeType` matches `^video/...`, `data.size() <= 720000`, and `createdAt == request.time`. Reading, listing, and deleting video chunks is strictly restricted to `isAdmin()`. Updates to video chunks are always denied.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Shadow Field Injection on Quote Create**: Adding `isAdmin: true` or `approvedPrice: 0` to `/quotes/DEV-2026-9001` -> rejected by `keys().hasOnly(...)`.
2. **Pre-Accepted Quote Spoofing**: Public user submitting `/quotes/DEV-2026-9002` with `status: 'Accepté'` and `trackingRef: 'AMT-2026-99999'` -> rejected by `status == 'À contacter' && trackingRef == ''`.
3. **Timestamp Forgery on Quote Create**: Submitting `createdAt: '2020-01-01'` instead of `request.time` -> rejected by `createdAt == request.time`.
4. **Unbounded Destinations Array**: Submitting `/quotes/DEV-2026-9003` with 25 destination strings -> rejected by `destinations.size() <= 10`.
5. **Non-String Element Type in Array**: Submitting `destinations: [12345]` -> rejected by `destinations[0] is string`.
6. **Denial-of-Wallet String Overflow**: Submitting a 50KB `notes` field on `/quotes/DEV-2026-9004` -> rejected by `notes.size() <= 1500`.
7. **ID Poisoning on Path Variable**: Attempting `create` at `/quotes/bad$id!@#` or >128 char ID -> rejected by `isValidId(quoteId)`.
8. **PII Scraping List on Quotes**: Non-admin authenticated or unauthenticated user calling `list` on `/quotes` -> rejected by `isAdmin()`.
9. **PII Scraping Get on TransportContacts**: Non-admin user reading `/transportContacts/AMT-2026-00125` -> rejected by `isAdmin()`.
10. **Public Enumeration of Transports**: Unauthenticated user calling `list` on `/transports` -> rejected by `allow list: if isAdmin()`.
11. **Unverified Admin Email Spoof**: Signed-in user with `email: 'moussa.pouye.dev@gmail.com'` and `email_verified: false` reading `/quotes` -> rejected by `email_verified == true`.
12. **Self-Assigned Admin Escalation**: Non-admin user writing `/admins/{theirUid}` -> rejected by `allow write: if isAdmin()`.
13. **Orphaned or Oversized Video Chunk**: Public user uploading `/quotes/NONEXISTENT/videoChunks/chunk_000` or invalid MIME type / chunk > 720KB -> rejected by `exists(...)` and `isValidVideoChunkCreate(...)`.
14. **Public Video Scraping**: Non-admin user reading `/quotes/{quoteId}/videoChunks/chunk_000` -> rejected by `isAdmin()`.
