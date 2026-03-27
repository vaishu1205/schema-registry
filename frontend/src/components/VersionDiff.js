import React, { useState, useEffect } from "react";
import { getVersions, getSchema } from "../api";

export default function VersionDiff({ subjects }) {
  const [selectedSubject, setSelectedSubject] = useState("");
  const [versions, setVersions] = useState([]);
  const [versionA, setVersionA] = useState("");
  const [versionB, setVersionB] = useState("");
  const [schemaA, setSchemaA] = useState(null);
  const [schemaB, setSchemaB] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (selectedSubject) {
      fetchVersions();
      setVersionA("");
      setVersionB("");
      setSchemaA(null);
      setSchemaB(null);
    }
  }, [selectedSubject]);

  useEffect(() => {
    if (versionA && versionB) {
      fetchBothSchemas();
    }
  }, [versionA, versionB]);

  const fetchVersions = async () => {
    try {
      const res = await getVersions(selectedSubject);
      setVersions(res.data.versions || []);
    } catch (err) {
      setVersions([]);
    }
  };

  const fetchBothSchemas = async () => {
    try {
      setLoading(true);
      const [resA, resB] = await Promise.all([
        getSchema(selectedSubject, versionA),
        getSchema(selectedSubject, versionB),
      ]);
      setSchemaA(resA.data);
      setSchemaB(resB.data);
    } catch (err) {
      setSchemaA(null);
      setSchemaB(null);
    } finally {
      setLoading(false);
    }
  };

  const computeDiff = (a, b) => {
    if (!a || !b) return [];

    const oldStr = JSON.stringify(a.schema, null, 2);
    const newStr = JSON.stringify(b.schema, null, 2);

    const oldLines = oldStr.split("\n");
    const newLines = newStr.split("\n");

    const maxLen = Math.max(oldLines.length, newLines.length);
    const result = [];

    for (let i = 0; i < maxLen; i++) {
      const oldLine = oldLines[i] !== undefined ? oldLines[i] : null;
      const newLine = newLines[i] !== undefined ? newLines[i] : null;

      if (oldLine === newLine) {
        result.push({ type: "same", oldLine, newLine, index: i });
      } else if (oldLine === null) {
        result.push({ type: "added", oldLine: null, newLine, index: i });
      } else if (newLine === null) {
        result.push({ type: "removed", oldLine, newLine: null, index: i });
      } else {
        result.push({ type: "changed", oldLine, newLine, index: i });
      }
    }

    return result;
  };

  const diffLines = schemaA && schemaB ? computeDiff(schemaA, schemaB) : [];
  const additions = diffLines.filter(
    (l) => l.type === "added" || l.type === "changed",
  ).length;
  const removals = diffLines.filter(
    (l) => l.type === "removed" || l.type === "changed",
  ).length;

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <div style={styles.title}>Version Diff</div>
          <div style={styles.subtitle}>
            Compare two schema versions side by side
          </div>
        </div>
      </div>

      <div style={styles.controls}>
        <div style={styles.controlGroup}>
          <label style={styles.label}>Subject</label>
          <select
            style={styles.select}
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
          >
            <option value="">Select a subject...</option>
            {subjects.map((s) => (
              <option key={s.name} value={s.name}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div style={styles.controlGroup}>
          <label style={styles.label}>Version A (Base)</label>
          <select
            style={styles.select}
            value={versionA}
            onChange={(e) => setVersionA(e.target.value)}
            disabled={!selectedSubject}
          >
            <option value="">Select version...</option>
            {versions.map((v) => (
              <option key={v} value={v}>
                Version {v}
              </option>
            ))}
          </select>
        </div>

        <div style={styles.vsLabel}>VS</div>

        <div style={styles.controlGroup}>
          <label style={styles.label}>Version B (New)</label>
          <select
            style={styles.select}
            value={versionB}
            onChange={(e) => setVersionB(e.target.value)}
            disabled={!selectedSubject}
          >
            <option value="">Select version...</option>
            {versions.map((v) => (
              <option key={v} value={v}>
                Version {v}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && (
        <div style={styles.loadingRow}>
          <div style={styles.spinner} />
          <span style={styles.loadingText}>Loading schemas...</span>
        </div>
      )}

      {schemaA && schemaB && !loading && (
        <>
          <div style={styles.diffStats}>
            <div style={styles.diffStat}>
              <span style={styles.statValue}>{diffLines.length}</span>
              <span style={styles.statLabel}>Total Lines</span>
            </div>
            <div style={styles.diffStat}>
              <span style={{ ...styles.statValue, color: "#48bb78" }}>
                +{additions}
              </span>
              <span style={styles.statLabel}>Additions</span>
            </div>
            <div style={styles.diffStat}>
              <span style={{ ...styles.statValue, color: "#fc8181" }}>
                -{removals}
              </span>
              <span style={styles.statLabel}>Removals</span>
            </div>
            <div style={styles.diffStat}>
              <span style={{ ...styles.statValue, color: "#a78bfa" }}>
                {diffLines.filter((l) => l.type === "same").length}
              </span>
              <span style={styles.statLabel}>Unchanged</span>
            </div>
          </div>

          <div data-testid="version-diff-view" style={styles.diffContainer}>
            <div style={styles.diffHeader}>
              <div style={styles.diffHeaderLeft}>
                Version {versionA}
                {schemaA.is_deprecated && (
                  <span style={styles.deprecatedTag}>Deprecated</span>
                )}
              </div>
              <div style={styles.diffHeaderRight}>
                Version {versionB}
                {schemaB.is_deprecated && (
                  <span style={styles.deprecatedTag}>Deprecated</span>
                )}
              </div>
            </div>

            <div style={styles.diffBody}>
              <div style={styles.diffColumn}>
                {diffLines.map((line, i) => (
                  <div
                    key={i}
                    style={{
                      ...styles.diffLine,
                      ...(line.type === "removed"
                        ? styles.diffLineRemoved
                        : {}),
                      ...(line.type === "changed"
                        ? styles.diffLineChanged
                        : {}),
                      ...(line.type === "added" ? styles.diffLineEmpty : {}),
                    }}
                  >
                    <span style={styles.lineNum}>
                      {line.oldLine !== null ? i + 1 : ""}
                    </span>
                    <span style={styles.linePrefix}>
                      {line.type === "removed"
                        ? "-"
                        : line.type === "changed"
                          ? "~"
                          : " "}
                    </span>
                    <span style={styles.lineContent}>{line.oldLine || ""}</span>
                  </div>
                ))}
              </div>

              <div style={styles.diffDivider} />

              <div style={styles.diffColumn}>
                {diffLines.map((line, i) => (
                  <div
                    key={i}
                    style={{
                      ...styles.diffLine,
                      ...(line.type === "added" ? styles.diffLineAdded : {}),
                      ...(line.type === "changed"
                        ? styles.diffLineChanged
                        : {}),
                      ...(line.type === "removed" ? styles.diffLineEmpty : {}),
                    }}
                  >
                    <span style={styles.lineNum}>
                      {line.newLine !== null ? i + 1 : ""}
                    </span>
                    <span style={styles.linePrefix}>
                      {line.type === "added"
                        ? "+"
                        : line.type === "changed"
                          ? "~"
                          : " "}
                    </span>
                    <span style={styles.lineContent}>{line.newLine || ""}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {!schemaA && !schemaB && !loading && (
        <div style={styles.emptyState}>
          <div style={styles.emptyIcon}>⊕</div>
          <div style={styles.emptyTitle}>Select Two Versions to Compare</div>
          <div style={styles.emptyText}>
            Choose a subject and two versions to see a detailed diff
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    backgroundColor: "#1a1f2e",
    borderRadius: "12px",
    border: "1px solid #2d3748",
    overflow: "hidden",
  },
  header: {
    padding: "18px 20px",
    borderBottom: "1px solid #2d3748",
  },
  title: {
    fontSize: "16px",
    fontWeight: "700",
    color: "#f7fafc",
  },
  subtitle: {
    fontSize: "12px",
    color: "#718096",
    marginTop: "2px",
  },
  controls: {
    padding: "16px 20px",
    borderBottom: "1px solid #2d3748",
    display: "flex",
    alignItems: "flex-end",
    gap: "16px",
    flexWrap: "wrap",
    backgroundColor: "#141824",
  },
  controlGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    flex: 1,
    minWidth: "160px",
  },
  label: {
    fontSize: "11px",
    fontWeight: "600",
    color: "#718096",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  select: {
    backgroundColor: "#1a1f2e",
    border: "1px solid #4a5568",
    borderRadius: "7px",
    color: "#e2e8f0",
    padding: "8px 12px",
    fontSize: "13px",
    cursor: "pointer",
    outline: "none",
  },
  vsLabel: {
    fontSize: "12px",
    fontWeight: "800",
    color: "#4a5568",
    paddingBottom: "10px",
    letterSpacing: "1px",
  },
  loadingRow: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "20px",
  },
  spinner: {
    width: "20px",
    height: "20px",
    border: "2px solid #2d3748",
    borderTop: "2px solid #a78bfa",
    borderRadius: "50%",
    animation: "spin 0.8s linear infinite",
  },
  loadingText: {
    color: "#718096",
    fontSize: "13px",
  },
  diffStats: {
    display: "flex",
    gap: "0",
    borderBottom: "1px solid #2d3748",
  },
  diffStat: {
    flex: 1,
    padding: "14px 20px",
    textAlign: "center",
    borderRight: "1px solid #2d3748",
    display: "flex",
    flexDirection: "column",
    gap: "2px",
  },
  statValue: {
    fontSize: "20px",
    fontWeight: "700",
    color: "#a78bfa",
  },
  statLabel: {
    fontSize: "11px",
    color: "#718096",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  diffContainer: {
    overflow: "hidden",
  },
  diffHeader: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    backgroundColor: "#1e2536",
    borderBottom: "1px solid #2d3748",
  },
  diffHeaderLeft: {
    padding: "10px 16px",
    fontSize: "12px",
    fontWeight: "600",
    color: "#fc8181",
    borderRight: "1px solid #2d3748",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  diffHeaderRight: {
    padding: "10px 16px",
    fontSize: "12px",
    fontWeight: "600",
    color: "#68d391",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  deprecatedTag: {
    backgroundColor: "#2d1b1b",
    border: "1px solid #742a2a",
    borderRadius: "4px",
    padding: "1px 6px",
    fontSize: "10px",
    color: "#fc8181",
  },
  diffBody: {
    display: "grid",
    gridTemplateColumns: "1fr 2px 1fr",
    maxHeight: "500px",
    overflowY: "auto",
  },
  diffColumn: {
    fontFamily: "'Fira Code', 'Cascadia Code', monospace",
    fontSize: "12px",
    lineHeight: "1.5",
  },
  diffDivider: {
    backgroundColor: "#2d3748",
  },
  diffLine: {
    display: "flex",
    alignItems: "center",
    padding: "1px 8px",
    minHeight: "22px",
    gap: "8px",
  },
  diffLineAdded: {
    backgroundColor: "#1a2e1a",
  },
  diffLineRemoved: {
    backgroundColor: "#2e1a1a",
  },
  diffLineChanged: {
    backgroundColor: "#2e2a1a",
  },
  diffLineEmpty: {
    backgroundColor: "#141824",
  },
  lineNum: {
    color: "#4a5568",
    width: "28px",
    textAlign: "right",
    flexShrink: 0,
    fontSize: "11px",
  },
  linePrefix: {
    width: "12px",
    flexShrink: 0,
    fontWeight: "700",
  },
  lineContent: {
    color: "#e2e8f0",
    whiteSpace: "pre",
  },
  emptyState: {
    padding: "80px 40px",
    textAlign: "center",
  },
  emptyIcon: {
    fontSize: "48px",
    color: "#2d3748",
    marginBottom: "16px",
  },
  emptyTitle: {
    fontSize: "18px",
    fontWeight: "600",
    color: "#4a5568",
    marginBottom: "8px",
  },
  emptyText: {
    fontSize: "13px",
    color: "#4a5568",
  },
};
