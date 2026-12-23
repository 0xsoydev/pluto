import { createHash } from "node:crypto";
import { createServer } from "node:http";
import { exportJWK, generateKeyPair, SignJWT, type JWTPayload } from "jose";

const PORT = 3199;
const ISSUER = `http://localhost:${PORT}`;
const CLIENT = { id: "4242", secret: "stand-in-secret" };

const real = await generateKeyPair("RS256");
const forged = await generateKeyPair("RS256");
const kid = crypto.randomUUID();
const jwk = { ...(await exportJWK(real.publicKey)), kid, alg: "RS256", use: "sig" };

type Login = { claims: JWTPayload; attack?: string; nonce: string | null; challenge: string | null; redirect: string };
const codes = new Map<string, Login>();

createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", ISSUER);
  const json = (body: unknown) => res.setHeader("content-type", "application/json").end(JSON.stringify(body));

  if (url.pathname === "/.well-known/openid-configuration")
    return json({
      issuer: ISSUER,
      authorization_endpoint: `${ISSUER}/auth`,
      token_endpoint: `${ISSUER}/token`,
      jwks_uri: `${ISSUER}/jwks`,
      id_token_signing_alg_values_supported: ["RS256", "ES256", "EdDSA", "ES256K"],
    });
  if (url.pathname === "/jwks") return json({ keys: [jwk] });

  if (url.pathname === "/auth") {
    const hidden = ["state", "nonce", "code_challenge", "redirect_uri"].map((k) => `<input type="hidden" name="${k}" value="${url.searchParams.get(k) ?? ""}">`).join("");
    return res
      .setHeader("content-type", "text/html")
      .end(`<form action="/approve">${hidden}<label>Person <input name="person"></label><label>Attack <input name="attack"></label><button name="ok" value="1">Allow</button><button name="ok" value="0">Cancel</button></form>`);
  }

  if (url.pathname === "/approve") {
    const q = url.searchParams;
    const back = new URL(q.get("redirect_uri")!);
    back.searchParams.set("state", q.get("state")!);
    if (q.get("ok") === "0") back.searchParams.set("error", "access_denied");
    else {
      const code = crypto.randomUUID();
      codes.set(code, { claims: JSON.parse(q.get("person")!), attack: q.get("attack") || undefined, nonce: q.get("nonce"), challenge: q.get("code_challenge"), redirect: q.get("redirect_uri")! });
      back.searchParams.set("code", code);
    }
    return res.writeHead(302, { location: back.href }).end();
  }

  if (url.pathname === "/token") {
    let raw = "";
    for await (const chunk of req) raw += chunk;
    const body = new URLSearchParams(raw);
    const login = codes.get(body.get("code") ?? "");
    codes.delete(body.get("code") ?? "");
    if (!login || login.redirect !== body.get("redirect_uri")) return json({ error: "invalid_grant" });
    if (req.headers.authorization !== `Basic ${Buffer.from(`${CLIENT.id}:${CLIENT.secret}`).toString("base64")}`) return json({ error: "invalid_client" });
    if (createHash("sha256").update(body.get("code_verifier") ?? "").digest("base64url") !== login.challenge) return json({ error: "invalid_grant" });
    const { attack } = login;
    if (attack === "no-token") return json({ access_token: "a", token_type: "Bearer", expires_in: 30 });
    const now = Math.floor(Date.now() / 1000);
    const token = await new SignJWT({ ...login.claims, nonce: attack === "nonce" ? "someone-elses" : (login.nonce ?? undefined) })
      .setProtectedHeader({ alg: "RS256", kid })
      .setIssuer(attack === "issuer" ? "https://evil.test" : ISSUER)
      .setAudience(attack === "audience" ? "9999" : CLIENT.id)
      .setIssuedAt(attack === "expired" ? now - 600 : now)
      .setExpirationTime(attack === "expired" ? now - 300 : now + 30)
      .sign((attack === "forged" ? forged : real).privateKey);
    return json({ access_token: "a", token_type: "Bearer", expires_in: 30, id_token: token });
  }
  res.writeHead(404).end();
}).listen(PORT);
