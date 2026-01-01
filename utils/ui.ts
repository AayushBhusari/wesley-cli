export const ui = {
  info: (t: string) => `\x1b[36m${t}\x1b[0m`,
  success: (t: string) => `\x1b[32m${t}\x1b[0m`,
  warn: (t: string) => `\x1b[33m${t}\x1b[0m`,
  error: (t: string) => `\x1b[31m${t}\x1b[0m`,
  muted: (t: string) => `\x1b[90m${t}\x1b[0m`,
  bold: (t: string) => `\x1b[1m${t}\x1b[0m`,
};
