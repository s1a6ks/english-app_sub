export class DbRepository {
  constructor(t, n) {
    this.kind = "cloud";
    this.queue = new Map();
    this.root = t.doc(`data/users/${n}/progress`);
  }
  serial(t, n) {
    const s = (this.queue.get(t) ?? Promise.resolve()).catch(() => {}).then(n);
    this.queue.set(t, s);
    return s;
  }
  async list(t) {
    return (await this.root.collection(t).get()).docs.filter((r) => r.exists).map((r) => r.data());
  }
  save(t, n, r) {
    const s = JSON.parse(JSON.stringify(r));
    return this.serial(`${t}/${n}`, () => this.root.collection(t).doc(n).set(s));
  }
  remove(t, n) {
    return this.serial(`${t}/${n}`, () => this.root.collection(t).doc(n).delete());
  }
  listSessions() {
    return this.list("sessions");
  }
  saveSession(t) {
    return this.save("sessions", t.sessionId, t);
  }
  listWords() {
    return this.list("words");
  }
  saveWord(t) {
    return this.save("words", t.key, t);
  }
  deleteWord(t) {
    return this.remove("words", t);
  }
  listMistakes() {
    return this.list("mistakes");
  }
  saveMistake(t) {
    return this.save("mistakes", t.id, t);
  }
  deleteMistake(t) {
    return this.remove("mistakes", t);
  }
}
