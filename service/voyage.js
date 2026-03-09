import VoyageAIClient from "voyageai";

const voyage = new VoyageAIClient({ apiKey: process.env.VOYAGE_AI_API_KEY });

class VoyageEmbeddings {
  async embedDocuments(texts) {
    const result = await voyage.embed({ input: texts, model: "voyage-code-2" });
    return result.embeddings;
  }
  async embedQuery(text) {
    const result = await voyage.embed({
      input: [text],
      model: "voyage-code-2",
    });
    return result.embeddings[0];
  }
}

const embeddings = new VoyageEmbeddings();
