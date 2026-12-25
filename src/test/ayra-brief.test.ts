import { describe, expect, it } from "vitest";

import { appBrief } from "@/lib/sec/brief";
import { pageData } from "@/lib/sec/data";

describe("What AYRA is told", () => {
  it("holds the same critical findings the screen shows", () => {
    const shown = pageData("command/critical-findings", "findings").items;
    const brief = appBrief();
    for (const item of shown) expect(brief).toContain(item.title);
  });

  it("adds the records of the page the person has open", () => {
    const shown = pageData("web/tls-ssl-status", "health").items;
    expect(appBrief()).not.toContain("TLS / SSL Status");
    const brief = appBrief("web", "tls-ssl-status");
    expect(brief).toContain("Web Security Intelligence > TLS / SSL Status");
    for (const item of shown) expect(brief).toContain(item.detail);
  });
});
