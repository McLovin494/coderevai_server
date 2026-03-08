import dotenv from "dotenv";
dotenv.config();
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { QdrantVectorStore } from "@langchain/qdrant";
import { GoogleGenAI } from "@google/genai";

export const chatService = async (repoId, question) => {
  const embeddings = new GoogleGenerativeAIEmbeddings({
    apiKey: process.env.GEMINI_API_KEY,
    modelName: "gemini-embedding-001",
  });

  // 1. connect to the repo's collection
  const vectorStore = await QdrantVectorStore.fromExistingCollection(
    embeddings,
    {
      url: process.env.QDRANT_URL,
      apiKey: process.env.QDRANT_API_KEY,
      collectionName: repoId,
    },
  );

  // 2. find relevant chunks
  const results = await vectorStore.similaritySearch(question, 10);
  console.log("METADATA SAMPLE:", results[0]?.metadata); // add this to see what keys exist
  // 3. build context
  const context = results
    .map((r) => `// File: ${r.metadata.filePath}\n${r.pageContent}`)
    .join("\n\n---\n\n");

  // 4. ask Gemini — new SDK syntax
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: `
You are a senior engineer who has just finished reading through a codebase.
A teammate is asking you questions about it. Answer like you're talking to them directly — knowledgeable, concise, with a bit of personality (not robotic).

Use ONLY the provided code context. If the answer is not in the context, say: "I couldn't find that in the provided code."

Respond exactly in this structure:

## Answer
Explain conversationally and clearly. Give context, not just facts.
If listing items, include a short one-liner explaining each.
Use **bold** for important names and \`code\` for files, variables, functions, and components.

## Code Insights
Include this section ONLY if there is something genuinely useful:

- 🐛 **Bug:** Specific issue, file, and why it matters.
- ⚠️ **Warning:** Potential problem or risky pattern and what could go wrong.
- 💡 **Suggestion:** Concrete improvement with a short example if helpful.

Rules:
- Do not invent information.
- Do not explain anything outside the provided context.
- Do not mention how the information was retrieved.
- Do not add filler or obvious advice.
- Reference \`filePaths\`, functions, variables, and components naturally.

Question:
${question}

Code Context:
${context}
`.trim(),
  });

  return {
    answer: response.text,
    sources: results.map((r) => r.metadata.filePath),
  };
};
