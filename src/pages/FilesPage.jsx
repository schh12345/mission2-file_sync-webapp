import { useEffect, useState } from "react";
import { api, getToken } from "../api";

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function FilesPage({
  user,
  usersList,
  folders,
  selectedFolder,
  busy,
  onSelectFolder,
  onCreateFolder,
  onUploadFile,
  onDeleteFile,
  onError,
}) {
  const [files, setFiles] = useState([]);
  const [newName, setNewName] = useState("");
  const [newDept, setNewDept] = useState("IT");
  const [newUserIds, setNewUserIds] = useState([]);

  useEffect(() => {
    if (!selectedFolder) {
      return;
    }
    let cancelled = false;
    api
      .listFiles(selectedFolder.id)
      .then((list) => {
        if (!cancelled) setFiles(list);
      })
      .catch((err) => {
        if (!cancelled) onError(err.message);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedFolder, folders, onError]);

  const visibleFiles = selectedFolder ? files : [];

  const toggleUser = (id) => {
    setNewUserIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    await onCreateFolder(newName.trim(), newDept, newUserIds);
    setNewName("");
    setNewUserIds([]);
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !selectedFolder) return;
    await onUploadFile(selectedFolder.id, file);
    setFiles(await api.listFiles(selectedFolder.id));
  };

  const handleDeleteClick = async (file) => {
    await onDeleteFile(file);
    if (selectedFolder) {
      setFiles(await api.listFiles(selectedFolder.id));
    }
  };

  const handleDownload = async (file) => {
    try {
      const token = getToken();
      const res = await fetch(api.downloadUrl(file.id), {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error("Download failed");
      const url = URL.createObjectURL(await res.blob());
      const a = document.createElement("a");
      a.href = url;
      a.download = file.name;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      onError(err.message);
    }
  };

  return (
    <div className="workspace-grid">
      <aside className="card stack">
        <h2>Folders ({folders.length})</h2>

        {user.role === "admin" && (
          <form onSubmit={handleCreate} className="subcard stack">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Private folder"
            />
            <select
              value={newDept}
              onChange={(e) => setNewDept(e.target.value)}
            >
              <option value="">No Department</option>
              <option value="IT">Dept: IT</option>
              <option value="HR">Dept: HR</option>
              <option value="Operations">Dept: Operations</option>
            </select>
            <div className="checkbox-row">
              {usersList
                .filter((u) => u.role !== "admin")
                .map((u) => (
                  <label key={u.id}>
                    <input
                      type="checkbox"
                      checked={newUserIds.includes(u.id)}
                      onChange={() => toggleUser(u.id)}
                    />
                    {u.username}
                  </label>
                ))}
            </div>
            <button
              type="submit"
              className="btn btn-primary full-width"
              disabled={busy || !newName.trim()}
            >
              Create Folder
            </button>
          </form>
        )}

        <div className="stack-sm">
          {folders.length === 0 ? (
            <p className="muted">No accessible folders yet.</p>
          ) : (
            folders.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => onSelectFolder(f)}
                className={`folder-item ${selectedFolder?.id === f.id ? "active" : ""}`}
              >
                <span>{f.path}</span>
                <span className="subtitle">
                  {[f.department, ...(f.assigned_users || [])]
                    .filter(Boolean)
                    .join(", ") || "Admin"}
                </span>
              </button>
            ))
          )}
        </div>
      </aside>

      <section className="card stack">
        <div className="row-between">
          <div>
            <h2>
              {selectedFolder ? `/${selectedFolder.path}` : "Select a folder"}
            </h2>
          </div>
          {selectedFolder && (
            <label className="btn btn-primary">
              Upload File
              <input
                type="file"
                className="hidden-input"
                onChange={handleFileChange}
                disabled={busy}
              />
            </label>
          )}
        </div>

        {!selectedFolder ? (
          <div className="subcard">
            <p className="muted">
              Select or create a folder on the left to manage files.
            </p>
          </div>
        ) : visibleFiles.length === 0 ? (
          <div className="subcard">
            <p className="muted">
              No active files in &ldquo;{selectedFolder.path}&rdquo;.
            </p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>File</th>
                  <th>Size</th>
                  <th>Version</th>
                  <th>Uploaded By</th>
                  <th className="align-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleFiles.map((f) => (
                  <tr key={f.id}>
                    <td>
                      <strong>{f.name}</strong>
                    </td>
                    <td>{formatBytes(f.size_bytes)}</td>
                    <td>v{f.version}</td>
                    <td>{f.uploaded_by}</td>
                    <td className="align-right">
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => handleDownload(f)}
                      >
                        Download
                      </button>{" "}
                      <button
                        type="button"
                        className="btn btn-danger"
                        onClick={() => handleDeleteClick(f)}
                        disabled={busy}
                      >
                        Remove (#2 &amp; #3)
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
