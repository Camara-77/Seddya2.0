export function BasePasPrete() {
  return (
    <main className="mx-auto w-full max-w-md flex-1 px-4 py-16">
      <h1 className="text-xl font-semibold">Base pas encore prête</h1>
      <p className="mt-3 text-encre-douce">Supabase est relié, mais les tables de la boutique n’existent pas encore.</p>
      <ol className="mt-4 flex list-decimal flex-col gap-2 pl-5">
        <li>Ouvrez le fichier <code>supabase/setup.sql</code> du projet et copiez tout son contenu.</li>
        <li>Dans Supabase, allez dans SQL Editor, puis « New query ».</li>
        <li>Collez, puis cliquez sur « Run » (une seule fois).</li>
        <li>Rechargez cette page.</li>
      </ol>
    </main>
  );
}
