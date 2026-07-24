/**
 * PHP API 수동 업로드
 * node server/cafe24/upload.mjs
 */
import { spawnSync } from "child_process";

spawnSync("node", ["server/cafe24/sync.mjs", "--force"], {
  stdio: "inherit",
  shell: true,
});
