# Security policy

RecallFerry is a local converter. The TypeScript CLI and stdio MCP server read
files on disk, redact obvious secrets, and write files only after an explicit
`--write`, guided `yes`, or MCP `write: true`.

## Supported versions

| Version | Supported |
| --- | --- |
| 0.3.x | Yes |

npm `latest` may lag the repository. Check `CHANGELOG.md` for the version in
this tree versus the published package.

## Reporting a vulnerability

Please do not open a public issue for an undisclosed vulnerability, and do not
paste a real ChatGPT, Claude, Gemini, or other assistant export.

Use GitHub private vulnerability reporting on
[vjyavatar/recallferry](https://github.com/vjyavatar/recallferry/security)
when it is available. If that form is not available, open a public issue that
asks for a private contact channel and leave out exploit details and personal
data.

Include:

- the RecallFerry version or commit
- whether the TypeScript CLI, stdio MCP server, or Spring module is affected
- a synthetic reproduction that does not contain real secrets or personal data

## Scope notes

- Redaction is best-effort. Review the preview before writing files.
- The Spring `--enrich` flag can send already redacted conversation text to the
  chat model you configure. Leave `--enrich` off to keep conversion local.
- This repository does not publish packages, registry entries, or hosted
  services by itself.
