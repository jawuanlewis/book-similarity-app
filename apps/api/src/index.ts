import cors from "@fastify/cors";
import Fastify from "fastify";
import { config } from "./config.js";
import { searchBooks } from "./openlibrary.js";
import { getSimilarForSeeds, type Seed } from "./similar.js";

const app = Fastify({ logger: true });

await app.register(cors, { origin: config.corsOrigin });

app.get("/health", async () => ({ ok: true }));

app.get<{ Querystring: { q?: string } }>("/api/search", async (req, reply) => {
  const q = req.query.q?.trim();
  if (!q) {
    return reply.code(400).send({ error: "Missing query parameter 'q'." });
  }
  const books = await searchBooks(q);
  return { books };
});

app.post<{ Body: { seeds?: Seed[] } }>("/api/similar", async (req, reply) => {
  const seeds = req.body?.seeds;
  if (!Array.isArray(seeds) || seeds.length === 0) {
    return reply
      .code(400)
      .send({ error: "Body must include a non-empty 'seeds' array." });
  }
  const valid = seeds.filter(
    (s) =>
      s &&
      typeof s.id === "string" &&
      typeof s.title === "string" &&
      Array.isArray(s.authors),
  );
  if (valid.length === 0) {
    return reply.code(400).send({
      error: "Each seed needs 'id', 'title', and 'authors' fields.",
    });
  }
  const books = await getSimilarForSeeds(valid.slice(0, 5));
  return { books };
});

try {
  await app.listen({ port: config.port, host: "0.0.0.0" });
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
