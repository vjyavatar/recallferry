# Changelog

All notable changes to RecallFerry are recorded here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
This project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

Repository version is `0.3.1`. npm `latest` and the MCP registry entry
`io.github.vjyavatar/recallferry` are still `0.3.0`. This changelog does not
claim that `0.3.1` has been published.

### Fixed

- `inspect --json` now prints format counts and warnings. It no longer dumps
  conversation text, memory text, or unredacted secrets.
- TypeScript `writeOutput` refuses paths that resolve outside the destination
  directory, matching the Spring writer.
- Redaction now covers JSON-quoted assignments such as `"password":"..."`,
  `client_secret=`, Stripe `sk_live_` / `sk_test_` keys, npm, Hugging Face,
  GitLab, and xAI tokens, SendGrid keys, Slack webhook URLs, HTTP Basic
  credentials, and passwords in database connection URLs. The Spring redactor
  uses the same patterns.

### Added

- GitHub Actions CI for `npm test` on Node 20 and 22, and for
  `mvn -f spring/pom.xml test` on Java 21.
- `DESIGN.md`, `SECURITY.md`, issue templates, and a pull request template.

## [0.3.1] - 2026-12-28

### Changed

- Strengthened secret redaction in the TypeScript and Spring modules, including
  JWTs, additional GitHub token prefixes, AWS secret access keys, and grouped
  `+91` phone numbers.

## [0.3.0] - 2026-12-24

### Added

- First public npm release of the TypeScript CLI and stdio MCP server.
- MCP registry entry `io.github.vjyavatar/recallferry` for the npm stdio
  package.

### Changed

- Renamed the project from MemoryPort to RecallFerry. Older `memoryport.json`
  exports still import.
