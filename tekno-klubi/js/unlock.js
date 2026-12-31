export async function unlock(password, vault) {
  const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const api = crypto.subtle;
  const source = await api.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  const key = await api.deriveKey(
    {
      name: "PBKDF2",
      salt: bytes(vault.salt),
      iterations: 600000,
      hash: "SHA-256",
    },
    source,
    { name: "AES-GCM", length: 256 },
    false,
    ["decrypt"],
  );
  const result = await api.decrypt(
    { name: "AES-GCM", iv: bytes(vault.iv) },
    key,
    bytes(vault.data),
  );
  return new TextDecoder().decode(result).trim().split("\n");
}
