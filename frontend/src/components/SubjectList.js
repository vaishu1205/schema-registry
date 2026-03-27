import React from "react";

export default function SubjectList({
  subjects,
  selectedSubject,
  onSelect,
  onRefresh,
}) {
  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <div style={styles.title}>Subjects</div>
          <div style={styles.subtitle}>{subjects.length} registered</div>
        </div>
        <button onClick={onRefresh} style={styles.refreshBtn} title="Refresh">
          ↻
        </button>
      </div>

      <div style={styles.searchBox}>
        <span style={styles.searchIcon}>⌕</span>
        <input
          type="text"
          placeholder="Filter subjects..."
          style={styles.searchInput}
          onChange={(e) => {}}
        />
      </div>

      <div data-testid="subject-list" style={styles.list}>
        {subjects.length === 0 ? (
          <div style={styles.empty}>
            <div style={styles.emptyIcon}>◈</div>
            <div style={styles.emptyText}>No subjects found</div>
          </div>
        ) : (
          subjects.map((subject) => (
            <div
              key={subject.name}
              onClick={() => onSelect(subject.name)}
              style={{
                ...styles.subjectItem,
                ...(selectedSubject === subject.name
                  ? styles.subjectItemActive
                  : {}),
              }}
            >
              <div style={styles.subjectLeft}>
                <div
                  style={{
                    ...styles.subjectDot,
                    backgroundColor: getCompatibilityColor(
                      subject.compatibility_mode,
                    ),
                  }}
                />
                <div>
                  <div style={styles.subjectName}>{subject.name}</div>
                  <div style={styles.subjectMeta}>
                    {subject.compatibility_mode || "BACKWARD"}
                  </div>
                </div>
              </div>
              <div style={styles.subjectArrow}>›</div>
            </div>
          ))
        )}
      </div>

      <div style={styles.footer}>
        <div style={styles.legend}>
          <div style={styles.legendItem}>
            <div style={{ ...styles.legendDot, backgroundColor: "#48bb78" }} />
            BACKWARD
          </div>
          <div style={styles.legendItem}>
            <div style={{ ...styles.legendDot, backgroundColor: "#ed8936" }} />
            FORWARD
          </div>
          <div style={styles.legendItem}>
            <div style={{ ...styles.legendDot, backgroundColor: "#a78bfa" }} />
            FULL
          </div>
        </div>
      </div>
    </div>
  );
}

function getCompatibilityColor(mode) {
  switch (mode) {
    case "BACKWARD":
      return "#48bb78";
    case "FORWARD":
      return "#ed8936";
    case "FULL":
      return "#a78bfa";
    case "NONE":
      return "#718096";
    default:
      return "#48bb78";
  }
}

const styles = {
  container: {
    backgroundColor: "#1a1f2e",
    borderRadius: "12px",
    border: "1px solid #2d3748",
    overflow: "hidden",
    position: "sticky",
    top: "20px",
  },
  header: {
    padding: "16px 18px",
    borderBottom: "1px solid #2d3748",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontSize: "14px",
    fontWeight: "700",
    color: "#f7fafc",
    letterSpacing: "-0.2px",
  },
  subtitle: {
    fontSize: "11px",
    color: "#718096",
    marginTop: "2px",
  },
  refreshBtn: {
    background: "#2d3748",
    border: "none",
    borderRadius: "6px",
    color: "#a0aec0",
    width: "30px",
    height: "30px",
    cursor: "pointer",
    fontSize: "16px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  searchBox: {
    padding: "10px 12px",
    borderBottom: "1px solid #2d3748",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    backgroundColor: "#141824",
  },
  searchIcon: {
    color: "#4a5568",
    fontSize: "16px",
  },
  searchInput: {
    background: "none",
    border: "none",
    outline: "none",
    color: "#e2e8f0",
    fontSize: "13px",
    width: "100%",
    "::placeholder": { color: "#4a5568" },
  },
  list: {
    maxHeight: "500px",
    overflowY: "auto",
  },
  empty: {
    padding: "40px 20px",
    textAlign: "center",
  },
  emptyIcon: {
    fontSize: "28px",
    color: "#4a5568",
    marginBottom: "8px",
  },
  emptyText: {
    color: "#4a5568",
    fontSize: "13px",
  },
  subjectItem: {
    padding: "12px 16px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottom: "1px solid #1e2536",
    transition: "background 0.15s",
  },
  subjectItemActive: {
    backgroundColor: "#1e2a4a",
    borderLeft: "3px solid #a78bfa",
  },
  subjectLeft: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  subjectDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    flexShrink: 0,
  },
  subjectName: {
    fontSize: "13px",
    fontWeight: "600",
    color: "#e2e8f0",
  },
  subjectMeta: {
    fontSize: "11px",
    color: "#718096",
    marginTop: "2px",
  },
  subjectArrow: {
    color: "#4a5568",
    fontSize: "18px",
  },
  footer: {
    padding: "10px 16px",
    borderTop: "1px solid #2d3748",
    backgroundColor: "#141824",
  },
  legend: {
    display: "flex",
    gap: "12px",
    flexWrap: "wrap",
  },
  legendItem: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
    fontSize: "10px",
    color: "#718096",
  },
  legendDot: {
    width: "6px",
    height: "6px",
    borderRadius: "50%",
  },
};
