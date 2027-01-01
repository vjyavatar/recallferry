import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { redactText } from "../dist/redact.js";

// Synthetic values only. Each entry is [sample text, secret fragment that must disappear].
// Assemble scanner-sensitive prefixes at runtime so the fixture file is not itself a secret.
const stripeLive = ["sk", "live", "51SyntheticExampleKey000000000000"].join("_");
const slackWebhook = ["https://hooks.slack.com/services", "T00000000", "B00000000", "SYNTHETICWEBHOOKTOKEN000"].join("/");

const shouldRedact = {
  jwt: ["session eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U", "dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U"],
  gho: ["token gho_SYNTHETIC0000000000000000000000", "gho_SYNTHETIC0000000000000000000000"],
  ghs: ["token ghs_SYNTHETIC0000000000000000000000", "ghs_SYNTHETIC0000000000000000000000"],
  aws_secret: ["aws_secret_access_key = wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY", "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY"],
  india_phone_grouped: ["call +91 98765 43210", "98765 43210"],
  json_password: ['{"password":"hunter2secret"}', "hunter2secret"],
  json_api_key: ['{"apiKey":"supersecretvalue"}', "supersecretvalue"],
  client_secret: ["client_secret=GOCSPX-SyntheticOauthSecret01", "GOCSPX-SyntheticOauthSecret01"],
  stripe_live: [`key ${stripeLive}`, stripeLive],
  npm_token: ["token npm_abcdefghijklmnopqrstuvwxyz123456", "npm_abcdefghijklmnopqrstuvwxyz123456"],
  hf_token: ["token hf_abcdefghijklmnopqrstuvwxyz123456", "hf_abcdefghijklmnopqrstuvwxyz123456"],
  gitlab_pat: ["token glpat-abcdefghijklmnopqrstuv", "glpat-abcdefghijklmnopqrstuv"],
  xai_key: ["key xai-abcdefghijklmnopqrstuvwxyz123456", "xai-abcdefghijklmnopqrstuvwxyz123456"],
  sendgrid: ["key SG.abcdefghijklmnopqrstuv.abcdefghijklmnopqrstuvwxyz1234567890abcd", "SG.abcdefghijklmnopqrstuv.abcdefghijklmnopqrstuvwxyz1234567890abcd"],
  slack_webhook: [`hook ${slackWebhook}`, "SYNTHETICWEBHOOKTOKEN000"],
  postgres_url: ["db postgres://admin:SuperSecretPass@localhost:5432/app", "SuperSecretPass"],
  basic_auth: ["Authorization: Basic dXNlcjpTeW50aGV0aWNQYXNz", "dXNlcjpTeW50aGV0aWNQYXNz"],
};

const shouldKeep = {
  plain_sentence: "Remember that I prefer short answers.",
  version: "Use node 24.24.0 and python 3.13.5",
  eyj_word: "The word eyJust is not a token",
  short_number: "Order 12345 shipped",
  npm_install: "Run npm install before npm test",
  postgres_no_password: "Connect with postgres://localhost:5432/app",
};

describe("quality redaction additions", () => {
  for (const [name, [text, secret]] of Object.entries(shouldRedact)) {
    it(`redacts ${name}`, () => {
      const out = redactText(text).text;
      assert.equal(out.includes(secret), false, `${name} leaked`);
      assert.match(out, /\[REDACTED_(SECRET|PHONE)\]/);
    });
  }
  for (const [name, text] of Object.entries(shouldKeep)) {
    it(`keeps ordinary text: ${name}`, () => {
      assert.equal(redactText(text).text, text);
    });
  }
  it("still redacts the original cases", () => {
    const out = redactText("Email alex.gardener@example.com phone 415-555-0100 key sk-test-SYNTHETICKEY0001 password: hunter2").text;
    for (const v of ["alex.gardener@example.com", "415-555-0100", "sk-test-SYNTHETICKEY0001", "hunter2"]) {
      assert.equal(out.includes(v), false);
    }
  });
});
