import { useState } from 'react';

function FolderPermissionRow({ folder, normalUsers, busy, onSave }) {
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
        <div className="checkbox-row">
          {normalUsers.map((u) => (
            <label key={u.id}>
              <input type="checkbox" checked={userIds.includes(u.id)} onChange={() => toggle(u.id)} />
              {u.username}
            </label>
          ))}
        </div>
      </td>
      <td className="align-right">
        <button
          type="button"
          className="btn btn-primary"
          disabled={busy}
          onClick={() => onSave(folder.id, userIds)}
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
        <h2>Folder Permissions</h2>
        <p className="subtitle">Assign users to each folder</p>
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
                <th>Assigned Users</th>
                <th className="align-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {folders.map((folder) => (
                <FolderPermissionRow
                  key={`${folder.id}-${(folder.assigned_users || []).join(',')}`}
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
