# itil-incident-kedb-engine

Zero-dependency **ITIL v4** Incident Priority Matrix, Known Error Database (`KEDB`) symptom matcher, and Plain-Language Stakeholder Update generator written in ES Modules.

Built by **[Alain Rahal](https://alainrahal.github.io/)** ([GitHub](https://github.com/AlainRahal) · [LinkedIn](https://www.linkedin.com/in/alain-rahal-it/)).

## Capabilities
- **`classifyIncidentPriority`**: Deterministic ITIL v4 Impact × Urgency matrix outputting `P1`–`P4` priorities, SLA response/resolution targets, and escalation tiers.
- **`matchKnownError`**: Matches sanitized error symptoms against structured KEDB root causes, workarounds, and plain-language summaries.
- **`generateStakeholderUpdate`**: Translates technical incident symptoms into both structured ITIL metadata and calm, jargon-free client/team communications.

## Usage
```bash
npm test
node src/cli.js priority high medium
node src/cli.js match "802.1x port flap and stp tcn"
node src/cli.js brief "ERR_CERT_AUTHORITY_INVALID and 502"
```

## Documentation
- [Architecture & ITIL Design](ARCHITECTURE.md)
- [Security Policy](SECURITY.md)
- [Live ITIL v4 Troubleshooting Runbooks](https://alainrahal.github.io/runbooks/)

## License
MIT
