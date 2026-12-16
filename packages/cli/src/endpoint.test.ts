import assert from "node:assert/strict";
import { test } from "node:test";
import { EndpointError, trustedEndpoint } from "./endpoint.js";

const ALLOWED: [string, string][] = [
  ["https://mcp.tronrental.com/mcp", "https://mcp.tronrental.com/mcp"],
  ["https://api.tronrental.com/v1", "https://api.tronrental.com/v1"],
  ["https://mcp-staging.tronrental.com/mcp", "https://mcp-staging.tronrental.com/mcp"],
  ["https://tronrental.com/api/v1", "https://tronrental.com/api/v1"],
  ["HTTPS://API.TronRental.COM/v1", "https://api.tronrental.com/v1"],
  ["http://127.0.0.1:8001/api/v1", "http://127.0.0.1:8001/api/v1"],
  ["http://localhost:3000/mcp", "http://localhost:3000/mcp"],
  ["http://[::1]:8001/mcp", "http://[::1]:8001/mcp"],
  // The parser reads a backslash as a slash: the host is api.tronrental.com, and the request goes where the check looked.
  ["https://api.tronrental.com\\@evil.example/v1", "https://api.tronrental.com/@evil.example/v1"],
];

const REFUSED = [
  "https://evil.example/mcp",
  "http://mcp.tronrental.com/mcp", // ours, but the key would cross the network in the clear
  "https://tronrental.com@evil.example/v1", // the host is evil.example
  "https://user:secret@api.tronrental.com/v1", // userinfo in an address of ours
  "https://user@api.tronrental.com/v1",
  "https://:secret@api.tronrental.com/v1",
  "https://tronrental.com.evil.example/v1",
  "https://evil-tronrental.com/v1",
  "https://eviltronrental.com/v1",
  "https://tronrental.com./v1", // a trailing dot: not on the list, refused rather than reasoned about
  "http://localhost.evil.example/mcp",
  "http://127.0.0.1.nip.io/mcp",
  "ftp://127.0.0.1/mcp",
  "mcp.tronrental.com/mcp",
  "",
];

test("ours over https and this machine are accepted, and requests use the parsed URL", () => {
  for (const [raw, href] of ALLOWED) assert.equal(trustedEndpoint("TRONRENTAL_MCP_URL", raw).href, href, raw);
});

test("anything else is refused, naming the variable and the host but never the raw value", () => {
  for (const raw of REFUSED) {
    assert.throws(() => trustedEndpoint("TRONRENTAL_API_URL", raw), (e: unknown) => {
      assert.ok(e instanceof EndpointError, raw);
      assert.match(e.message, /^TRONRENTAL_API_URL /, raw);
      assert.doesNotMatch(e.message, /secret/, raw);
      return true;
    });
  }
});
