export type Message = {
  role: "system" | "user" | "assistant";
  content: string;
};

export class Memory {
  private messages: Message[] = [];

  constructor(systemPrompt: string) {
    this.messages.push({ role: "system", content: systemPrompt });
  }

  add(role: Message["role"], content: string) {
    this.messages.push({ role, content });
  }

  get() {
    return this.messages;
  }
}
