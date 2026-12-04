import { readdir } from "node:fs/promises";
import path from "node:path";

export async function checkRetiredWorkspaces(repoRoot: string): Promise<boolean> {
  let passed = true;
  for (const [parent, name] of [["apps", "nextjs"], ["packages", "shared"]] as const) {
    if ((await readdir(path.join(repoRoot, parent))).includes(name)) {
      console.error(`Retired workspace path: ${parent}/${name}`);
      passed = false;
    }
  }
  return passed;
}
