export function uuidv4() {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function isoNow(offsetMs = 0) {
  return new Date(Date.now() + offsetMs).toISOString().replace("Z", "");
}

export function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function randomLetters(length = 6) {
  const chars = "abcdefghijklmnopqrstuvwxyz";
  let out = "";
  for (let i = 0; i < length; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export function maskUsername(username) {
  if (!username || username.indexOf("@") === -1) return "<invalid>";
  const [local, domain] = username.split("@");
  if (local.length <= 2) return `**@${domain}`;
  return `${local.slice(0, 2)}***@${domain}`;
}

export function isHttpSuccess(res) {
  return res.status === 200 || res.status === 201;
}
