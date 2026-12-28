import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { redactText } from "../dist/redact.js";

// Synthetic values only.
const shouldRedact = {
  jwt: "session eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U",
  gho: "token gho_SYNTHETIC0000000000000000000000",
  ghs: "token ghs_SYNTHETIC0000000000000000000000",
  aws_secret: "aws_secret_access_key = wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY",
  india_phone_grouped: "call +91 98765 43210",
};

const shouldKeep = {
  plain_sentence: "Remember that I prefer short answers.",
  version: "Use node 24.24.0 and python 3.13.5",
  eyj_word: "The word eyJust is not a token",
  short_number: "Order 12345 shipped",
};

describe("quality redaction additions", () => {
  for (const [name, text] of Object.entries(shouldRedact)) {
    it(`redacts ${name}`, () => {
      const out = redactText(text).text;
      const secret = text.split(" ").pop();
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
