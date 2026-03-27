import React, { useState, useEffect } from "react";
import { getVersions, checkCompatibility, getSchema } from "../api";

export default function CompatibilityMatrix({ subjects }) {
  const [selectedSubject, setSelectedSubject] = useState("");
  const [versions, setVersions] = useState([]);
  const [matrix, setMatrix] = useState({});
  const [loading, setLoading] = useState(false);
  const [computing, setComputing] = useState(false);

  useEffect(() => {
    if (selectedSubject) {
      fetchVersions();
      setMatrix({});
    }
  }, [selectedSubject]);

  const fetchVersions = async () => {
    try {
      setLoading(true);
      const res = await getVersions(selectedSubject);
      setVersions(res.data.versions || []);
    } catch (err) {
      setVersions([]);
    } finally {
      setLoading(false);
    }
  };

  const computeMatrix = async () => {
    try {
      setComputing(true);
      const newMatrix = {};

      const schemaCache = {};
      for (const v of versions) {
        const res = await getSchema(selectedSubject, v);
        schemaCache[v] = res.data.schema;
      }

      for (const rowVersion of versions) {
        newMatrix[rowVersion] = {};
        for (const colVersion of versions) {
          if (rowVersion === colVersion) {
            newMatrix[rowVersion][colVersion] = "same";
            continue;
          }
          try {
            const res = await checkCompatibility(
              selectedSubject,
              schemaCache[colVersion],
            );
            newMatrix[rowVersion][colVersion] = res.data.is_compatible
              ? "compatible"
              : "incompatible";
          } catch (err) {
            newMatrix[rowVersion][colVersion] = "error";
          }
        }
      }

      setMatrix(newMatrix);
    } catch (err) {
      console.error(err);
    } finally {
      setComputing(false);
    }
  };

  const getCellStyle = (value) => {
    switch (value) {
      case "compatible":
        return styles.cellCompatible;
      case "incompatible":
        return styles.cellIncompatible;
      case "same":
        return styles.cellSame;
      case "error":
        return styles.cellError;
      default:
        return styles.cellEmpty;
    }
  };

  const getCellIcon = (value) => {
    switch (value) {
      case "compatible":
        return "✓";
      case "incompatible":
        return "✗";
      case "same":
        return "=";
      case "error":
        return "!";
      default:
        return "?";
    }
  };

  const compatibleCount = Object.values(matrix).reduce(
    (acc, row) =>
      acc + Object.values(row).filter((v) => v === "compatible").length,
    0,
  );
  const incompatibleCount = Object.values(matrix).reduce(
    (acc, row) =>
      acc + Object.values(row).filter((v) => v === "incompatible").length,
    0,
  );

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <div style={styles.title}>Compatibility Matrix</div>
          <div style={styles.subtitle}>
            Visual overview of schema version compatibility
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

        <button
          onClick={computeMatrix}
          disabled={!selectedSubject || versions.length === 0 || computing}
          style={{
            ...styles.computeBtn,
            ...(!selectedSubject || computing ? styles.computeBtnDisabled : {}),
          }}
        >
          {computing ? "Computing..." : "Compute Matrix"}
        </button>
      </div>

      {loading && (
        <div style={styles.loadingRow}>
          <div style={styles.spinner} />
          <span style={styles.loadingText}>Loading versions...</span>
        </div>
      )}

      {computing && (
        <div style={styles.loadingRow}>
          <div style={styles.spinner} />
          <span style={styles.loadingText}>
            Computing compatibility for all version pairs...
          </span>
        </div>
      )}

      {Object.keys(matrix).length > 0 && !computing && (
        <>
          <div style={styles.summaryRow}>
            <div style={styles.summaryCard}>
              <span style={{ ...styles.summaryValue, color: "#48bb78" }}>
                {compatibleCount}
              </span>
              <span style={styles.summaryLabel}>Compatible</span>
            </div>
            <div style={styles.summaryCard}>
              <span style={{ ...styles.summaryValue, color: "#fc8181" }}>
                {incompatibleCount}
              </span>
              <span style={styles.summaryLabel}>Incompatible</span>
            </div>
            <div style={styles.summaryCard}>
              <span style={{ ...styles.summaryValue, color: "#718096" }}>
                {versions.length}
              </span>
              <span style={styles.summaryLabel}>Versions</span>
            </div>
          </div>

          <div style={styles.matrixWrapper}>
            <data-testid-wrapper data-testid="compatibility-matrix">
              <table data-testid="compatibility-matrix" style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.cornerCell}>
                      <span style={styles.cornerText}>Row → Col</span>
                    </th>
                    {versions.map((v) => (
                      <th key={v} style={styles.headerCell}>
                        v{v}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {versions.map((rowV) => (
                    <tr key={rowV}>
                      <td style={styles.rowHeader}>v{rowV}</td>
                      {versions.map((colV) => {
                        const val = matrix[rowV] && matrix[rowV][colV];
                        return (
                          <td
                            key={colV}
                            style={{ ...styles.cell, ...getCellStyle(val) }}
                          >
                            <span style={styles.cellIcon}>
                              {getCellIcon(val)}
                            </span>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </data-testid-wrapper>
          </div>

          <div style={styles.legend}>
            <div style={styles.legendTitle}>Legend</div>
            <div style={styles.legendItems}>
              <div style={styles.legendItem}>
                <div style={{ ...styles.legendCell, ...styles.cellCompatible }}>
                  ✓
                </div>
                <span style={styles.legendText}>Compatible</span>
              </div>
              <div style={styles.legendItem}>
                <div
                  style={{ ...styles.legendCell, ...styles.cellIncompatible }}
                >
                  ✗
                </div>
                <span style={styles.legendText}>Incompatible</span>
              </div>
              <div style={styles.legendItem}>
                <div style={{ ...styles.legendCell, ...styles.cellSame }}>
                  =
                </div>
                <span style={styles.legendText}>Same Version</span>
              </div>
            </div>
          </div>
        </>
      )}

      {!selectedSubject && !loading && (
        <div style={styles.emptyState}>
          <div style={styles.emptyIcon}>⊞</div>
          <div style={styles.emptyTitle}>Select a Subject</div>
          <div style={styles.emptyText}>
            Choose a subject and click Compute Matrix to see compatibility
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
    minWidth: "200px",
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
  computeBtn: {
    backgroundColor: "#553c9a",
    border: "1px solid #a78bfa",
    borderRadius: "8px",
    color: "#e9d8fd",
    padding: "9px 20px",
    fontSize: "13px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.2s",
    whiteSpace: "nowrap",
  },
  computeBtnDisabled: {
    backgroundColor: "#2d3748",
    borderColor: "#4a5568",
    color: "#718096",
    cursor: "not-allowed",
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
  summaryRow: {
    display: "flex",
    borderBottom: "1px solid #2d3748",
  },
  summaryCard: {
    flex: 1,
    padding: "16px 20px",
    textAlign: "center",
    borderRight: "1px solid #2d3748",
    display: "flex",
    flexDirection: "column",
    gap: "2px",
  },
  summaryValue: {
    fontSize: "24px",
    fontWeight: "700",
  },
  summaryLabel: {
    fontSize: "11px",
    color: "#718096",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  matrixWrapper: {
    padding: "20px",
    overflowX: "auto",
  },
  table: {
    borderCollapse: "collapse",
    width: "100%",
    minWidth: "300px",
  },
  cornerCell: {
    padding: "10px 14px",
    backgroundColor: "#141824",
    border: "1px solid #2d3748",
    fontSize: "10px",
    color: "#4a5568",
    fontWeight: "600",
  },
  cornerText: {
    color: "#4a5568",
  },
  headerCell: {
    padding: "10px 20px",
    backgroundColor: "#1e2536",
    border: "1px solid #2d3748",
    fontSize: "12px",
    fontWeight: "700",
    color: "#a78bfa",
    textAlign: "center",
    minWidth: "70px",
  },
  rowHeader: {
    padding: "10px 16px",
    backgroundColor: "#1e2536",
    border: "1px solid #2d3748",
    fontSize: "12px",
    fontWeight: "700",
    color: "#a78bfa",
    textAlign: "center",
  },
  cell: {
    padding: "12px 20px",
    border: "1px solid #2d3748",
    textAlign: "center",
    fontSize: "16px",
    fontWeight: "700",
    transition: "all 0.15s",
  },
  cellCompatible: {
    backgroundColor: "#1a2e1a",
    color: "#48bb78",
  },
  cellIncompatible: {
    backgroundColor: "#2e1a1a",
    color: "#fc8181",
  },
  cellSame: {
    backgroundColor: "#1e2536",
    color: "#718096",
  },
  cellError: {
    backgroundColor: "#2e2a1a",
    color: "#ed8936",
  },
  cellEmpty: {
    backgroundColor: "#141824",
    color: "#4a5568",
  },
  cellIcon: {
    fontSize: "16px",
  },
  legend: {
    padding: "14px 20px",
    borderTop: "1px solid #2d3748",
    backgroundColor: "#141824",
  },
  legendTitle: {
    fontSize: "11px",
    fontWeight: "600",
    color: "#718096",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    marginBottom: "10px",
  },
  legendItems: {
    display: "flex",
    gap: "20px",
    flexWrap: "wrap",
  },
  legendItem: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  legendCell: {
    width: "28px",
    height: "28px",
    borderRadius: "6px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "13px",
    fontWeight: "700",
  },
  legendText: {
    fontSize: "12px",
    color: "#a0aec0",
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
