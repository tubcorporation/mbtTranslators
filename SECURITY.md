# mapsbytub Translation Portal - SECURITY POLICY

This document defines the security measures and usage rules for **MCM Tuber — Translation Portal (`mbtTranslators`)**, owned by **Tub Corporation**.

## 1. Architecture & Data Protection

- **24/7 Availability:** The web portal operates continuously on GitHub Pages and **Firebase** cloud services.
- **Data Encryption:** Communications between the browser and the backend take place over encrypted connections (HTTPS/TLS), and data stored in Firebase is encrypted and protected at the database level.
- **Authentication & Privacy:**
  - Each user has an individual account with a unique email address.
  - Passwords are never stored in plain text or in frontend code.
  - Access to tables and critical operations is protected by **Row Level Security (RLS)** policies and role-validated RPC functions.
  - The web client exclusively uses the public Firebase key (`publishable`/`anon` key), designed for browser environments. Secret or `service_role` keys are **never** exposed in this repository.

## 2. Prohibition of Impersonation & Malicious Activity

- **Official Ownership:** This website and the portal at `https://tubcorporation.github.io/mbtTranslators/` belong exclusively to **Tub Corporation** (**MCM Tuber (Minecraft Maps) / mapsbytub**).
- **The following are strictly prohibited:**
  - Impersonating **Tub Corporation**, **MCM Tuber (Minecraft Maps) / mapsbytub**, or others using the code, design, name, or assets of this project.
  - Creating forks or deployed copies for phishing campaigns, credential theft, malware distribution, or any malicious or deceptive activity.
  - Attempting to breach, bypass, or abuse the authentication, rate limits, or security policies of the official Firebase instance.

## 3. Reporting Vulnerabilities

If you discover a security vulnerability or an impersonation attempt targeting this portal:
1. Do **not** publish sensitive details or exploits in a public Issue.
2. Privately contact the **Tub Corporation** team through the project's official channels or by opening a private security advisory on GitHub (if enabled on the repository).
3. Include a clear description of the issue, steps to reproduce it, and its potential impact.

**FOR ANY DOUBT, CONTACT TO:** [mailto:tubgamesdev@gmail.com](tubgamesdev@gmail.com).

---

**© Tub Corporation - 2027**