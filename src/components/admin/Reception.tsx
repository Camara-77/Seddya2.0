"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Compteurs } from "./NavAdmin";
import { IcCloche } from "./Icones";

const INTERVALLE = 30_000;

// Petit « ding » discret généré (aucun fichier audio).
function sonner(contexte: AudioContext | null) {
  if (!contexte) return;
  const t = contexte.currentTime;
  for (const [i, freq] of [880, 1320].entries()) {
    const osc = contexte.createOscillator();
    const gain = contexte.createGain();
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, t + i * 0.15);
    gain.gain.exponentialRampToValueAtTime(0.12, t + i * 0.15 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.15 + 0.35);
    osc.connect(gain).connect(contexte.destination);
    osc.start(t + i * 0.15);
    osc.stop(t + i * 0.15 + 0.4);
  }
}

const permission = {
  lire: () => (typeof Notification === "undefined" ? "unsupported" : Notification.permission),
  abonner: (f: () => void) => {
    window.addEventListener("focus", f);
    return () => window.removeEventListener("focus", f);
  },
};

// État partagé : un seul abonnement (ReceptionDirect), plusieurs indicateurs (Reception).
let audio: AudioContext | null = null;
let directActuel = false;
const auditeurs = new Set<() => void>();
const etatDirect = {
  lire: () => directActuel,
  abonner: (f: () => void) => {
    auditeurs.add(f);
    return () => {
      auditeurs.delete(f);
    };
  },
};
function definirDirect(valeur: boolean) {
  if (directActuel === valeur) return;
  directActuel = valeur;
  auditeurs.forEach((f) => f());
}

// Réception en direct, à monter UNE seule fois : Supabase Realtime sur les commandes et messages,
// sinon rafraîchissement toutes les 30 s. À chaque hausse des compteurs : son discret + notification.
export function ReceptionDirect({ compteurs }: { compteurs: Compteurs }) {
  const router = useRouter();
  const precedents = useRef(compteurs);
  const direct = useSyncExternalStore(etatDirect.abonner, etatDirect.lire, () => false);

  // Le navigateur n'autorise le son qu'après un geste de l'utilisateur.
  useEffect(() => {
    const debloquer = () => {
      audio ??= new AudioContext();
      void audio.resume();
    };
    window.addEventListener("pointerdown", debloquer, { once: true });
    window.addEventListener("keydown", debloquer, { once: true });
    return () => {
      window.removeEventListener("pointerdown", debloquer);
      window.removeEventListener("keydown", debloquer);
    };
  }, []);

  // Détecte les nouveautés quand le serveur renvoie des compteurs plus élevés.
  useEffect(() => {
    const avant = precedents.current;
    precedents.current = compteurs;
    const nouvellesCommandes = compteurs.commandes - avant.commandes;
    const nouveauxMessages = compteurs.messages - avant.messages;
    if (nouvellesCommandes <= 0 && nouveauxMessages <= 0) return;
    sonner(audio);
    if (typeof Notification !== "undefined" && Notification.permission === "granted" && document.visibilityState !== "visible") {
      const corps =
        nouvellesCommandes > 0
          ? `${nouvellesCommandes} nouvelle${nouvellesCommandes > 1 ? "s" : ""} commande${nouvellesCommandes > 1 ? "s" : ""}`
          : `${nouveauxMessages} nouveau${nouveauxMessages > 1 ? "x" : ""} message${nouveauxMessages > 1 ? "s" : ""}`;
      new Notification("Seddya", { body: corps, tag: "seddya-reception" });
    }
  }, [compteurs]);

  // Abonnement Realtime (nom de canal unique à chaque montage) ; repli sur un rafraîchissement périodique.
  useEffect(() => {
    let client: ReturnType<typeof createClient> | null = null;
    try {
      client = createClient();
    } catch {
      client = null;
    }
    if (!client) return;
    const canal = client
      .channel(`reception-admin-${crypto.randomUUID()}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "orders" }, () => router.refresh())
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "support_messages" }, () => router.refresh())
      .subscribe((etat) => definirDirect(etat === "SUBSCRIBED"));
    return () => {
      definirDirect(false);
      void client.removeChannel(canal);
    };
  }, [router]);

  useEffect(() => {
    if (direct) return;
    const minuterie = window.setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, INTERVALLE);
    return () => window.clearInterval(minuterie);
  }, [direct, router]);

  return null;
}

// Indicateur d'état (ou bouton pour activer les alertes) ; peut apparaître à plusieurs endroits.
export function Reception() {
  const direct = useSyncExternalStore(etatDirect.abonner, etatDirect.lire, () => false);
  const etatPermission = useSyncExternalStore(permission.abonner, permission.lire, () => "unsupported");
  const [, forcer] = useState(0);

  if (etatPermission !== "default") {
    return (
      <p className="flex items-center gap-2 text-xs text-encre-douce" role="status">
        <span aria-hidden="true" className={`size-2 rounded-full ${direct ? "bg-vert" : "bg-gris"}`} />
        {direct ? "Réception en direct" : "Mise à jour toutes les 30 s"}
      </p>
    );
  }
  return (
    <button
      type="button"
      onClick={async () => {
        audio ??= new AudioContext();
        await Notification.requestPermission();
        forcer((n) => n + 1);
      }}
      className="flex items-center gap-2 rounded-full border border-bordure bg-surface px-3 text-sm font-medium"
    >
      <IcCloche className="size-4" />
      Activer les alertes
    </button>
  );
}
