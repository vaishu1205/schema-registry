import React, { useState, useEffect } from "react";
import SubjectList from "./components/SubjectList";
import SchemaViewer from "./components/SchemaViewer";
import VersionDiff from "./components/VersionDiff";
import CompatibilityMatrix from "./components/CompatibilityMatrix";
import PayloadValidator from "./components/PayloadValidator";
import { getSubjects } from "./api";

export default function App() {
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [activeTab, setActiveTab] = useState("browser");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    try {
      setLoading(true);
      const res = await getSubjects();
      setSubjects(res.data.subjects || []);
    } catch (err) {
      setError("Failed to connect to Schema Registry API");
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: "browser", label: "Schema Browser", icon: "❐" },
    { id: "diff", label: "Version Diff", icon: "⊕" },
    { id: "matrix", label: "Compatibility Matrix", icon: "⊞" },
    { id: "validator", label: "Payload Validator", icon: "✓" },
  ];

  return (
    <div style={styles.app}>
      <header style={styles.header}>
        <div style={styles.headerInner}>
          <div style={styles.logo}>
            <div style={styles.logoIcon}>SR</div>
            <div>
              <div style={styles.logoTitle}>Schema Registry</div>
              <div style={styles.logoSubtitle}>Data Contract Management</div>
            </div>
          </div>
          <div style={styles.headerStats}>
            <div style={styles.stat}>
              <span style={styles.statValue}>{subjects.length}</span>
              <span style={styles.statLabel}>Subjects</span>
            </div>
            <div style={styles.statDivider} />
            <div style={styles.stat}>
              <span style={styles.statValue}>
                {subjects.reduce((a, s) => a + (s.version_count || 0), 0)}
              </span>
              <span style={styles.statLabel}>Schemas</span>
            </div>
            <div style={styles.headerBadge}>
              <span style={styles.badgeDot} />
              API Connected
            </div>
          </div>
        </div>
      </header>

      <div style={styles.nav}>
        <div style={styles.navInner}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                ...styles.navTab,
                ...(activeTab === tab.id ? styles.navTabActive : {}),
              }}
            >
              <span style={styles.tabIcon}>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <main style={styles.main}>
        {error && (
          <div style={styles.errorBanner}>
            <span>⚠ {error}</span>
            <button onClick={fetchSubjects} style={styles.retryBtn}>
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div style={styles.loadingWrapper}>
            <div style={styles.spinner} />
            <p style={styles.loadingText}>Connecting to Schema Registry...</p>
          </div>
        ) : (
          <div style={styles.content}>
            {activeTab === "browser" && (
              <div style={styles.browserLayout}>
                <SubjectList
                  subjects={subjects}
                  selectedSubject={selectedSubject}
                  onSelect={setSelectedSubject}
                  onRefresh={fetchSubjects}
                />
                <SchemaViewer subject={selectedSubject} />
              </div>
            )}
            {activeTab === "diff" && <VersionDiff subjects={subjects} />}
            {activeTab === "matrix" && (
              <CompatibilityMatrix subjects={subjects} />
            )}
            {activeTab === "validator" && (
              <PayloadValidator subjects={subjects} />
            )}
          </div>
        )}
      </main>
    </div>
  );
}

const styles = {
  app: {
    minHeight: "100vh",
    backgroundColor: "#0f1117",
    color: "#e2e8f0",
    fontFamily:
      "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  header: {
    background: "linear-gradient(135deg, #1a1f2e 0%, #16213e 100%)",
    borderBottom: "1px solid #2d3748",
    padding: "0 2rem",
  },
  headerInner: {
    maxWidth: "1400px",
    margin: "0 auto",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    height: "72px",
  },
  logo: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
  },
  logoIcon: {
    width: "42px",
    height: "42px",
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "14px",
    fontWeight: "800",
    color: "#fff",
    letterSpacing: "0.5px",
  },
  logoTitle: {
    fontSize: "18px",
    fontWeight: "700",
    color: "#f7fafc",
    letterSpacing: "-0.3px",
  },
  logoSubtitle: {
    fontSize: "12px",
    color: "#718096",
    marginTop: "1px",
  },
  headerStats: {
    display: "flex",
    alignItems: "center",
    gap: "20px",
  },
  stat: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
  statValue: {
    fontSize: "20px",
    fontWeight: "700",
    color: "#a78bfa",
    lineHeight: "1",
  },
  statLabel: {
    fontSize: "11px",
    color: "#718096",
    marginTop: "2px",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  statDivider: {
    width: "1px",
    height: "30px",
    backgroundColor: "#2d3748",
  },
  headerBadge: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    backgroundColor: "#1a2744",
    border: "1px solid #2d4a7a",
    borderRadius: "20px",
    padding: "6px 14px",
    fontSize: "12px",
    color: "#63b3ed",
    fontWeight: "500",
  },
  badgeDot: {
    width: "7px",
    height: "7px",
    borderRadius: "50%",
    backgroundColor: "#48bb78",
    display: "inline-block",
    boxShadow: "0 0 6px #48bb78",
  },
  nav: {
    backgroundColor: "#141824",
    borderBottom: "1px solid #2d3748",
    padding: "0 2rem",
  },
  navInner: {
    maxWidth: "1400px",
    margin: "0 auto",
    display: "flex",
    gap: "4px",
  },
  navTab: {
    padding: "14px 20px",
    background: "none",
    border: "none",
    color: "#718096",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: "500",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    borderBottom: "2px solid transparent",
    transition: "all 0.2s",
    letterSpacing: "0.2px",
  },
  navTabActive: {
    color: "#a78bfa",
    borderBottom: "2px solid #a78bfa",
  },
  tabIcon: {
    fontSize: "15px",
  },
  main: {
    maxWidth: "1400px",
    margin: "0 auto",
    padding: "2rem",
  },
  errorBanner: {
    backgroundColor: "#2d1b1b",
    border: "1px solid #742a2a",
    borderRadius: "8px",
    padding: "12px 16px",
    marginBottom: "20px",
    color: "#fc8181",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    fontSize: "13px",
  },
  retryBtn: {
    backgroundColor: "#742a2a",
    color: "#fc8181",
    border: "none",
    borderRadius: "6px",
    padding: "6px 14px",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: "600",
  },
  loadingWrapper: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    height: "400px",
    gap: "16px",
  },
  spinner: {
    width: "40px",
    height: "40px",
    border: "3px solid #2d3748",
    borderTop: "3px solid #a78bfa",
    borderRadius: "50%",
    animation: "spin 0.8s linear infinite",
  },
  loadingText: {
    color: "#718096",
    fontSize: "14px",
  },
  content: {
    width: "100%",
  },
  browserLayout: {
    display: "grid",
    gridTemplateColumns: "300px 1fr",
    gap: "20px",
    alignItems: "start",
  },
};
