import { useCallback, useEffect, useState } from "react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { api, getToken, setToken } from "./api";
import Layout from "./components/Layout";
import FilesPage from "./pages/FilesPage";
import LoginPage from "./pages/LoginPage";
import PermissionsPage from "./pages/PermissionsPage";
import ServersPage from "./pages/ServersPage";

export default function App() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(() => !getToken());

  const [servers, setServers] = useState([]);
  const [inspections, setInspections] = useState([]);
  const [inspecting, setInspecting] = useState(false);
  const [usersList, setUsersList] = useState([]);
  const [folders, setFolders] = useState([]);
  const [selectedFolder, setSelectedFolder] = useState(null);
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState(null);

  const notifyErr = useCallback((text) => setBanner({ type: "err", text }), []);

  const refreshAll = useCallback(
    async (u) => {
      try {
        const [srvList, folderList, uList] = await Promise.all([
          api.servers(),
          api.folders(),
          u.role === "admin" ? api.users() : Promise.resolve([]),
        ]);
        setServers(srvList);
        setFolders(folderList);
        setUsersList(uList);
        setSelectedFolder(
          (prev) =>
            (prev && folderList.find((f) => f.id === prev.id)) ||
            folderList[0] ||
            null,
        );
      } catch (err) {
        notifyErr(err.message);
      }

      // Inspect storage nodes via SSH in the background so slow/offline nodes never block UI
      setInspecting(true);
      api
        .inspectServers()
        .then(setInspections)
        .catch(() => {})
        .finally(() => setInspecting(false));
    },
    [notifyErr],
  );

  useEffect(() => {
    if (!getToken()) {
      return;
    }
    api
      .me()
      .then((u) => {
        setUser(u);
        refreshAll(u);
      })
      .catch(() => setToken(null))
      .finally(() => setAuthReady(true));
  }, [refreshAll]);

  const handleLogin = async (username, password) => {
    const res = await api.login(username, password);
    setToken(res.token);
    setUser(res.user);
    await refreshAll(res.user);
    navigate("/files");
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    setSelectedFolder(null);
    setBanner(null);
    navigate("/login");
  };

  const handleCreateFolder = async (name, userIds) => {
    if (!user) return;
    setBusy(true);
    try {
      const res = await api.createFolder(name, "", userIds);
      setBanner({
        type: "ok",
        text: `Created "${res.folder.path}"`,
      });
      await refreshAll(user);
      setSelectedFolder(res.folder);
    } catch (err) {
      notifyErr(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleUploadFile = async (folderId, file) => {
    if (!user) return;
    setBusy(true);
    try {
      const res = await api.uploadFile(folderId, file);
      setBanner({
        type: "ok",
        text: `Uploaded "${res.file.name}"`,
      });
      await refreshAll(user);
    } catch (err) {
      notifyErr(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteFile = async (file) => {
    if (!user) return;
    setBusy(true);
    try {
      const res = await api.deleteFile(file.id);
      setBanner({ type: "ok", text: res.message });
      await refreshAll(user);
    } catch (err) {
      notifyErr(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleSyncAll = async () => {
    if (!user) return;
    setBusy(true);
    try {
      const res = await api.syncAll();
      setBanner({ type: "ok", text: res.message });
      await refreshAll(user);
    } catch (err) {
      notifyErr(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleAssignFolder = async (folderId, userIds) => {
    if (!user) return;
    setBusy(true);
    try {
      await api.assignFolder(folderId, "", userIds);
      setBanner({ type: "ok", text: "Updated folder permissions." });
      await refreshAll(user);
    } catch (err) {
      notifyErr(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (!authReady) {
    return (
      <div className="login-page">
        <p className="muted">Loading session...</p>
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={
          user ? (
            <Navigate to="/files" replace />
          ) : (
            <LoginPage onLogin={handleLogin} />
          )
        }
      />

      <Route
        element={
          user ? (
            <Layout
              user={user}
              busy={busy}
              banner={banner}
              onDismissBanner={() => setBanner(null)}
              onSync={handleSyncAll}
              onRefresh={() => refreshAll(user)}
              onLogout={handleLogout}
            />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      >
        <Route
          path="/files"
          element={
            user ? (
              <FilesPage
                user={user}
                usersList={usersList}
                folders={folders}
                selectedFolder={selectedFolder}
                busy={busy}
                onSelectFolder={setSelectedFolder}
                onCreateFolder={handleCreateFolder}
                onUploadFile={handleUploadFile}
                onDeleteFile={handleDeleteFile}
                onError={notifyErr}
              />
            ) : null
          }
        />
        <Route
          path="/servers"
          element={
            <ServersPage
              servers={servers}
              inspections={inspections}
              inspecting={inspecting}
            />
          }
        />
        <Route
          path="/permissions"
          element={
            user?.role === "admin" ? (
              <PermissionsPage
                folders={folders}
                usersList={usersList}
                busy={busy}
                onAssignFolder={handleAssignFolder}
              />
            ) : (
              <Navigate to="/files" replace />
            )
          }
        />
      </Route>

      <Route
        path="*"
        element={<Navigate to={user ? "/files" : "/login"} replace />}
      />
    </Routes>
  );
}
