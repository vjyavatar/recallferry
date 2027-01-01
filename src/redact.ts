import type { RedactionHit, RedactionReport } from "./types.js";

interface Pattern {
  kind: string;
  regex: RegExp;
  replace: (match: string, ...groups: string[]) => string;
}

function secret(): string {
  return "[REDACTED_SECRET]";
}

const PATTERNS: Pattern[] = [
  {
    kind: "private-key",
    regex: /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z0-9 ]*PRIVATE KEY-----/g,
    replace: secret,
  },
  {
    kind: "api-key",
    regex:
      /\b(?:sk-(?:ant-|proj-|live-|test-)?[A-Za-z0-9_-]{16,}|sk_(?:live|test)_[A-Za-z0-9]{16,}|rk_(?:live|test)_[A-Za-z0-9]{16,}|whsec_[A-Za-z0-9]{16,}|AIza[0-9A-Za-z_-]{20,}|gh[oprsu]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|glpat-[A-Za-z0-9_-]{20,}|npm_[A-Za-z0-9]{20,}|hf_[A-Za-z0-9]{20,}|xai-[A-Za-z0-9]{16,}|xox[baprs]-[A-Za-z0-9-]{10,}|AKIA[0-9A-Z]{16}|SG\.[A-Za-z0-9_-]{16,}\.[A-Za-z0-9_-]{16,})\b/g,
    replace: secret,
  },
  {
    kind: "jwt",
    regex: /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g,
    replace: secret,
  },
  {
    kind: "bearer-token",
    regex: /\bBearer\s+[A-Za-z0-9._\-+=/]{16,}/gi,
    replace: () => "Bearer [REDACTED_SECRET]",
  },
  {
    kind: "basic-auth",
    regex: /\bBasic\s+[A-Za-z0-9+/=]{8,}/gi,
    replace: () => "Basic [REDACTED_SECRET]",
  },
  {
    kind: "assigned-secret",
    regex:
      /(["']?)\b(?:api[_-]?key|client[_-]?secret|secret|token|password|passwd|pwd)\b\1?\s*[:=]\s*["']?[^\s"',}]{4,}["']?/gi,
    replace: secret,
  },
  {
    kind: "aws-secret",
    regex: /\baws[_-]?secret[_-]?access[_-]?key\b\s*[:=]\s*["']?[A-Za-z0-9/+=]{40}/gi,
    replace: secret,
  },
  {
    kind: "connection-string",
    regex: /\b((?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|rediss?|amqps?):\/\/[^:/\s]+:)([^@/\s]+)(@)/gi,
    replace: (_match, prefix, _password, at) => `${prefix}[REDACTED_SECRET]${at}`,
  },
  {
    kind: "slack-webhook",
    regex: /https:\/\/hooks\.slack\.com\/services\/[A-Za-z0-9]+\/[A-Za-z0-9]+\/[A-Za-z0-9_-]+/gi,
    replace: secret,
  },
  {
    kind: "email",
    regex: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi,
    replace: () => "[REDACTED_EMAIL]",
  },
  {
    kind: "phone",
    regex:
      /(?<!\w)(?:\+\d{1,3}[\s.-]?)?(?:\(?\d{3}\)?[\s.-]?)\d{3}[\s.-]?\d{4}(?!\w)|(?<!\w)\+91[\s.-]?\d{5}[\s.-]?\d{5}(?!\w)/g,
    replace: () => "[REDACTED_PHONE]",
  },
];

export function redactText(input: string): { text: string; hits: RedactionHit[] } {
  let text = input;
  const counts = new Map<string, number>();

  for (const pattern of PATTERNS) {
    pattern.regex.lastIndex = 0;
    text = text.replace(pattern.regex, (...args) => {
      counts.set(pattern.kind, (counts.get(pattern.kind) ?? 0) + 1);
      const match = String(args[0] ?? "");
      const groups = args.slice(1, -2).map((value) => String(value ?? ""));
      return pattern.replace(match, ...groups);
    });
  }

  const hits = [...counts.entries()]
    .map(([kind, count]) => ({ kind, count }))
    .sort((a, b) => a.kind.localeCompare(b.kind));
  return { text, hits };
}

export function mergeHits(groups: RedactionHit[][]): RedactionReport {
  const counts = new Map<string, number>();
  for (const group of groups) {
    for (const hit of group) {
      counts.set(hit.kind, (counts.get(hit.kind) ?? 0) + hit.count);
    }
  }
  const hits = [...counts.entries()]
    .map(([kind, count]) => ({ kind, count }))
    .sort((a, b) => a.kind.localeCompare(b.kind));
  const total = hits.reduce((sum, hit) => sum + hit.count, 0);
  return { hits, total };
}

export function formatRedactionReport(report: RedactionReport): string {
  const lines = [
    "# Redaction report",
    "",
    "RecallFerry redacts obvious secrets and personal identifiers before writing memory files.",
    "This report lists counts only. The original values are not stored here.",
    "",
    `Total redactions: ${report.total}`,
    "",
  ];
  if (report.hits.length === 0) {
    lines.push("No secrets or obvious personal identifiers were found.");
  } else {
    lines.push("| Kind | Count |", "| --- | ---: |");
    for (const hit of report.hits) {
      lines.push(`| ${hit.kind} | ${hit.count} |`);
    }
  }
  lines.push(
    "",
    "Review the preview before writing files. Redaction is best-effort and can miss unusual secret formats.",
    "",
  );
  return lines.join("\n");
}
