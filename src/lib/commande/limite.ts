// Limite de fréquence par adresse IP, en mémoire (complément de la limite faite dans la base).
// Sur un hébergement serverless, chaque instance a sa propre mémoire : c'est une protection de premier niveau.
const FENETRE_MS = 10 * 60 * 1000;
const MAX_PAR_FENETRE = 5;
const tentatives = new Map<string, number[]>();

export function autoriser(cle: string, maintenant = Date.now(), max = MAX_PAR_FENETRE): boolean {
  const recentes = (tentatives.get(cle) ?? []).filter((t) => maintenant - t < FENETRE_MS);
  if (recentes.length >= max) {
    tentatives.set(cle, recentes);
    return false;
  }
  recentes.push(maintenant);
  tentatives.set(cle, recentes);
  if (tentatives.size > 5000) {
    for (const [k, v] of tentatives) if (v.every((t) => maintenant - t >= FENETRE_MS)) tentatives.delete(k);
  }
  return true;
}
