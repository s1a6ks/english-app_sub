import { useCapability } from "@/shared/platform/claude";
import { DbRepository } from "@/shared/data/DbRepository";
import { LocalRepository } from "@/shared/data/LocalRepository";

export async function createRepository() {
  const [e, t] = await Promise.all([useCapability("db"), useCapability("user")]);
  if (e && t)
    try {
      const n = await t.id();
      if (n) return new DbRepository(e, n);
    } catch {}
  return new LocalRepository();
}
