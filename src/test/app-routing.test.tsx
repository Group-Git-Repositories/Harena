import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";
import { Route as AuthRoute } from "@/routes/auth";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).toBe("/");
  });

  it("matches the private workspace at a named path instead of /", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes("/admin").at(-1)?.routeId).toBe("/_authenticated/admin");
    expect(router.matchRoutes("/auth").at(-1)?.routeId).toBe("/auth");
  });

  it("preserves a local sign-in return path", () => {
    const validate = AuthRoute.options.validateSearch;
    expect(typeof validate === "function" && validate({ redirect: "/admin" })).toEqual({ redirect: "/admin" });
  });

  it("does not accept an external sign-in return path", () => {
    const validate = AuthRoute.options.validateSearch;
    expect(typeof validate === "function" && validate({ redirect: "//example.com" })).toEqual({});
    expect(typeof validate === "function" && validate({ redirect: "https://example.com" })).toEqual({});
  });
});
