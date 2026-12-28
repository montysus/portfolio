// Refresca la copia de los repositorios elegidos (content/github.json). Solo lee repositorios ya públicos.
// Si GitHub falla, se deja la copia que había: la web nunca depende de él.
import fs from "node:fs";

const file = new URL("../content/github.json", import.meta.url);
const list = JSON.parse(fs.readFileSync(file, "utf8"));

const fresh = await Promise.all(
  list.map(async (repo) => {
    try {
      const res = await fetch(`https://api.github.com/repos/${repo.name}`, {
        headers: { "User-Agent": "site-build" },
        signal: AbortSignal.timeout(6000),
      });
      if (!res.ok) return repo;
      const data = await res.json();
      if (data.private) return repo;
      return {
        ...repo,
        language: data.language ?? repo.language,
        updated: data.pushed_at.slice(0, 10),
      };
    } catch {
      return repo;
    }
  }),
);

fs.writeFileSync(file, JSON.stringify(fresh, null, 2) + "\n");
