import dotenv from "dotenv";
dotenv.config();
import path from "path";
import fs from "fs/promises";
import { NomicEmbeddings } from "@langchain/nomic";
import { fileURLToPath } from "url";
import { QdrantVectorStore } from "@langchain/qdrant";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { readRepoFiles } from "./readfiles.service.js";
import { QdrantClient } from "@qdrant/js-client-rest";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const client = new QdrantClient({
  url: process.env.QDRANT_URL,
  apiKey: process.env.QDRANT_API_KEY,
});
export const createChunkings = async (folderName) => {
  const repoPath = path.join(__dirname, "..", "clones", folderName);

  try {
    const docs = await readRepoFiles(repoPath);
    console.log(`Read ${docs.length} files`);

    const textSplitter = new RecursiveCharacterTextSplitter({
      chunkSize: 1000,
      chunkOverlap: 200,
    });
    const chunks = await textSplitter.splitDocuments(docs);
    console.log(`Created ${chunks.length} chunks`);

    const embeddings = new NomicEmbeddings({
      apiKey: process.env.NOMIC,
      modelName: "nomic-embed-text-v1.5",
    });
    console.log("EMBEDDINGS TEST:");
    const test = await embeddings.embedQuery("hello");
    console.log("Vector length:", test.length);
    console.log("CHECK THE URL", process.env.QDRANT_URL);
    // await client.deleteCollection(folderName);
    await QdrantVectorStore.fromDocuments(chunks, embeddings, {
      url: process.env.QDRANT_URL,
      apiKey: process.env.QDRANT_API_KEY,
      collectionName: folderName,
    });
    await fs.rm(repoPath, {
      recursive: true,
      force: true,
    });

    console.log("Indexing done!");
    return true;
  } catch (error) {
    console.log(error);
    return false;
  }
};
