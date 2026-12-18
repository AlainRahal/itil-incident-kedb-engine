# Architecture — ITIL Incident & KEDB Engine

## Design Principles
1. **Deterministic Priority Classification:** Maps normalized `{ impact, urgency }` strictly to `P1`–`P4` ITIL v4 service levels without heuristic ambiguity.
2. **Known Error Database (KEDB) Separation:** Each KEDB record separates `rootCause` (for engineers), `workaround` (for L1–L3 restoration), and `plainSummary` (for non-technical stakeholders).
3. **Zero External Dependencies:** Runs strictly on Node.js >= 20 built-in modules (`node:test`, `node:assert`) with zero network access or telemetry.
