import { Document } from "@langchain/core/documents";
import { glob } from "glob";
import fs from "fs";
const INCLUDE = [
  "**/*.js",
  "**/*.ts",
  "**/*.jsx",
  "**/*.tsx",
  "**/*.py",
  "**/*.go",
  "**/*.java",
  "**/*.md",
  "**/*.env.example",
];

// Files to always skip
const IGNORE = [
  "**/node_modules/**",
  "**/.git/**",
  "**/dist/**",
  "**/build/**",
  "**/.next/**",
  "**/*.min.js",
  "**/*.lock", // package-lock.json, yarn.lock
  "**/*.log",
  "**/__pycache__/**",
];
export async function readRepoFiles(repoDir) {
  const docs = [];

  for (const pattern of INCLUDE) {
    const files = await glob(pattern, {
      cwd: repoDir,
      ignore: IGNORE,
      absolute: true,
    });

    for (const file of files) {
      const content = fs.readFileSync(file, "utf-8");

      // Skip empty files
      if (content.trim().length === 0) continue;

      // Skip huge files (generated, minified, etc.)
      if (content.length > 100_000) continue;

      docs.push(
        new Document({
          pageContent: content,
          metadata: {
            filePath: file.replace(repoDir + "/", ""),
            fileType: file.split(".").pop(),
          },
        }),
      );
    }
  }

  console.log(`Read ${docs.length} files`);
  return docs;
}
