import dotenv from "dotenv";
dotenv.config();
import path from "path";
import { fileURLToPath } from "url";
import { QdrantVectorStore } from "@langchain/qdrant";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { readRepoFiles } from "./readfiles.service.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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

    const embeddings = new GoogleGenerativeAIEmbeddings({
      apiKey: process.env.GEMINI_API_KEY,
      modelName: "gemini-embedding-001",
    });
    console.log("CHECK THE URL", process.env.QDRANT_URL);

    await QdrantVectorStore.fromDocuments(chunks, embeddings, {
      url: process.env.QDRANT_URL,
      apiKey: process.env.QDRANT_API_KEY,
      collectionName: folderName, // use folderName so each repo has its own collection
    });

    console.log("Indexing done!");
    return true;
  } catch (error) {
    console.log(error);
    return false;
  }
};
