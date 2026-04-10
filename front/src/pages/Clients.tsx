import { useCallback, useEffect, useState } from "react";
import ConfirmModal from "../components/ConfirmModal";
import SuccessModal from "../components/SuccessModal";
import API from "../services/api";
import type { ApiResponse, Client, ClientForm } from "../types";

export default function Clients() {
  const [clients, setClients] = useState<Client[]>([]);
  const [form, setForm] = useState<ClientForm>({
    numCompte: "",
    nomclient: "",
    solde: "",
  });
  const [editCompte, setEditCompte] = useState<string | null>(null);
  const [deleteCompte, setDeleteCompte] = useState<string | null>(null);
  const [deleteClientName, setDeleteClientName] = useState<string>("");
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState("");

  const loadClients = useCallback(() => {
    API.get<ApiResponse<Client[]>>("/clients")
      .then((res) => {
        setClients(res.data.data ?? []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadClients();
  }, [loadClients]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError(null);
  };

  const resetForm = () => {
    setForm({ numCompte: "", nomclient: "", solde: "" });
    setEditCompte(null);
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const request = editCompte
      ? API.put(`/clients/${editCompte}`, {
          nomclient: form.nomclient,
          solde: form.solde,
        })
      : API.post("/clients", form);

    request
      .then(() => {
        setSuccessMsg(
          editCompte
            ? "Client modifié avec succès."
            : "Client créé avec succès.",
        );
        resetForm();
        loadClients();
      })
      .catch((err) =>
        setError(err.response?.data?.message ?? "Une erreur est survenue."),
      )
      .finally(() => setSubmitting(false));
  };

  const handleEdit = (c: Client) => {
    setEditCompte(c.numCompte);
    setForm({
      numCompte: c.numCompte,
      nomclient: c.nomclient,
      solde: String(c.solde),
    });
    setError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const confirmDelete = (c: Client) => {
    setDeleteCompte(c.numCompte);
    setDeleteClientName(c.nomclient);
  };

  const handleDelete = () => {
    if (!deleteCompte) return;
    API.delete(`/clients/${deleteCompte}`)
      .then(() => {
        setSuccessMsg("Client supprimé avec succès.");
        setDeleteCompte(null);
        loadClients();
      })
      .catch((err) => {
        setError(
          err.response?.data?.message ?? "Erreur lors de la suppression.",
        );
        setDeleteCompte(null);
      });
  };

  const filtered = clients.filter(
    (c) =>
      c.nomclient.toLowerCase().includes(search.toLowerCase()) ||
      c.numCompte.toLowerCase().includes(search.toLowerCase()),
  );

  const totalSolde = clients.reduce((acc, c) => acc + Number(c.solde), 0);
  const isDataEmpty = !loading && clients.length === 0;
  const isFilterEmpty = !loading && clients.length > 0 && filtered.length === 0;

  return (
    <div className="page-wrapper">
      {deleteCompte && (
        <ConfirmModal
          message={`Supprimer le client "${deleteClientName}" ? Cette action est irréversible. Le client ne doit avoir aucun retrait associé.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteCompte(null)}
        />
      )}
      {successMsg && (
        <SuccessModal
          message={successMsg}
          onClose={() => setSuccessMsg(null)}
        />
      )}

      <div className="page-header">
        <div>
          <h1 className="page-title">Gestion des clients</h1>
          <p className="page-subtitle">
            Créer, modifier ou supprimer des comptes clients
          </p>
        </div>
        <div className="clients-summary">
          <span className="summary-item">
            <span className="summary-num">{clients.length}</span>
            <span className="summary-label">clients</span>
          </span>
          <span className="summary-sep" />
          <span className="summary-item">
            <span className="summary-num">
              {totalSolde.toLocaleString("fr-FR")}
            </span>
            <span className="summary-label">Ar total</span>
          </span>
        </div>
      </div>

      {/* Formulaire */}
      <div className="form-card">
        <h2 className="form-card-title">
          {editCompte ? `Modifier — ${editCompte}` : "Nouveau client"}
        </h2>
        {error && (
          <div className="alert-error" style={{ marginBottom: "1rem" }}>
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="client-form">
          <div className="form-group">
            <label className="form-label">Numéro de compte</label>
            <input
              name="numCompte"
              value={form.numCompte}
              onChange={handleChange}
              placeholder="ex: CPT-001"
              required
              disabled={!!editCompte}
              className="form-input"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Nom du client</label>
            <input
              name="nomclient"
              value={form.nomclient}
              onChange={handleChange}
              placeholder="Nom complet"
              required
              className="form-input"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Solde initial (Ar)</label>
            <input
              name="solde"
              type="number"
              min="0"
              step="0.01"
              value={form.solde}
              onChange={handleChange}
              placeholder="0.00"
              required
              className="form-input"
            />
          </div>
          <div className="form-actions">
            {editCompte && (
              <button type="button" className="btn-ghost" onClick={resetForm}>
                Annuler
              </button>
            )}
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting
                ? "Traitement..."
                : editCompte
                  ? "Enregistrer"
                  : "Créer le client"}
            </button>
          </div>
        </form>
      </div>

      {/* Empty state — aucun client */}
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
              <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 00-3-3.87" />
              <path d="M16 3.13a4 4 0 010 7.75" />
            </svg>
          </div>
          <h3 className="empty-state-title">Aucun client enregistré</h3>
          <p className="empty-state-desc">
            Commencez par créer votre premier client en remplissant le
            formulaire ci-dessus.
          </p>
          <p className="empty-state-hint">
            Renseignez le numéro de compte, le nom et le solde initial.
          </p>
        </div>
      ) : (
        <>
          {/* Barre de recherche */}
          <div className="search-bar-wrap">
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
                placeholder="Rechercher par nom ou numéro de compte..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="search-input"
              />
              {search && (
                <button className="search-clear" onClick={() => setSearch("")}>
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
            {search && (
              <span className="search-results-count">
                {filtered.length} résultat{filtered.length !== 1 ? "s" : ""}
              </span>
            )}
          </div>

          {/* Table */}
          <div className="table-card">
            <div className="table-scroll">
              {loading ? (
                <div className="table-loading">Chargement des clients...</div>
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
                    Aucun client ne correspond à « {search} ».
                  </p>
                  <button
                    className="btn-outline-sm"
                    onClick={() => setSearch("")}
                  >
                    Effacer la recherche
                  </button>
                </div>
              ) : (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Numéro de compte</th>
                      <th>Nom du client</th>
                      <th>Solde</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((c) => (
                      <tr
                        key={c.numCompte}
                        className={
                          editCompte === c.numCompte ? "row-editing" : ""
                        }
                      >
                        <td>
                          <code className="code-cell">{c.numCompte}</code>
                        </td>
                        <td>
                          <span className="client-name">{c.nomclient}</span>
                        </td>
                        <td>
                          <span
                            className={`solde-cell ${Number(c.solde) < 0 ? "solde-negative" : "solde-positive"}`}
                          >
                            {Number(c.solde).toLocaleString("fr-FR")} Ar
                          </span>
                        </td>
                        <td>
                          <div className="row-actions">
                            <button
                              className="btn-row-edit"
                              onClick={() => handleEdit(c)}
                            >
                              <svg
                                width="14"
                                height="14"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                              >
                                <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                                <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                              </svg>
                              Modifier
                            </button>
                            <button
                              className="btn-row-delete"
                              onClick={() => confirmDelete(c)}
                            >
                              <svg
                                width="14"
                                height="14"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                              >
                                <polyline points="3 6 5 6 21 6" />
                                <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
                              </svg>
                              Supprimer
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
