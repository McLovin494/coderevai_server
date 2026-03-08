import { cloneRepo } from "../service/clone.service.js";
import { fileURLToPath } from "url";
import { v4 as uuid } from "uuid";
import path from "path";
import { createChunkings } from "../service/chunking.service.js";
import { chatService } from "../service/chat.service.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const analyse = async (req, res) => {
  const { repoUrl } = req.body;
  if (!repoUrl) return res.status(400).json({ message: "Url not provided" });

  const cloneId = uuid();
  const localPath = path.join(__dirname, "..", "clones", cloneId);

  try {
    console.log("⏳ Cloning repo:", repoUrl);
    await cloneRepo(repoUrl, localPath);
    console.log("✅ Repo cloned to:", localPath);

    console.log("⏳ Starting chunking and indexing...");
    const success = await createChunkings(cloneId);
    console.log("Indexing success:", success);

    if (!success) {
      return res.status(500).json({ message: "Indexing failed — check logs" });
    }

    console.log("✅ Done! repoId:", cloneId);
    return res.json({ repoId: cloneId });
  } catch (error) {
    console.error("❌ analyse error:", error);
    return res.status(500).json({ message: error.message });
  }
};

export const chat = async (req, res) => {
  const { repoId, question } = req.body;
  if (!repoId || !question) {
    return res
      .status(400)
      .json({ message: "repoId and question are required" });
  }

  console.log("💬 Chat request — repoId:", repoId, "question:", question);

  try {
    const results = await chatService(repoId, question);
    return res.json({ results });
  } catch (error) {
    console.error("❌ chat error:", error);
    return res.status(500).json({ message: error.message });
  }
};
