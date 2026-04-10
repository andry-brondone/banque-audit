import { useCallback, useEffect, useState } from "react";
import ConfirmModal from "../components/ConfirmModal";
import SuccessModal from "../components/SuccessModal";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";
import type { AppUser, UserForm } from "../types";

const EMPTY_FORM: UserForm = {
  username: "",
  nomComplet: "",
  password: "",
  role: "user",
  actif: 1,
};

export default function Users() {
  const { currentUser } = useAuth();
  const [users, setUsers] = useState<AppUser[]>([]);
  const [form, setForm] = useState<UserForm>(EMPTY_FORM);
  const [editId, setEditId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleteName, setDeleteName] = useState("");
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showPw, setShowPw] = useState(false);

  const loadUsers = useCallback(() => {
    API.get("/users")
      .then((r) => {
        setUsers(r.data.data ?? []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value, type } = e.target;
    setForm((f) => ({
      ...f,
      [name]:
        type === "checkbox"
          ? (e.target as HTMLInputElement).checked
            ? 1
            : 0
          : value,
    }));
    setError(null);
  };

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditId(null);
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const request = editId
      ? API.put(`/users/${editId}`, {
          nomComplet: form.nomComplet,
          role: form.role,
          actif: form.actif,
          password: form.password || undefined,
        })
      : API.post("/users", form);

    request
      .then(() => {
        setSuccessMsg(editId ? "Utilisateur modifié." : "Utilisateur créé.");
        resetForm();
        loadUsers();
      })
      .catch((err) =>
        setError(err.response?.data?.message ?? "Une erreur est survenue."),
      )
      .finally(() => setSubmitting(false));
  };

  const handleEdit = (u: AppUser) => {
    setEditId(u.id);
    setForm({
      username: u.username,
      nomComplet: u.nomComplet,
      password: "",
      role: u.role,
      actif: u.actif,
    });
    setError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const confirmDelete = (u: AppUser) => {
    setDeleteId(u.id);
    setDeleteName(u.nomComplet);
  };

  const handleDelete = () => {
    if (!deleteId) return;
    API.delete(`/users/${deleteId}`)
      .then(() => {
        setSuccessMsg("Utilisateur supprimé.");
        setDeleteId(null);
        loadUsers();
      })
      .catch((err) => {
        setError(err.response?.data?.message ?? "Erreur.");
        setDeleteId(null);
      });
  };

  return (
    <div className="page-wrapper">
      {deleteId && (
        <ConfirmModal
          message={`Supprimer l'utilisateur "${deleteName}" ? Cette action est irréversible.`}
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
          <h1 className="page-title">Gestion des utilisateurs</h1>
          <p className="page-subtitle">
            Créer, modifier ou supprimer des comptes d'accès
          </p>
        </div>
        <div className="count-badge">
          {users.length} utilisateur{users.length > 1 ? "s" : ""}
        </div>
      </div>

      {/* Form */}
      <div className="form-card">
        <h2 className="form-card-title">
          {editId ? `Modifier — ${form.username}` : "Nouvel utilisateur"}
        </h2>

        {error && (
          <div className="alert-error" style={{ marginBottom: "1rem" }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="user-form">
          {/* Username — disabled on edit */}
          <div className="form-group">
            <label className="form-label">Identifiant</label>
            <input
              name="username"
              className="form-input"
              value={form.username}
              onChange={handleChange}
              placeholder="ex: jrakoto"
              required
              disabled={!!editId}
            />
          </div>

          {/* Nom complet */}
          <div className="form-group">
            <label className="form-label">Nom complet</label>
            <input
              name="nomComplet"
              className="form-input"
              value={form.nomComplet}
              onChange={handleChange}
              placeholder="Prénom Nom"
              required
            />
          </div>

          {/* Password */}
          <div className="form-group">
            <label className="form-label">
              Mot de passe{" "}
              {editId && (
                <span style={{ color: "var(--text-3)", fontWeight: 400 }}>
                  (laisser vide = inchangé)
                </span>
              )}
            </label>
            <div className="input-with-icon">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <rect x="3" y="11" width="18" height="11" rx="2" />
                <path d="M7 11V7a5 5 0 0110 0v4" />
              </svg>
              <input
                name="password"
                type={showPw ? "text" : "password"}
                className="form-input"
                value={form.password}
                onChange={handleChange}
                placeholder={
                  editId ? "••••••  (optionnel)" : "Min. 6 caractères"
                }
                required={!editId}
                minLength={editId ? 0 : 6}
              />
              <button
                type="button"
                className="input-toggle-pw"
                onClick={() => setShowPw((v) => !v)}
                tabIndex={-1}
              >
                {showPw ? (
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94" />
                    <path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                ) : (
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Rôle */}
          <div className="form-group">
            <label className="form-label">Rôle</label>
            <select
              name="role"
              className="form-select"
              value={form.role}
              onChange={handleChange}
            >
              <option value="user">Utilisateur</option>
              <option value="admin">Administrateur</option>
            </select>
          </div>

          {/* Actif (edit only) */}
          {editId && (
            <div className="form-group form-group-check">
              <label className="form-label">Statut</label>
              <label className="toggle-label">
                <input
                  type="checkbox"
                  name="actif"
                  checked={form.actif === 1}
                  onChange={handleChange}
                  disabled={editId === currentUser?.id}
                />
                <span className="toggle-track">
                  <span className="toggle-thumb" />
                </span>
                <span className="toggle-text">
                  {form.actif ? "Actif" : "Désactivé"}
                </span>
              </label>
            </div>
          )}

          <div className="form-actions">
            {editId && (
              <button type="button" className="btn-ghost" onClick={resetForm}>
                Annuler
              </button>
            )}
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting
                ? "Traitement..."
                : editId
                  ? "Enregistrer"
                  : "Créer l'utilisateur"}
            </button>
          </div>
        </form>
      </div>

      {/* Table */}
      <div className="table-card">
        <div className="table-scroll">
          {loading ? (
            <div className="table-loading">Chargement des utilisateurs...</div>
          ) : users.length === 0 ? (
            <div className="table-empty">Aucun utilisateur enregistré</div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Identifiant</th>
                  <th>Nom complet</th>
                  <th>Rôle</th>
                  <th>Statut</th>
                  <th>Créé le</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr
                    key={u.id}
                    className={editId === u.id ? "row-editing" : ""}
                  >
                    <td>
                      <span className="badge-id">#{u.id}</span>
                    </td>
                    <td>
                      <code className="code-cell">{u.username}</code>
                    </td>
                    <td>
                      <div className="user-name-cell">
                        <span className="user-avatar">
                          {(u.nomComplet ?? "")
                            .split(" ")
                            .map((w) => w[0])
                            .slice(0, 2)
                            .join("")
                            .toUpperCase()}
                        </span>
                        <span>{u.nomComplet}</span>
                        {u.id === currentUser?.id && (
                          <span className="you-badge">vous</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <span className={`role-badge ${u.role}`}>
                        {u.role === "admin" ? "Admin" : "User"}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`status-dot ${
                          u.actif ? "active" : "inactive"
                        }`}
                      >
                        {u.actif ? "Actif" : "Désactivé"}
                      </span>
                    </td>
                    <td className="date-cell">
                      {new Date(u.createdAt).toLocaleDateString("fr-FR")}
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          className="btn-row-edit"
                          onClick={() => handleEdit(u)}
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
                          onClick={() => confirmDelete(u)}
                          disabled={u.id === currentUser?.id}
                          title={
                            u.id === currentUser?.id
                              ? "Impossible de supprimer votre propre compte"
                              : ""
                          }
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
