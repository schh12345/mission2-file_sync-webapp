import { useState } from 'react';

function FolderPermissionRow({ folder, normalUsers, busy, onSave }) {
  const [dept, setDept] = useState(folder.department || '');
  const [userIds, setUserIds] = useState(() =>
    normalUsers.filter((u) => (folder.assigned_users || []).includes(u.username)).map((u) => u.id),
  );

  const toggle = (id) => {
    setUserIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <tr>
      <td><strong>{folder.path}</strong></td>
      <td>{folder.owner_name}</td>
      <td>
        <select value={dept} onChange={(e) => setDept(e.target.value)}>
          <option value="">No Department</option>
          <option value="IT">IT</option>
          <option value="HR">HR</option>
          <option value="Operations">Operations</option>
        </select>
      </td>
      <td>
        <div className="checkbox-row">
          {normalUsers.map((u) => (
            <label key={u.id}>
              <input type="checkbox" checked={userIds.includes(u.id)} onChange={() => toggle(u.id)} />
              {u.username} ({u.department})
            </label>
          ))}
        </div>
      </td>
      <td className="align-right">
        <button
          type="button"
          className="btn btn-primary"
          disabled={busy}
          onClick={() => onSave(folder.id, dept, userIds)}
        >
          Save
        </button>
      </td>
    </tr>
  );
}

export default function PermissionsPage({ folders, usersList, busy, onAssignFolder }) {
  const normalUsers = usersList.filter((u) => u.role !== 'admin');

  return (
    <section className="card stack">
      <div>
        <h2>Folder Permissions (user_folders &amp; Department)</h2>
        <p className="subtitle">Assign departments or specific normal users to each folder</p>
      </div>

      {folders.length === 0 ? (
        <div className="subcard">
          <p className="muted">No folders created yet. Create a folder on the Files page first.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Folder</th>
                <th>Owner</th>
                <th>Department</th>
                <th>Linked Users (user_folders)</th>
                <th className="align-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {folders.map((folder) => (
                <FolderPermissionRow
                  key={`${folder.id}-${folder.department}-${(folder.assigned_users || []).join(',')}`}
                  folder={folder}
                  normalUsers={normalUsers}
                  busy={busy}
                  onSave={onAssignFolder}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
