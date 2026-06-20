# Security Specification — AchieveHub AI

## 1. Data Invariants
1. Students can only create, update, or delete profiles, certificates, projects, and custom history activities that belong directly to their authenticated account.
2. Portfolios are public. Therefore, `read` access for student certificates, projects, and activities must be publicly accessible (or readable without restrictions) so that their public portfolio page performs correctly.
3. Every schema contains size restrictions to prevent "Denial of Wallet" resource floods.
4. Input strings and identifiers must be verified with safe character patterns (regex) where applicable.

## 2. Dirty Dozen Payloads to Reject
Below are twelve example payloads designed to challenge identity and integrity, all of which will be rejected:
1. **Profile Hijack**: Attempting to create or update another student's profile.
2. **Untracked Fields**: Profile write with unmapped shadow fields.
3. **Invalid Email Formats**: Emails over-size.
4. **Massive Certificate Title**: Over-limit length certificates title to consume storage.
5. **Alien UID Ownership Injection**: Uploading a certificate but setting the UID to another user.
6. **SQL/Injection ID**: Creating records with toxic ID characters (e.g. `../inject`).
7. **Tampering with Read Invariants**: Modifying a certificate without matching own userId.
8. **Malicious Sibling Batches**: Creating duplicate orphaned activity entries.
9. **Project Data Stuffing**: Setting overly long descriptions (2MB text payloads).
10. **Custom Privilege Attempt**: Setting non-existent RBAC parameters inside the profile.
11. **Negative Score Settings**: Setting user points directly to values like -9999.
12. **Malicious Deletions**: An unauthenticated or secondary user deleting certificates.
