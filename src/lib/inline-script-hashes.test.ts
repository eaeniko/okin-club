import { describe, expect, it } from "vitest";
import {
  compareScriptHashes,
  inlineScriptHashes,
} from "../../scripts/inline-script-hashes.mjs";

const ALERT_HASH = "'sha256-bhHHL3z2vDgxUt0W3dWQOrprscmda2Y5pLsLg4GF+pI='";

describe("inlineScriptHashes", () => {
  it("AC-23: hashes the exact text of an inline script, in quotes", () => {
    expect(inlineScriptHashes(["<script>alert(1)</script>"])).toEqual([
      ALERT_HASH,
    ]);
  });

  it("AC-23: lists a script shared by two pages once", () => {
    const hashes = inlineScriptHashes([
      '<script id="_R_">alert(1)</script><script>alert(2)</script>',
      "<script>alert(1)</script>",
    ]);

    expect(hashes).toHaveLength(2);
    expect(hashes).toContain(ALERT_HASH);
  });

  it("AC-23: leaves out a script that comes from a file", () => {
    expect(
      inlineScriptHashes(['<script src="/a.js" async=""></script>']),
    ).toEqual([]);
  });
});

describe("compareScriptHashes", () => {
  const [first, second] = ["'sha256-first='", "'sha256-second='"];

  it("AC-24: finds no difference between equal lists, whatever the order", () => {
    expect(compareScriptHashes([first, second], [second, first])).toEqual({
      notAllowed: [],
      leftOver: [],
    });
  });

  it("AC-24: names a script of the pages that the policy does not allow", () => {
    expect(compareScriptHashes([first], [first, second])).toEqual({
      notAllowed: [second],
      leftOver: [],
    });
  });

  it("AC-24: names an allowed script that is in no page", () => {
    expect(compareScriptHashes([first, second], [first])).toEqual({
      notAllowed: [],
      leftOver: [second],
    });
  });
});
