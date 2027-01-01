# Design

RecallFerry converts local AI exports into memory files that other assistants
and coding agents can load. The TypeScript CLI is the default implementation.
The Spring module repeats the same local pipeline in Java 21.

## Goals

- Read a local ZIP, `.tgz`, folder, or file. Do not fetch export URLs.
- Detect a known source layout, or fall back to a generic importer and say so.
- Merge several inputs and drop duplicate conversations and memory notes.
- Redact obvious secrets and personal identifiers before preview or write.
- Preview by default. Write only with `--write`, guided `yes`, or MCP
  `write: true`.
- Keep the TypeScript CLI and stdio MCP server free of network calls.

## Data flow

```mermaid
flowchart LR
  input["Local ZIP, tgz, folder, or file"] --> load["Load text files"]
  load --> detect["Detect source layout"]
  detect --> parse["Parse conversations and memories"]
  parse --> merge["Merge and drop duplicates"]
  merge --> redact["Redact secrets and identifiers"]
  redact --> preview["Preview files and redaction counts"]
  preview --> gate{"Write requested?"}
  gate -->|no| stop["Print preview only"]
  gate -->|yes| write["Write target layouts"]
```

Inspect stops after detection and counting. Preview and convert share the merge,
redact, and render steps. Convert writes only after the explicit write gate.

## Components

| Area | TypeScript | Spring |
| --- | --- | --- |
| CLI | `src/cli.ts`, `src/guide.ts` | `cli/CliRunner.java` |
| Load ZIP / tar / folder | `src/io.ts`, `src/zip.ts`, `src/tar.ts` | `io/ExportLoader.java` |
| Detect and parse | `src/detect.ts`, `src/parsers/` | `parse/` |
| Merge | `src/merge.ts` | `merge/Merger.java` |
| Redact | `src/redact.ts` | `redact/Redactor.java` |
| Write targets | `src/writers.ts` | `write/MemoryWriter.java` |
| Stdio MCP | `src/mcp.ts` | `mcp/RecallFerryMcpTools.java` |

`inspect --json` and MCP `inspect_export` return counts, format labels, and
warnings. They do not return conversation or memory text.

Writers refuse a relative path that resolves outside the output directory.

## MCP tools

The stdio server exposes four tools:

- `list_formats` lists sources and targets
- `inspect_export` detects local paths and counts records
- `preview_conversion` converts in memory and writes nothing
- `convert_memory` writes only when `write` is `true`

URLs are rejected. The server talks stdio only.

## Privacy boundaries

Account files such as `user.json` are skipped. Redaction reports counts, not
the original values. Optional Spring `--enrich` is off by default and, when
enabled, sends already redacted conversation text to the configured chat model.

See [Privacy and redaction](docs/privacy.md) and [MCP server](docs/mcp.md).
