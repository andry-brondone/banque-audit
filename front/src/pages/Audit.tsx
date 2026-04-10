import { useEffect, useMemo, useState } from "react";
import API from "../services/api";
import type { AuditEntry, Stats } from "../types";

type ActionFilter = "ALL" | "INSERT" | "UPDATE" | "DELETE";
const PAGE_SIZE_OPTIONS = [10, 25, 50] as const;
type PageSize = (typeof PAGE_SIZE_OPTIONS)[number];

export default function Audit() {
  const [audit, setAudit] = useState<AuditEntry[]>([]);
  const [stats, setStats] = useState<Stats>({
    total_insert: 0,
    total_update: 0,
    total_delete: 0,
  });
  const [filter, setFilter] = useState<ActionFilter>("ALL");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSize>(10);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [a, s] = await Promise.all([API.get("/audit"), API.get("/stats")]);
      setAudit(a.data.data ?? []);
      setStats(
        s.data.data ?? { total_insert: 0, total_update: 0, total_delete: 0 },
      );
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const afterFilter = useMemo(() => {
    const term = search.trim().toLowerCase();
    return audit.filter((a) => {
      if (filter !== "ALL" && a.typeAction !== filter) return false;
      if (!term) return true;
      const nom = String(a.nomclient ?? "").toLowerCase();
      const compte = String(a.numCompte ?? "").toLowerCase();
      const user = String(
        a.utilisateur?.nomComplet ?? a.utilisateur?.username ?? "",
      ).toLowerCase();
      return nom.includes(term) || compte.includes(term) || user.includes(term);
    });
  }, [audit, filter, search]);

  const totalPages = Math.max(1, Math.ceil(afterFilter.length / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const paginated = useMemo(
    () => afterFilter.slice((safePage - 1) * pageSize, safePage * pageSize),
    [afterFilter, safePage, pageSize],
  );

  const actionClass: Record<string, string> = {
    INSERT: "badge-insert",
    UPDATE: "badge-update",
    DELETE: "badge-delete",
  };
  const actionLabel: Record<string, string> = {
    INSERT: "Ajout",
    UPDATE: "Modification",
    DELETE: "Suppression",
  };

  const pageNumbers = (): (number | "...")[] => {
    if (totalPages <= 7)
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    const pages: (number | "...")[] = [1];
    if (safePage > 3) pages.push("...");
    for (
      let i = Math.max(2, safePage - 1);
      i <= Math.min(totalPages - 1, safePage + 1);
      i++
    )
      pages.push(i);
    if (safePage < totalPages - 2) pages.push("...");
    pages.push(totalPages);
    return pages;
  };

  const isDataEmpty = !loading && audit.length === 0;
  const isFilterEmpty =
    !loading && audit.length > 0 && afterFilter.length === 0;

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <div>
          <h1 className="page-title">Historique d'audit</h1>
          <p className="page-subtitle">
            Trace complète de toutes les opérations sur les retraits
          </p>
        </div>
        <button className="btn-outline-sm" onClick={loadData}>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <polyline points="23 4 23 10 17 10" />
            <path d="M20.49 15a9 9 0 11-2.12-9.36L23 10" />
          </svg>
          Actualiser
        </button>
      </div>

      {/* Stats bar */}
      <div className="audit-stats-row">
        {(["ALL", "INSERT", "UPDATE", "DELETE"] as ActionFilter[]).map((f) => {
          const label = {
            ALL: "Total",
            INSERT: "Insertions",
            UPDATE: "Modifications",
            DELETE: "Suppressions",
          }[f];
          const count =
            f === "ALL"
              ? audit.length
              : stats[`total_${f.toLowerCase()}` as keyof Stats];
          return (
            <button
              key={f}
              className={`audit-stat-btn ${f === "ALL" ? "" : f.toLowerCase()} ${filter === f ? "active" : ""}`}
              onClick={() => {
                setFilter(f);
                setPage(1);
              }}
            >
              <span className="audit-stat-num">{count}</span>
              <span className="audit-stat-label">{label}</span>
            </button>
          );
        })}
      </div>

      {/* Empty state — base de données vide */}
      {isDataEmpty ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <svg
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" />
              <rect x="9" y="3" width="6" height="4" rx="1" />
              <line x1="9" y1="12" x2="15" y2="12" />
              <line x1="9" y1="16" x2="13" y2="16" />
            </svg>
          </div>
          <h3 className="empty-state-title">Aucune opération enregistrée</h3>
          <p className="empty-state-desc">
            L'historique d'audit apparaîtra ici dès qu'une opération sera
            effectuée sur un retrait (ajout, modification ou suppression).
          </p>
          <p className="empty-state-hint">
            Les triggers MySQL alimentent cet historique automatiquement.
          </p>
        </div>
      ) : (
        <>
          {/* Toolbar */}
          <div className="audit-toolbar">
            <div className="search-bar">
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="text"
                placeholder="Rechercher par client, compte ou utilisateur..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="search-input"
              />
              {search && (
                <button
                  className="search-clear"
                  onClick={() => {
                    setSearch("");
                    setPage(1);
                  }}
                >
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              )}
            </div>
            <div className="audit-toolbar-right">
              {(search || filter !== "ALL") && (
                <span className="search-results-count">
                  {afterFilter.length} résultat
                  {afterFilter.length !== 1 ? "s" : ""}
                </span>
              )}
              <div className="page-size-select">
                <span className="page-size-label">Lignes</span>
                <select
                  className="form-select page-size-control"
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value) as PageSize);
                    setPage(1);
                  }}
                >
                  {PAGE_SIZE_OPTIONS.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="table-card">
            <div className="table-scroll">
              {loading ? (
                <div className="table-loading">
                  Chargement de l'historique...
                </div>
              ) : isFilterEmpty ? (
                <div className="empty-state empty-state--inline">
                  <div className="empty-state-icon">
                    <svg
                      width="36"
                      height="36"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    >
                      <circle cx="11" cy="11" r="8" />
                      <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                  </div>
                  <h3 className="empty-state-title">Aucun résultat</h3>
                  <p className="empty-state-desc">
                    Aucune entrée ne correspond à ce filtre ou à cette
                    recherche.
                  </p>
                  <button
                    className="btn-outline-sm"
                    onClick={() => {
                      setSearch("");
                      setFilter("ALL");
                      setPage(1);
                    }}
                  >
                    Réinitialiser les filtres
                  </button>
                </div>
              ) : (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Action</th>
                      <th>Date et heure</th>
                      <th>N. Retrait</th>
                      <th>Compte</th>
                      <th>Client</th>
                      <th>Utilisateur</th>
                      <th>Ancien montant</th>
                      <th>Nouveau montant</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginated.map((a) => (
                      <tr key={a.id}>
                        <td>
                          <span className="badge-id">#{a.id}</span>
                        </td>
                        <td>
                          <span
                            className={`action-badge ${actionClass[a.typeAction] ?? ""}`}
                          >
                            {actionLabel[a.typeAction] ?? a.typeAction}
                          </span>
                        </td>
                        <td className="date-cell">
                          {new Date(a.dateAction).toLocaleDateString("fr-FR")}{" "}
                          <span className="time-part">
                            {new Date(a.dateAction).toLocaleTimeString("fr-FR")}
                          </span>
                        </td>
                        <td>
                          <code className="code-cell">{a.numRetrait}</code>
                        </td>
                        <td>
                          <code className="code-cell">
                            {String(a.numCompte ?? "—")}
                          </code>
                        </td>
                        <td>{String(a.nomclient ?? "—")}</td>
                        <td>
                          {a.utilisateur ? (
                            <div className="audit-user-cell">
                              <span className="audit-user-avatar">
                                {(a.utilisateur.nomComplet ?? "")
                                  .split(" ")
                                  .map((w: string) => w[0])
                                  .slice(0, 2)
                                  .join("")
                                  .toUpperCase()}
                              </span>
                              <div>
                                <div className="audit-user-name">
                                  {a.utilisateur.nomComplet}
                                </div>
                                <div className="audit-user-login">
                                  {a.utilisateur.username}
                                </div>
                              </div>
                            </div>
                          ) : (
                            <span className="text-dim">—</span>
                          )}
                        </td>
                        <td className="num-cell">
                          {a.montantAncien != null
                            ? `${Number(a.montantAncien).toLocaleString("fr-FR")} Ar`
                            : "—"}
                        </td>
                        <td className="num-cell">
                          {a.montantNouv != null
                            ? `${Number(a.montantNouv).toLocaleString("fr-FR")} Ar`
                            : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {!loading && afterFilter.length > 0 && (
              <div className="pagination-footer">
                <span className="pagination-info">
                  {(safePage - 1) * pageSize + 1}–
                  {Math.min(safePage * pageSize, afterFilter.length)} sur{" "}
                  {afterFilter.length}
                </span>
                <div className="pagination-controls">
                  <button
                    className="page-btn"
                    onClick={() => setPage(1)}
                    disabled={safePage === 1}
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <polyline points="11 17 6 12 11 7" />
                      <polyline points="18 17 13 12 18 7" />
                    </svg>
                  </button>
                  <button
                    className="page-btn"
                    onClick={() => setPage((p) => p - 1)}
                    disabled={safePage === 1}
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <polyline points="15 18 9 12 15 6" />
                    </svg>
                  </button>
                  {pageNumbers().map((p, i) =>
                    p === "..." ? (
                      <span key={`e-${i}`} className="page-ellipsis">
                        …
                      </span>
                    ) : (
                      <button
                        key={p}
                        className={`page-btn ${p === safePage ? "active" : ""}`}
                        onClick={() => setPage(p as number)}
                      >
                        {p}
                      </button>
                    ),
                  )}
                  <button
                    className="page-btn"
                    onClick={() => setPage((p) => p + 1)}
                    disabled={safePage === totalPages}
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </button>
                  <button
                    className="page-btn"
                    onClick={() => setPage(totalPages)}
                    disabled={safePage === totalPages}
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <polyline points="13 17 18 12 13 7" />
                      <polyline points="6 17 11 12 6 7" />
                    </svg>
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
