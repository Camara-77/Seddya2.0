// Données structurées (schema.org) lisibles par Google et les assistants IA.
// « < » est échappé pour qu'aucun texte saisi ne puisse fermer la balise script.
export function JsonLd({ donnees }: { donnees: Record<string, unknown> | Record<string, unknown>[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(donnees).replace(/</g, "\\u003c") }} />;
}
