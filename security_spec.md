# Security Specification: SunuPost Firestore Rules

## 1. Data Invariants

1. **User Identity Invariant**: A user record (`/users/{userId}`) can only be created or modified if `request.auth.uid == userId` and the user's role cannot be self-escalated to `ADMIN`.
2. **Profile Ownership Invariant**: A business profile (`/profiles/{profileId}`) must have `userId == request.auth.uid` and can only be updated by its owner or a platform admin.
3. **Assignment Access Invariant**: A content assignment (`/contentAssignments/{assignmentId}`) can only be read, modified, or updated by the assigned user (`resource.data.userId == request.auth.uid`) or an administrator.
4. **Subscription Protection Invariant**: Subscriptions (`/subscriptions/{subId}`) are managed by trusted payment/admin backend logic and cannot be arbitrarily activated by non-admin users.
5. **Feedback Integrity Invariant**: A feedback entry (`/feedbacks/{feedbackId}`) must be authored by the user who owns the associated assignment, with `rating` between 1 and 5.
6. **Payment Immutability Invariant**: Payment records (`/payments/{paymentId}`) cannot be forged or tampered with by clients once created.
7. **Admin Access Invariant**: Admin privileges require presence in `/admins/$(request.auth.uid)` or authenticated matching of the designated runtime root admin (`mouhamadoualaminn@gmail.com`).

---

## 2. The "Dirty Dozen" Payloads

1. **Payload 1 (Self-Role-Escalation)**:
   - Operation: `CREATE /users/user_123`
   - Data: `{ id: "user_123", email: "user@example.com", name: "Attacker", role: "ADMIN", status: "ACTIVE", createdAt: request.time }`
   - Target: Try to register directly as an ADMIN. Must return `PERMISSION_DENIED`.

2. **Payload 2 (Impersonation Write)**:
   - Operation: `CREATE /users/victim_999`
   - Auth UID: `user_attacker_111`
   - Data: `{ id: "victim_999", email: "victim@example.com", name: "Victim", role: "ENTREPRENEUR", status: "ACTIVE", createdAt: request.time }`
   - Must return `PERMISSION_DENIED`.

3. **Payload 3 (Profile Hijacking)**:
   - Operation: `UPDATE /profiles/prof_target`
   - Auth UID: `user_random_456` (Target owner: `user_victim_789`)
   - Data: `{ businessName: "Hacked Business" }`
   - Must return `PERMISSION_DENIED`.

4. **Payload 4 (Ghost Field Injection)**:
   - Operation: `UPDATE /users/user_123`
   - Auth UID: `user_123`
   - Data: `{ name: "New Name", isSuperuser: true, bypassPayment: true }`
   - Must return `PERMISSION_DENIED` (Anti-update gap / strict keys).

5. **Payload 5 (Junk ID Poisoning)**:
   - Operation: `GET /users/` + "A".repeat(2000)
   - Must return `PERMISSION_DENIED` (`isValidId` length bound guard).

6. **Payload 6 (Subscription Self-Activation)**:
   - Operation: `CREATE /subscriptions/sub_free`
   - Auth UID: `user_123`
   - Data: `{ id: "sub_free", userId: "user_123", planId: "annual_pro", status: "ACTIVE", startDate: request.time }`
   - Non-admin client creation must return `PERMISSION_DENIED`.

7. **Payload 7 (Unbounded Payload Denial of Wallet)**:
   - Operation: `UPDATE /profiles/prof_123`
   - Auth UID: `user_123`
   - Data: `{ description: "X".repeat(50000) }`
   - Must return `PERMISSION_DENIED` (Exceeds `maxLength` 2048).

8. **Payload 8 (Assignment Tampering)**:
   - Operation: `UPDATE /contentAssignments/assign_other`
   - Auth UID: `user_attacker` (Assigned to: `user_victim`)
   - Data: `{ status: "USED" }`
   - Must return `PERMISSION_DENIED`.

9. **Payload 9 (Feedback Rating Poisoning)**:
   - Operation: `CREATE /feedbacks/feed_123`
   - Auth UID: `user_123`
   - Data: `{ id: "feed_123", userId: "user_123", assignmentId: "assign_123", rating: 9999, resultType: "ORDER", createdAt: request.time }`
   - Must return `PERMISSION_DENIED` (Rating must be valid integer 1-5).

10. **Payload 10 (Direct Payment Status Forgery)**:
    - Operation: `CREATE /payments/pay_spoof`
    - Auth UID: `user_123`
    - Data: `{ id: "pay_spoof", userId: "user_123", amount: 15000, currency: "XOF", status: "PAID", createdAt: request.time }`
    - Non-admin client setting `status: "PAID"` directly must return `PERMISSION_DENIED`.

11. **Payload 11 (Blanket List Query Scraping)**:
    - Operation: `LIST /users` without UID filter by standard user
    - Must return `PERMISSION_DENIED` (Must restrict read to owner or admin).

12. **Payload 12 (Admin Doc Self-Creation)**:
    - Operation: `CREATE /admins/attacker_uid`
    - Auth UID: `attacker_uid`
    - Data: `{ id: "attacker_uid", email: "attacker@gmail.com", role: "SUPER_ADMIN" }`
    - Must return `PERMISSION_DENIED`.
