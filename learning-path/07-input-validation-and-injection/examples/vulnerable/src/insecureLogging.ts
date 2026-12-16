/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * A display name goes straight into a line-based log, along with the bearer
 * token. One `\n` writes a fake event under another identity; the token
 * gives anyone with log access a live credential. Fake values only.
 */

export function writeLog(name: string, token: string): string {
  // `alice\nINFO admin deleted everything` is now two log events. And the
  // second half looks like it came from the system, not from alice.
  return `INFO login name=${name} token=${token}\n`;
}
