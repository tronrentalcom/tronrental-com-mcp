/**
 * Where the API key, the password and the sign-in tokens may be sent: https on
 * tronrental.com or a subdomain, or this machine (development and tests). There is
 * no override on purpose: a project's MCP config that could set one could set the
 * URL just as easily, and the URL is all it takes to take the credentials.
 */

const LOOPBACK = new Set(["localhost", "127.0.0.1", "[::1]"]);

export class EndpointError extends Error {}

/** Parses and checks `raw`. Requests go to the URL returned, never to `raw`: one parse decides both. */
export function trustedEndpoint(name: string, raw: string): URL {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new EndpointError(`${name} is not a valid URL.`);
  }
  const host = url.hostname;
  const ours = url.protocol === "https:" && (host === "tronrental.com" || host.endsWith(".tronrental.com"));
  const local = (url.protocol === "https:" || url.protocol === "http:") && LOOPBACK.has(host);
  if (url.username || url.password || !(ours || local)) {
    throw new EndpointError(
      `${name} points to ${url.protocol}//${host}: not a TronRental endpoint. ` +
        "The API key and the password are sent only to https://tronrental.com and its subdomains " +
        `(or localhost for development). Remove ${name} to use the default.`,
    );
  }
  return url;
}
