export default function ServersPage({ servers, inspections, inspecting }) {
  return (
    <div className="stack-lg">
      <section className="grid-3">
        {servers.map((srv) => {
          const insp = inspections.find((i) => i.name === srv.name);
          return (
            <div key={srv.id} className="card">
              <div className="row-between">
                <span className="mode-tag">
                  {srv.mode} · {srv.region}
                </span>
                <span
                  className={insp?.online ? "status-online" : "status-offline"}
                >
                  {insp
                    ? insp.online
                      ? "● Online"
                      : "● Offline"
                    : inspecting
                      ? "Checking..."
                      : "● Unknown"}
                </span>
              </div>
              <h3 style={{ marginTop: "0.4rem", fontSize: "0.95rem" }}>
                {srv.name}
              </h3>
              {/* <p className="subtitle">{srv.url}</p> */}
            </div>
          );
        })}
      </section>

      <section className="card stack">
        <div>
          <h2>Live 3-Server Storage Inspector (SSH /data/storage)</h2>
          <p className="subtitle"></p>
        </div>

        {inspecting && inspections.length === 0 ? (
          <div className="subcard">
            <p className="muted"></p>
          </div>
        ) : (
          <div className="grid-3">
            {inspections.map((node) => (
              <div key={node.name} className="mono-box stack-sm">
                <div className="row-between">
                  <strong>
                    {node.name} ({node.mode})
                  </strong>
                  <span className="subtitle">{node.region}</span>
                </div>

                {node.error && <p className="error-text">{node.error}</p>}

                {!node.files || node.files.length === 0 ? (
                  <div className="muted">(empty)</div>
                ) : (
                  node.files.map((e, i) => (
                    <div key={i}>
                      {e.is_dir ? `📁 ${e.path}/` : `📄 ${e.path}`}
                    </div>
                  ))
                )}

                {node.archive && node.archive.length > 0 && (
                  <div className="archive-box stack-sm">
                    <div>/data/archive (versioned):</div>
                    {node.archive.map((e, i) => (
                      <div key={i}>
                        {e.is_dir ? `📁 ${e.path}/` : `🗄️ ${e.path}`}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
