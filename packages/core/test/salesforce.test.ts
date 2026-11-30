import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const config = { clientId: "id", clientSecret: "secret", loginUrl: "https://example.my.salesforce.com" };
const lead = { Company: "Acme", Demo_Reference__c: "DEMO-ABC123", LastName: "Jaidee" };

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { headers: { "Content-Type": "application/json" }, status });
const token = () => json(200, { access_token: "token", instance_url: "https://example.my.salesforce.com" });

// The client caches its sign-in per module, so each test loads a fresh copy.
async function load() {
  vi.resetModules();
  return import("../src/salesforce");
}

describe("salesforceConfig", () => {
  it("needs all three values and drops a trailing slash", async () => {
    const { salesforceConfig } = await load();
    expect(salesforceConfig({ clientId: "id", loginUrl: "https://x.my.salesforce.com" })).toBeUndefined();
    expect(salesforceConfig({ ...config, clientSecret: "  " })).toBeUndefined();
    expect(salesforceConfig({ ...config, loginUrl: "https://example.my.salesforce.com//" })).toEqual(config);
  });
});

describe("createLead", () => {
  let fetchMock: ReturnType<typeof vi.fn>;
  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("signs in, creates the Lead, and asks Salesforce to assign it", async () => {
    const { createLead } = await load();
    fetchMock.mockResolvedValueOnce(token()).mockResolvedValueOnce(json(201, { id: "00Q1" }));

    await expect(createLead(config, lead)).resolves.toEqual({ created: true, id: "00Q1" });
    const [url, init] = fetchMock.mock.calls[1] ?? [];
    expect(url).toBe("https://example.my.salesforce.com/services/data/v62.0/sobjects/Lead");
    expect(init.headers).toMatchObject({ Authorization: "Bearer token", "Sforce-Auto-Assign": "TRUE" });
  });

  it("treats a repeated reference as already saved", async () => {
    const { createLead } = await load();
    fetchMock.mockResolvedValueOnce(token()).mockResolvedValueOnce(
      json(400, [
        {
          errorCode: "DUPLICATE_VALUE",
          message: "duplicate value found: Demo_Reference__c duplicates value on record with id: 00Q9",
        },
      ])
    );

    await expect(createLead(config, lead)).resolves.toEqual({ created: false, id: "00Q9" });
  });

  it("signs in again once when the token has expired", async () => {
    const { createLead } = await load();
    fetchMock
      .mockResolvedValueOnce(token())
      .mockResolvedValueOnce(new Response(null, { status: 401 }))
      .mockResolvedValueOnce(token())
      .mockResolvedValueOnce(json(201, { id: "00Q2" }));

    await expect(createLead(config, lead)).resolves.toEqual({ created: true, id: "00Q2" });
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  it("throws a SalesforceError with Salesforce's message", async () => {
    const { createLead, SalesforceError } = await load();
    fetchMock
      .mockResolvedValueOnce(token())
      .mockResolvedValueOnce(json(400, [{ errorCode: "REQUIRED_FIELD_MISSING", message: "Required fields are missing" }]));

    const error = await createLead(config, lead).catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(SalesforceError);
    expect(error).toMatchObject({ code: "REQUIRED_FIELD_MISSING", status: 400 });
  });

  it("reports a failed sign-in", async () => {
    const { createLead } = await load();
    fetchMock.mockResolvedValueOnce(json(400, { error: "invalid_client", error_description: "invalid client credentials" }));

    await expect(createLead(config, lead)).rejects.toThrow(/sign-in failed: invalid client credentials/);
  });
});

describe("leadUrl", () => {
  it("links to the Lead in Lightning", async () => {
    const { leadUrl } = await load();
    expect(leadUrl(config, "00Q1")).toBe("https://example.my.salesforce.com/lightning/r/Lead/00Q1/view");
  });
});
