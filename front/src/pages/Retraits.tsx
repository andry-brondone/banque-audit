import { useEffect, useState } from "react";
import ConfirmModal from "../components/ConfirmModal";
import SuccessModal from "../components/SuccessModal";
import API from "../services/api";
import type { Client, Retrait, RetraitForm } from "../types";

export default function Retraits() {
  const [retraits, setRetraits] = useState<Retrait[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [form, setForm] = useState<RetraitForm>({
    numCompte: "",
    numCheque: "",
    montant: "",
  });
  const [editId, setEditId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadData = () => {
    Promise.all([API.get("/retraits"), API.get("/clients")]).then(([r, c]) => {
      setRetraits(r.data.data ?? []);
      setClients(c.data.data ?? []);
      setLoading(false);
    });
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError(null);
  };

  const resetForm = () => {
    setForm({ numCompte: "", numCheque: "", montant: "" });
    setEditId(null);
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const request = editId
      ? API.put(`/retraits/${editId}`, { montant: form.montant })
      : API.post("/retraits", form);

    request
      .then(() => {
        setSuccessMsg(
          editId
            ? "Retrait modifie avec succes."
            : "Retrait ajoute avec succes.",
        );
        resetForm();
        loadData();
      })
      .catch((err) =>
        setError(err.response?.data?.message ?? "Une erreur est survenue."),
      )
      .finally(() => setSubmitting(false));
  };

  const handleEdit = (r: Retrait) => {
    setEditId(r.numRetrait);
    setForm({
      numCompte: r.numCompte,
      numCheque: r.numCheque,
      montant: String(r.montant),
    });
    setError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const confirmDelete = (id: number) => setDeleteId(id);

  const handleDelete = () => {
    if (deleteId === null) return;
    API.delete(`/retraits/${deleteId}`)
      .then(() => {
        setSuccessMsg("Retrait supprime avec succes.");
        setDeleteId(null);
        loadData();
      })
      .catch(() => {
        setError("Erreur lors de la suppression.");
        setDeleteId(null);
      });
  };

  const selectedClient = clients.find((c) => c.numCompte === form.numCompte);

  const fmt = (val: number | string | null | undefined): string => {
    const n = parseFloat(String(val ?? ""));
    return isNaN(n) ? "—" : n.toLocaleString("fr-FR");
  };

  const isDataEmpty = !loading && retraits.length === 0;

  return (
    <div className="page-wrapper">
      {deleteId !== null && (
        <ConfirmModal
          message="Cette action est irreversible. Le solde du client sera recalcule automatiquement."
          onConfirm={handleDelete}
          onCancel={() => setDeleteId(null)}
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
          <h1 className="page-title">Gestion des retraits</h1>
          <p className="page-subtitle">
            Ajouter, modifier ou supprimer des operations de retrait
          </p>
        </div>
        <div className="count-badge">
          {retraits.length} retrait{retraits.length > 1 ? "s" : ""}
        </div>
      </div>

      {/* Form card */}
      <div className="form-card">
        <h2 className="form-card-title">
          {editId ? "Modifier le retrait" : "Nouveau retrait"}
        </h2>
        {error && <div className="alert-error">{error}</div>}
        <form onSubmit={handleSubmit} className="retrait-form">
          <div className="form-group">
            <label className="form-label">Compte client</label>
            {clients.length === 0 && !loading ? (
              <div className="form-hint form-hint--warn">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                Aucun client disponible. Veuillez d'abord créer un client.
              </div>
            ) : (
              <>
                <select
                  name="numCompte"
                  value={form.numCompte}
                  onChange={handleChange}
                  disabled={!!editId}
                  required
                  className="form-select"
                >
                  <option value="">Selectionner un compte</option>
                  {clients.map((c) => (
                    <option key={c.numCompte} value={c.numCompte}>
                      {c.numCompte} — {c.nomclient}
                    </option>
                  ))}
                </select>
                {selectedClient && (
                  <span className="form-hint">
                    Solde actuel :{" "}
                    <strong>
                      {Number(selectedClient.solde).toLocaleString("fr-FR")} DA
                    </strong>
                  </span>
                )}
              </>
            )}
          </div>

          {!editId && (
            <div className="form-group">
              <label className="form-label">Numero de cheque</label>
              <input
                name="numCheque"
                value={form.numCheque}
                onChange={handleChange}
                placeholder="ex: CHQ-2024-001"
                required
                className="form-input"
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Montant (Ar)</label>
            <input
              name="montant"
              type="number"
              min="1"
              step="0.01"
              value={form.montant}
              onChange={handleChange}
              placeholder="0.00"
              required
              className="form-input"
            />
          </div>

          <div className="form-actions">
            {editId && (
              <button type="button" className="btn-ghost" onClick={resetForm}>
                Annuler
              </button>
            )}
            <button
              type="submit"
              className="btn-primary"
              disabled={submitting || (clients.length === 0 && !editId)}
            >
              {submitting
                ? "Traitement..."
                : editId
                  ? "Enregistrer"
                  : "Ajouter le retrait"}
            </button>
          </div>
        </form>
      </div>

      {/* Table */}
      <div className="table-card">
        <div className="table-scroll">
          {loading ? (
            <div className="table-loading">Chargement...</div>
          ) : isDataEmpty ? (
            <div className="empty-state empty-state--inline">
              <div className="empty-state-icon">
                <svg
                  width="40"
                  height="40"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <rect x="2" y="5" width="20" height="14" rx="2" />
                  <path d="M2 10h20" />
                  <path d="M6 15h4" />
                  <path d="M14 15h2" />
                </svg>
              </div>
              <h3 className="empty-state-title">Aucun retrait enregistré</h3>
              <p className="empty-state-desc">
                Utilisez le formulaire ci-dessus pour ajouter votre premier
                retrait.
              </p>
              {clients.length === 0 && (
                <p className="empty-state-hint">
                  ⚠ Vous devez d'abord créer au moins un client.
                </p>
              )}
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>N. Retrait</th>
                  <th>Compte</th>
                  <th>Client</th>
                  <th>Solde initial</th>
                  <th>Montant</th>
                  <th>Solde apres</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {retraits.map((r) => (
                  <tr
                    key={r.numRetrait}
                    className={editId === r.numRetrait ? "row-editing" : ""}
                  >
                    <td>
                      <span className="badge-id">#{r.numRetrait}</span>
                    </td>
                    <td>
                      <code className="code-cell">{r.numCompte}</code>
                    </td>
                    <td>{r.nomclient}</td>
                    <td className="num-cell">{fmt(r.soldeInitial)} Ar</td>
                    <td>
                      <span className="amount-negative">
                        - {fmt(r.montant)} Ar
                      </span>
                    </td>
                    <td className="num-cell">{fmt(r.soldeApres)} Ar</td>
                    <td>
                      <div className="row-actions">
                        <button
                          className="btn-row-edit"
                          onClick={() => handleEdit(r)}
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
                          onClick={() => confirmDelete(r.numRetrait)}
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
    </div>
  );
}
