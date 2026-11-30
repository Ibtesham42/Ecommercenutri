import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/env", () => ({ env: { authSecret: "test-secret", appUrl: "https://nutriyet.in" } }));
const findMany = vi.fn();
const findFirst = vi.fn();
const create = vi.fn();
const update = vi.fn();
vi.mock("@/lib/prisma", () => ({
  prisma: { newsletterSubscriber: { findMany: (a: unknown) => findMany(a), findFirst: (a: unknown) => findFirst(a), create: (a: unknown) => create(a), update: (a: unknown) => update(a) } },
}));

const consent = await import("@/lib/marketing/consent");

describe("unsubscribe tokens", () => {
  it("verifies its own token, case/space-insensitively on the address", () => {
    const t = consent.unsubscribeToken("Asha@Example.com ");
    expect(consent.verifyUnsubscribeToken("asha@example.com", t)).toBe(true);
  });
  it("rejects a token issued for another address, a tampered or empty token", () => {
    const t = consent.unsubscribeToken("asha@example.com");
    expect(consent.verifyUnsubscribeToken("ravi@example.com", t)).toBe(false);
    expect(consent.verifyUnsubscribeToken("asha@example.com", t.slice(0, -1) + (t.endsWith("A") ? "B" : "A"))).toBe(false);
    expect(consent.verifyUnsubscribeToken("asha@example.com", "")).toBe(false);
  });
  it("builds a signed page link and RFC 8058 one-click headers (POST, https only)", () => {
    const url = consent.unsubscribeUrl("asha@example.com");
    expect(url).toMatch(/^https:\/\/nutriyet\.in\/unsubscribe\?e=asha%40example\.com&t=/);
    const h = consent.unsubscribeHeaders("asha@example.com");
    expect(h["List-Unsubscribe-Post"]).toBe("List-Unsubscribe=One-Click");
    expect(h["List-Unsubscribe"]).toMatch(/^<https:\/\/nutriyet\.in\/api\/marketing\/unsubscribe\?e=/);
    expect(h["List-Unsubscribe"]).not.toContain("mailto:");
  });
});

describe("suppression ledger", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });
  it("returns only unsubscribed addresses, normalised", async () => {
    findMany.mockResolvedValue([{ email: "Asha@Example.com" }]);
    const s = await consent.suppressedEmails(["asha@example.com", "ravi@example.com", ""]);
    expect([...s]).toEqual(["asha@example.com"]);
    expect(findMany.mock.calls[0][0].where.unsubscribedAt).toEqual({ not: null });
  });
  it("skips the query for an empty list", async () => {
    expect((await consent.suppressedEmails([])).size).toBe(0);
    expect(findMany).not.toHaveBeenCalled();
  });
  it("records an unsubscribe for a new address, and is idempotent for an existing one", async () => {
    findFirst.mockResolvedValueOnce(null);
    await consent.recordUnsubscribe("New@Example.com");
    expect(create.mock.calls[0][0].data).toMatchObject({ email: "new@example.com", source: "unsubscribe-link" });
    findFirst.mockResolvedValueOnce({ id: "x", unsubscribedAt: new Date() });
    await consent.recordUnsubscribe("new@example.com");
    expect(update).not.toHaveBeenCalled();
    findFirst.mockResolvedValueOnce({ id: "y", unsubscribedAt: null });
    await consent.recordUnsubscribe("sub@example.com");
    expect(update.mock.calls[0][0]).toMatchObject({ where: { id: "y" } });
  });
});
