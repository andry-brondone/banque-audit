import { useState, useEffect } from "react";
import API from "../services/api";
import type { Stats } from "../types";

export default function Dashboard() {
  const [stats, setStats] = useState<Stats>({
    total_insert: 0,
    total_update: 0,
    total_delete: 0,
  });
  const [loading, setLoading] = useState(true);

  const loadStats = () => {
    API.get("/stats")
      .then((res) => {
        setStats(
          res.data.data ?? {
            total_insert: 0,
            total_update: 0,
            total_delete: 0,
          },
        );
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    loadStats();
    const interval = setInterval(loadStats, 5000);
    return () => clearInterval(interval);
  }, []);

  const cards = [
    {
      label: "Insertions",
      value: stats.total_insert,
      color: "card-insert",
      icon: (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="16" />
          <line x1="8" y1="12" x2="16" y2="12" />
        </svg>
      ),
      description: "Nouveaux retraits enregistres",
    },
    {
      label: "Modifications",
      value: stats.total_update,
      color: "card-update",
      icon: (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
          <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
        </svg>
      ),
      description: "Retraits modifies",
    },
    {
      label: "Suppressions",
      value: stats.total_delete,
      color: "card-delete",
      icon: (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <polyline points="3 6 5 6 21 6" />
          <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
          <path d="M10 11v6M14 11v6" />
          <path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2" />
        </svg>
      ),
      description: "Retraits supprimes",
    },
  ];

  const total = stats.total_insert + stats.total_update + stats.total_delete;
  const isEmpty = !loading && total === 0;

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <div>
          <h1 className="page-title">Tableau de bord</h1>
          <p className="page-subtitle">
            Vue d'ensemble des operations bancaires en temps reel
          </p>
        </div>
        <div className="live-badge">
          <span className="live-dot" />
          Actualisation automatique
        </div>
      </div>

      <div className="stats-grid">
        {cards.map((card) => (
          <div key={card.label} className={`stat-card ${card.color}`}>
            <div className="stat-card-icon">{card.icon}</div>
            <div className="stat-card-body">
              <p className="stat-label">{card.label}</p>
              <p className="stat-value">
                {loading ? (
                  <span className="skeleton-num" />
                ) : (
                  (card.value?.toLocaleString("fr-FR") ?? "0")
                )}
              </p>
              <p className="stat-desc">{card.description}</p>
            </div>
            {!loading && total > 0 && (
              <div className="stat-bar-wrap">
                <div
                  className="stat-bar"
                  style={{
                    width: `${Math.round((card.value / total) * 100)}%`,
                  }}
                />
              </div>
            )}
          </div>
        ))}
      </div>

      {isEmpty && (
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
              <rect x="2" y="3" width="20" height="14" rx="2" />
              <path d="M8 21h8M12 17v4" />
            </svg>
          </div>
          <h3 className="empty-state-title">Aucune activité pour le moment</h3>
          <p className="empty-state-desc">
            Les statistiques s'afficheront ici dès qu'une opération (insertion,
            modification ou suppression) sera effectuée sur un retrait.
          </p>
          <p className="empty-state-hint">
            Commencez par créer des clients et des retraits.
          </p>
        </div>
      )}

      <div className="dashboard-info-row">
        <div className="info-card">
          <h3 className="info-card-title">Fonctionnement</h3>
          <ul className="info-list">
            <li>Chaque operation sur un retrait est tracee automatiquement</li>
            <li>Le solde est recalcule a chaque modification</li>
            <li>L'historique complet est consultable dans l'onglet Audit</li>
            <li>Les statistiques se mettent a jour toutes les 5 secondes</li>
          </ul>
        </div>
        <div className="info-card">
          <h3 className="info-card-title">Formule de solde</h3>
          <div className="formula-block">
            <span className="formula-text">
              Nouveau solde = Ancien solde + Montant ancien - Montant nouveau
            </span>
          </div>
          <p className="info-note">
            La mise a jour du solde est effectuee automatiquement via un trigger
            MySQL a chaque insertion, modification ou suppression d'un retrait.
          </p>
        </div>
      </div>
    </div>
  );
}
