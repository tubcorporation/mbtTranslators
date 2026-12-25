# mapsbytub Translation Portal ('mbtTranslators')

Collaborative web portal for translating maps and projects by **MCM Tuber / mapsbytub**, developed and operated by **Tub Corporation**.

**Official URL:** [https://tubcorporation.github.io/mbtTranslators/](https://tubcorporation.github.io/mbtTranslators/)

---

## Key Features

- **24/7 Secure Access:** Static portal hosted on GitHub Pages with an individual account system managed via **Supabase** authentication.
- **Data Protection and Encryption:** All user information, suggestions, votes, and approved strings are stored and protected using Supabase's infrastructure and **Row Level Security (RLS)** policies, with encrypted communications (HTTPS/TLS) and encryption at rest.
- **Interactive Translation Editor:**
  - Visual statuses per string: **Green** (approved), **Light blue** (with suggestions), and **Gray** (no suggestions).
  - Support for interactive `%%...%%` tokens that should not be translated and are inserted at the last cursor position.
  - Public name/nickname imported directly from the user's account (editable only from the profile).
- **Profile Privacy:** No standard user or moderator can view private data of other registered profiles.