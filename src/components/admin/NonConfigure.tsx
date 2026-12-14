export function NonConfigure() {
  return (
    <main className="mx-auto w-full max-w-md flex-1 px-4 py-16">
      <h1 className="text-xl font-semibold">Back-office pas encore relié</h1>
      <p className="mt-3 text-encre-douce">
        Supabase n’est pas configuré. Créez le fichier <code>.env.local</code> avec NEXT_PUBLIC_SUPABASE_URL et
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, appliquez les migrations du dossier <code>supabase/migrations</code>, puis
        redémarrez le site.
      </p>
    </main>
  );
}
