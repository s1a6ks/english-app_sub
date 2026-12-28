export class LocalRepository {
  constructor(t = "strong-english:") {
    this.prefix = t;
    this.kind = "local";
    this.mem = new Map();
  }
  read(t) {
    try {
      const n = localStorage.getItem(this.prefix + t);
      return n ? JSON.parse(n) : {};
    } catch {
      return this.mem.get(t) ?? {};
    }
  }
  write(t, n) {
    this.mem.set(t, n);
    try {
      localStorage.setItem(this.prefix + t, JSON.stringify(n));
    } catch {}
  }
  async put(t, n, r) {
    const s = this.read(t);
    s[n] = r;
    this.write(t, s);
  }
  async del(t, n) {
    const r = this.read(t);
    delete r[n];
    this.write(t, r);
  }
  async listSessions() {
    return Object.values(this.read("sessions"));
  }
  saveSession(t) {
    return this.put("sessions", t.sessionId, t);
  }
  async listWords() {
    return Object.values(this.read("words"));
  }
  saveWord(t) {
    return this.put("words", t.key, t);
  }
  deleteWord(t) {
    return this.del("words", t);
  }
  async listMistakes() {
    return Object.values(this.read("mistakes"));
  }
  saveMistake(t) {
    return this.put("mistakes", t.id, t);
  }
  deleteMistake(t) {
    return this.del("mistakes", t);
  }
}
