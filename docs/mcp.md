# MCP server

RecallFerry can run as a local MCP server over stdio. An MCP client such as Claude Desktop, Cursor, or Claude Code starts the process and talks to it on standard input and output. The server reads local files only. It makes no network calls and sends no telemetry.

Writing files stays explicit. `preview_conversion` never writes. `convert_memory` writes only when the caller passes `write: true`.

## Start the server

From a built checkout:

```bash
npm install
npm run build
node dist/cli.js mcp
```

The published npm package can start the same stdio server:

```bash
npx recallferry mcp
```

npm `latest` and the MCP registry entry are currently `0.3.0`. This repository is at `0.3.1` and does not publish from CI.

The Spring module can host the same tools. Build the jar, then start it with the `mcp` command:

```bash
mvn -f spring/pom.xml -DskipTests package
java -jar spring/target/recallferry-spring.jar mcp
```

The Spring server uses Spring AI 2.1.1 `spring-ai-starter-mcp-server`, with `spring.ai.mcp.server.stdio=true` only for the `mcp` command. Ordinary CLI commands leave the MCP server off. STDIO is not a network port: the client starts the process and exchanges messages on stdin and stdout. Logs stay off the protocol stream.

## Tools

| Tool | What it does | Writes files |
| --- | --- | --- |
| `list_formats` | Lists supported sources and targets | No |
| `inspect_export` | Detects local export formats and counts conversations and memories | No |
| `preview_conversion` | Converts in memory, redacts secrets, and lists files that would be written | No |
| `convert_memory` | Same conversion as preview. Writes only when `write` is `true` | Only with `write: true` |

`inspect_export`, `preview_conversion`, and `convert_memory` take local `paths`. URLs are rejected. `preview_conversion` and `convert_memory` accept optional `targets`. Omit `targets` to include every target. `convert_memory` also accepts `out`, used only when writing.

Redaction still runs before any preview or write. The tools report redaction counts and do not echo the removed values.

## Claude Desktop

Add this to `claude_desktop_config.json`. On macOS the file is usually `~/Library/Application Support/Claude/claude_desktop_config.json`.

To run the local checkout instead of the published package, point the command at the local build:

```json
{
  "mcpServers": {
    "recallferry": {
      "command": "node",
      "args": ["/absolute/path/to/recallferry/dist/cli.js", "mcp"]
    }
  }
}
```

With the published npm package, the same entry can use:

```json
{
  "mcpServers": {
    "recallferry": {
      "command": "npx",
      "args": ["-y", "recallferry", "mcp"]
    }
  }
}
```

Restart Claude Desktop after saving the file.

## Cursor

Add this to the project file `.cursor/mcp.json`, or to `~/.cursor/mcp.json` for every project:

```json
{
  "mcpServers": {
    "recallferry": {
      "type": "stdio",
      "command": "node",
      "args": ["/absolute/path/to/recallferry/dist/cli.js", "mcp"]
    }
  }
}
```

With the published npm package:

```json
{
  "mcpServers": {
    "recallferry": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "recallferry", "mcp"]
    }
  }
}
```

## Claude Code

From the project directory, using a local checkout:

```bash
claude mcp add --transport stdio recallferry -- node /absolute/path/to/recallferry/dist/cli.js mcp
```

With the published npm package:

```bash
claude mcp add --transport stdio recallferry -- npx -y recallferry mcp
```

You can also put the server in the project `.mcp.json`:

```json
{
  "mcpServers": {
    "recallferry": {
      "command": "node",
      "args": ["/absolute/path/to/recallferry/dist/cli.js", "mcp"]
    }
  }
}
```

## Spring jar client entry

Any of the clients above can start the Spring server instead of the TypeScript CLI:

```json
{
  "mcpServers": {
    "recallferry-spring": {
      "command": "java",
      "args": ["-jar", "/absolute/path/to/recallferry/spring/target/recallferry-spring.jar", "mcp"]
    }
  }
}
```

## Registry manifest

`server.json` is the MCP registry manifest. It uses the name `io.github.vjyavatar/recallferry`, names the npm package `recallferry`, sets the stdio transport, and passes the `mcp` argument. `package.json` includes the matching `mcpName`. The registry currently lists version `0.3.0`. This repository's `server.json` is at `0.3.1` and is not published from CI.

## Ask the assistant

After the client connects, you can ask it to list formats, inspect a local export, preview a conversion, and convert only after you confirm a write. Give it a local path. Do not ask it to fetch an export from the network.
