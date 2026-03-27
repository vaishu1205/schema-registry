import React, { useState, useEffect } from "react";
import { getVersions, getSchema } from "../api";

export default function SchemaViewer({ subject }) {
  const [versions, setVersions] = useState([]);
  const [selectedVersion, setSelectedVersion] = useState(null);
  const [schemaData, setSchemaData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (subject) {
      fetchVersions();
      setSelectedVersion(null);
      setSchemaData(null);
    }
  }, [subject]);

  const fetchVersions = async () => {
    try {
      const res = await getVersions(subject);
      setVersions(res.data.versions || []);
    } catch (err) {
      setVersions([]);
    }
  };

  const fetchSchema = async (version) => {
    try {
      setLoading(true);
      const res = await getSchema(subject, version);
      setSchemaData(res.data);
      setSelectedVersion(version);
    } catch (err) {
      setSchemaData(null);
    } finally {
      setLoading(false);
    }
  };

  if (!subject) {
    return (
      <div style={styles.empty}>
        <div style={styles.emptyIcon}>◈</div>
        <div style={styles.emptyTitle}>No Subject Selected</div>
        <div style={styles.emptyText}>
          Select a subject from the list to view its schema versions
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <div style={styles.title}>{subject}</div>
          <div style={styles.subtitle}>
            {versions.length} version{versions.length !== 1 ? "s" : ""}{" "}
            available
          </div>
        </div>
        <div style={styles.versionTabs}>
          {versions.map((v) => (
            <button
              key={v}
              onClick={() => fetchSchema(v)}
              style={{
                ...styles.versionBtn,
                ...(selectedVersion === v ? styles.versionBtnActive : {}),
              }}
            >
              v{v}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div style={styles.loadingRow}>
          <div style={styles.spinner} />
          <span style={styles.loadingText}>Loading schema...</span>
        </div>
      )}

      {schemaData && !loading && (
        <div style={styles.schemaBody}>
          <div style={styles.metaRow}>
            <div style={styles.metaBadge}>Version {schemaData.version}</div>
            {schemaData.is_deprecated && (
              <div style={styles.deprecatedBadge}>Deprecated</div>
            )}
            <div style={styles.metaDate}>
              {schemaData.created_at
                ? new Date(schemaData.created_at).toLocaleString()
                : ""}
            </div>
          </div>

          <div style={styles.schemaSection}>
            <div style={styles.sectionHeader}>
              <span style={styles.sectionTitle}>Schema Definition</span>
              <button
                onClick={() =>
                  navigator.clipboard.writeText(
                    JSON.stringify(schemaData.schema, null, 2),
                  )
                }
                style={styles.copyBtn}
              >
                Copy
              </button>
            </div>
            <pre style={styles.codeBlock}>
              {JSON.stringify(schemaData.schema, null, 2)}
            </pre>
          </div>

          {schemaData.schema && schemaData.schema.properties && (
            <div style={styles.schemaSection}>
              <div style={styles.sectionHeader}>
                <span style={styles.sectionTitle}>Fields Overview</span>
              </div>
              <div style={styles.fieldsTable}>
                <div style={styles.tableHeader}>
                  <span>Field</span>
                  <span>Type</span>
                  <span>Required</span>
                </div>
                {Object.entries(schemaData.schema.properties).map(
                  ([field, def]) => (
                    <div key={field} style={styles.tableRow}>
                      <span style={styles.fieldName}>{field}</span>
                      <span style={styles.fieldType}>{def.type || "any"}</span>
                      <span style={styles.fieldRequired}>
                        {schemaData.schema.required &&
                        schemaData.schema.required.includes(field) ? (
                          <span style={styles.requiredBadge}>Required</span>
                        ) : (
                          <span style={styles.optionalBadge}>Optional</span>
                        )}
                      </span>
                    </div>
                  ),
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {!schemaData && !loading && (
        <div style={styles.selectVersion}>
          <div style={styles.selectVersionIcon}>⊕</div>
          <div style={styles.selectVersionText}>
            Select a version above to view the schema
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
  empty: {
    backgroundColor: "#1a1f2e",
    borderRadius: "12px",
    border: "1px solid #2d3748",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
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
    maxWidth: "300px",
    lineHeight: "1.6",
  },
  header: {
    padding: "18px 20px",
    borderBottom: "1px solid #2d3748",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: "12px",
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
  versionTabs: {
    display: "flex",
    gap: "6px",
    flexWrap: "wrap",
  },
  versionBtn: {
    padding: "6px 14px",
    backgroundColor: "#2d3748",
    border: "1px solid #4a5568",
    borderRadius: "6px",
    color: "#a0aec0",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: "600",
    transition: "all 0.15s",
  },
  versionBtnActive: {
    backgroundColor: "#553c9a",
    borderColor: "#a78bfa",
    color: "#e9d8fd",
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
  schemaBody: {
    padding: "20px",
  },
  metaRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginBottom: "16px",
    flexWrap: "wrap",
  },
  metaBadge: {
    backgroundColor: "#2d3748",
    border: "1px solid #4a5568",
    borderRadius: "6px",
    padding: "4px 10px",
    fontSize: "12px",
    color: "#a78bfa",
    fontWeight: "600",
  },
  deprecatedBadge: {
    backgroundColor: "#2d1b1b",
    border: "1px solid #742a2a",
    borderRadius: "6px",
    padding: "4px 10px",
    fontSize: "12px",
    color: "#fc8181",
    fontWeight: "600",
  },
  metaDate: {
    fontSize: "12px",
    color: "#718096",
    marginLeft: "auto",
  },
  schemaSection: {
    marginBottom: "20px",
  },
  sectionHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "10px",
  },
  sectionTitle: {
    fontSize: "12px",
    fontWeight: "600",
    color: "#718096",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  copyBtn: {
    backgroundColor: "#2d3748",
    border: "1px solid #4a5568",
    borderRadius: "5px",
    color: "#a0aec0",
    padding: "4px 10px",
    fontSize: "11px",
    cursor: "pointer",
    fontWeight: "500",
  },
  codeBlock: {
    backgroundColor: "#0d1117",
    border: "1px solid #2d3748",
    borderRadius: "8px",
    padding: "16px",
    fontSize: "12px",
    color: "#a8d8ea",
    overflowX: "auto",
    lineHeight: "1.6",
    fontFamily: "'Fira Code', 'Cascadia Code', 'Consolas', monospace",
  },
  fieldsTable: {
    backgroundColor: "#141824",
    borderRadius: "8px",
    border: "1px solid #2d3748",
    overflow: "hidden",
  },
  tableHeader: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr 1fr",
    padding: "10px 16px",
    backgroundColor: "#1e2536",
    fontSize: "11px",
    fontWeight: "600",
    color: "#718096",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  tableRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr 1fr",
    padding: "10px 16px",
    borderTop: "1px solid #2d3748",
    fontSize: "13px",
    alignItems: "center",
  },
  fieldName: {
    color: "#e2e8f0",
    fontWeight: "500",
    fontFamily: "monospace",
  },
  fieldType: {
    color: "#63b3ed",
    fontSize: "12px",
  },
  fieldRequired: {},
  requiredBadge: {
    backgroundColor: "#1a2744",
    border: "1px solid #2d4a7a",
    borderRadius: "4px",
    padding: "2px 8px",
    fontSize: "11px",
    color: "#63b3ed",
    fontWeight: "600",
  },
  optionalBadge: {
    backgroundColor: "#1a2a1a",
    border: "1px solid #276227",
    borderRadius: "4px",
    padding: "2px 8px",
    fontSize: "11px",
    color: "#68d391",
    fontWeight: "600",
  },
  selectVersion: {
    padding: "60px 40px",
    textAlign: "center",
  },
  selectVersionIcon: {
    fontSize: "32px",
    color: "#2d3748",
    marginBottom: "12px",
  },
  selectVersionText: {
    color: "#4a5568",
    fontSize: "13px",
  },
};
