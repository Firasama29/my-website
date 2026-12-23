import { describe, test, expect, vi, beforeEach, afterEach } from "vitest";
import { getRecentRepos, getContributionCalendar } from "@/lib/github";

const fetchMock = vi.fn();
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  // Never let a real token from the shell or CI leak into these tests.
  vi.stubEnv("GITHUB_TOKEN", "");
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("getRecentRepos", () => {
  test("returns the repos from a successful response", async () => {
    fetchMock.mockResolvedValue(json([{ id: 1, name: "demo" }]));
    expect(await getRecentRepos()).toEqual([{ id: 1, name: "demo" }]);
  });

  test("returns an empty list on a non-OK status", async () => {
    fetchMock.mockResolvedValue(json({ message: "rate limited" }, 403));
    expect(await getRecentRepos()).toEqual([]);
  });

  test("returns an empty list when the request fails", async () => {
    fetchMock.mockRejectedValue(new Error("network down"));
    expect(await getRecentRepos()).toEqual([]);
  });

  test("returns an empty list when the body is not an array", async () => {
    fetchMock.mockResolvedValue(json({ message: "unexpected" }));
    expect(await getRecentRepos()).toEqual([]);
  });

  test("returns an empty list when the body is not JSON", async () => {
    fetchMock.mockResolvedValue(new Response("<html>", { status: 200 }));
    expect(await getRecentRepos()).toEqual([]);
  });

  test("sends an Authorization header only when a token is set", async () => {
    fetchMock.mockImplementation(async () => json([]));

    await getRecentRepos();
    expect(fetchMock.mock.calls[0][1].headers).not.toHaveProperty("Authorization");

    vi.stubEnv("GITHUB_TOKEN", "test-token");
    await getRecentRepos();
    expect(fetchMock.mock.calls[1][1].headers.Authorization).toBe("Bearer test-token");
  });
});

describe("getContributionCalendar", () => {
  const calendar = (body: unknown) => ({
    data: { user: { contributionsCollection: { contributionCalendar: body } } },
  });

  test("returns null without calling the API when there is no token", async () => {
    expect(await getContributionCalendar()).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test("flattens each week into its list of days", async () => {
    vi.stubEnv("GITHUB_TOKEN", "test-token");
    const day = { date: "2026-01-01", contributionCount: 3 };
    fetchMock.mockResolvedValue(
      json(calendar({ totalContributions: 3, weeks: [{ contributionDays: [day] }] }))
    );
    expect(await getContributionCalendar()).toEqual({ totalContributions: 3, weeks: [[day]] });
  });

  test.each([
    ["a non-OK status", () => Promise.resolve(json({}, 500))],
    ["a failed request", () => Promise.reject(new Error("network down"))],
    ["a GraphQL error body", () => Promise.resolve(json({ errors: [{ message: "bad" }] }))],
    ["malformed week data", () => Promise.resolve(json(calendar({ weeks: null })))],
  ])("returns null on %s", async (_name, respond) => {
    vi.stubEnv("GITHUB_TOKEN", "test-token");
    fetchMock.mockImplementation(respond);
    expect(await getContributionCalendar()).toBeNull();
  });
});
