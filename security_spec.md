# Security Specification — Vánoční Sámovka Leaderboard

## 1. Data Invariants
1. Every document in `/leaderboard/{entryId}` is a valid `LeaderboardScore` containing ONLY the 6 allowed keys: `name`, `characterId`, `timeSeconds`, `authorUid`, `isPublic`, `createdAt`.
2. `name` is a non-empty string with length `1..24`.
3. `characterId` is strictly one of: `jirka`, `henrieta`, `audrey`, `kuba`, `bara`, `tashi`, `kristi`.
4. `timeSeconds` is a finite number strictly in `1..86400` (must be an integer or positive number within 24 hours).
5. `authorUid` strictly equals `request.auth.uid` (no identity spoofing), and the user must be authenticated with `request.auth.token.email_verified == true`.
6. `isPublic` is strictly `true` (so list queries always enforce non-PII public visibility).
7. `createdAt` strictly equals `request.time` (server-assigned timestamp, cannot be forged).
8. Document ID `entryId` matches `^[a-zA-Z0-9_\-]+$` with length `1..128`.
9. No updates or deletes are permitted after creation (scores are immutable once recorded; prevents score tampering or deletion by other players).
10. Zero PII (no email, phone, address, or profile photo URL) is stored in `/leaderboard/{entryId}`.

## 2. The "Dirty Dozen" Payloads (all MUST be denied)
1. **Unauthenticated Create**: Create `/leaderboard/s1` with `request.auth == null`.
2. **Unverified Email Create**: Create with `request.auth.token.email_verified == false`.
3. **Identity Spoofing**: Create with `authorUid: "someone-else-uid"` != `request.auth.uid`.
4. **Ghost / Shadow Field**: Create with extra field `{ ..., isAdmin: true }`.
5. **PII Leak Field**: Create with extra field `{ ..., email: "user@example.com" }`.
6. **Invalid Character ID**: Create with `characterId: "santa"`.
7. **Oversized Name**: Create with `name` of 25+ characters (or empty `""`).
8. **Negative / Zero / Huge Time**: Create with `timeSeconds: 0`, `-10`, or `999999`.
9. **Forged Timestamp**: Create with client-supplied `createdAt` != `request.time`.
10. **ID Poisoning**: Create at `/leaderboard/bad id with spaces!` or 150-char ID.
11. **Post-Submit Tampering (Update)**: Attempt `update` on an existing score to lower `timeSeconds`.
12. **Score Deletion / Unbounded List Scrape**: Attempt `delete` on a score, or `list` without `limit <= 100` / where `isPublic == false`.
