# Study Point Security Specification (Phase 0)

## 1. Data Invariants
1. **Public Intake Only, Admin-Only Private Reads**: Anonymous visitors may create `enquiries` (only with `status == 'New'`) and `contactMessages` (only with `status == 'Unread'`), using server-verified `request.time` timestamps. Anonymous or non-admin users can NEVER read, list, update, or delete `enquiries`, `students`, `contactMessages`, or `admins`.
2. **PII Isolation**: `students`, `enquiries`, and `contactMessages` contain parent/child names and phone numbers (PII). All `get` and `list` operations on those collections are strictly restricted to `isAdmin()`. The `teachers` collection contains strictly public faculty directory metadata (no phone numbers, addresses, or emails).
3. **Strict Schema & Size Bounds**: Every document write (`create` and `update`) enforces `keys().hasAll(...)` / `keys().hasOnly(...)` on create, `affectedKeys().hasOnly(...)` on update, strict string `.size()` bounds, phone regex validation (`^[0-9+\-\s()]{7,20}$`), valid document IDs (`^[a-zA-Z0-9_\-]+$`, max 128 chars), and immutable `createdAt`.
4. **Verified Admin Identity**: `isAdmin()` requires `request.auth != null` and either an explicit `/admins/{request.auth.uid}` document OR verified owner email (`request.auth.token.email == 'ms2861604@gmail.com' && request.auth.token.email_verified == true`).

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Enquiry Status Spoof**: Public `create` on `/enquiries/e1` with `status: "Admitted"` (must fail; only `"New"` allowed).
2. **Enquiry Shadow / Ghost Field Injection**: Public `create` on `/enquiries/e2` including `isVerified: true` (must fail `hasOnly()`).
3. **Enquiry Timestamp Forgery**: Public `create` on `/enquiries/e3` with client-forged `createdAt` not equal to `request.time` (must fail).
4. **Enquiry PII Scraping**: Unauthenticated or non-admin `get` or `list` on `/enquiries` (must fail).
5. **Contact Message Status Spoof**: Public `create` on `/contactMessages/c1` with `status: "Read"` (must fail; only `"Unread"` allowed).
6. **Contact Message Resource Poisoning**: Public `create` on `/contactMessages/c2` with `message` > 1000 characters or oversized doc ID > 128 chars (must fail).
7. **Student Record Unauthorized Read**: Non-admin authenticated user `get` or `list` on `/students` (must fail).
8. **Student Record Unauthorized Write**: Non-admin authenticated user `create` on `/students/s1` (must fail).
9. **Teacher Tampering by Non-Admin**: Non-admin authenticated user `update` or `delete` on `/teachers/gautam` (must fail).
10. **Admin Self-Escalation**: Non-admin authenticated user `create` on `/admins/{theirUid}` with `role: "admin"` (must fail).
11. **Unverified Admin Email Spoof**: User with `email: "ms2861604@gmail.com"` and `email_verified: false` attempting `list` on `/enquiries` (must fail).
12. **Immutable `createdAt` Tampering**: Admin `update` on `/enquiries/e1` changing `createdAt` or injecting unknown key `adminOverride: true` (must fail).
