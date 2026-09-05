export default function AdminTabs({
  active,
  ordersPending = 0,
  reportsNew = 0,
  trialsPending = 0,
}: {
  active: "dashboard" | "commandes" | "signalements" | "temoignages" | "essais";
  ordersPending?: number;
  reportsNew?: number;
  trialsPending?: number;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <a
        href="/admin"
        className={`rounded-full px-3 py-1 transition-colors ${
          active === "dashboard"
            ? "bg-panelLight text-paper"
            : "text-muted hover:text-paper"
        }`}
      >
        Vue d'ensemble
      </a>
      <a
        href="/admin/commandes"
        className={`flex items-center gap-2 rounded-full px-3 py-1 transition-colors ${
          active === "commandes"
            ? "bg-panelLight text-paper"
            : "text-muted hover:text-paper"
        }`}
      >
        Commandes
        {ordersPending > 0 && (
          <span className="rounded-full bg-amber px-2 py-0.5 text-xs font-medium text-ink">
            {ordersPending}
          </span>
        )}
      </a>
      <a
        href="/admin/essais"
        className={`flex items-center gap-2 rounded-full px-3 py-1 transition-colors ${
          active === "essais"
            ? "bg-panelLight text-paper"
            : "text-muted hover:text-paper"
        }`}
      >
        Essais
        {trialsPending > 0 && (
          <span className="rounded-full bg-amber px-2 py-0.5 text-xs font-medium text-ink">
            {trialsPending}
          </span>
        )}
      </a>
      <a
        href="/admin/signalements"
        className={`flex items-center gap-2 rounded-full px-3 py-1 transition-colors ${
          active === "signalements"
            ? "bg-panelLight text-paper"
            : "text-muted hover:text-paper"
        }`}
      >
        Signalements
        {reportsNew > 0 && (
          <span className="rounded-full bg-amber px-2 py-0.5 text-xs font-medium text-ink">
            {reportsNew}
          </span>
        )}
      </a>
      <a
        href="/admin/temoignages"
        className={`rounded-full px-3 py-1 transition-colors ${
          active === "temoignages"
            ? "bg-panelLight text-paper"
            : "text-muted hover:text-paper"
        }`}
      >
        Temoignages
      </a>
    </div>
  );
}
