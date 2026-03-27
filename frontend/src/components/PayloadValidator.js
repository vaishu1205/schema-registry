import React, { useState } from "react";
import { validatePayload } from "../api";

export default function PayloadValidator({ subjects }) {
  const [selectedSubject, setSelectedSubject] = useState("");
  const [payload, setPayload] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [jsonError, setJsonError] = useState(null);

  const handlePayloadChange = (value) => {
    setPayload(value);
    setJsonError(null);
    try {
      if (value.trim()) JSON.parse(value);
    } catch (err) {
      setJsonError("Invalid JSON syntax");
    }
  };

  const handleValidate = async () => {
    if (!selectedSubject) return;
    if (!payload.trim()) return;

    let parsed;
    try {
      parsed = JSON.parse(payload);
    } catch (err) {
      setJsonError("Invalid JSON - please fix before validating");
      return;
    }

    try {
      setLoading(true);
      setResult(null);
      const res = await validatePayload(selectedSubject, parsed);
      setResult({ status: "valid", data: res.data });
    } catch (err) {
      if (err.response && err.response.status === 400) {
        setResult({ status: "invalid", data: err.response.data });
      } else if (err.response && err.response.status === 404) {
        setResult({ status: "error", message: "Subject or schema not found" });
      } else {
        setResult({
          status: "error",
          message: "Failed to connect to validation service",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setPayload("");
    setResult(null);
    setJsonError(null);
  };

  const loadExample = () => {
    if (!selectedSubject) return;
    const subject = subjects.find((s) => s.name === selectedSubject);
    if (!subject) return;

    const examples = {
      "user-profile": JSON.stringify(
        { id: "usr_123", name: "John Doe", email: "john@example.com" },
        null,
        2,
      ),
      "order-event": JSON.stringify(
        {
          orderId: "ord_456",
          userId: "usr_123",
          amount: 99.99,
          status: "pending",
        },
        null,
        2,
      ),
    };

    setPayload(
      examples[selectedSubject] ||
        JSON.stringify({ id: "example_id" }, null, 2),
    );
    setResult(null);
    setJsonError(null);
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <div style={styles.title}>Payload Validator</div>
          <div style={styles.subtitle}>
            Validate a JSON payload against a subject schema
          </div>
        </div>
      </div>

      <div style={styles.controls}>
        <div style={styles.controlGroup}>
          <label style={styles.label}>Subject</label>
          <select
            style={styles.select}
            value={selectedSubject}
            onChange={(e) => {
              setSelectedSubject(e.target.value);
              setResult(null);
            }}
          >
            <option value="">Select a subject...</option>
            {subjects.map((s) => (
              <option key={s.name} value={s.name}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div style={styles.btnGroup}>
          <button
            onClick={loadExample}
            disabled={!selectedSubject}
            style={{
              ...styles.exampleBtn,
              ...(!selectedSubject ? styles.btnDisabled : {}),
            }}
          >
            Load Example
          </button>
          <button onClick={handleClear} style={styles.clearBtn}>
            Clear
          </button>
        </div>
      </div>

      <div style={styles.body}>
        <div style={styles.inputSection}>
          <div style={styles.sectionHeader}>
            <span style={styles.sectionTitle}>JSON Payload</span>
            {jsonError && (
              <span style={styles.jsonErrorBadge}>{jsonError}</span>
            )}
          </div>
          <textarea
            data-testid="payload-validator-input"
            value={payload}
            onChange={(e) => handlePayloadChange(e.target.value)}
            placeholder={'{\n  "id": "example_123",\n  "name": "John Doe"\n}'}
            style={{
              ...styles.textarea,
              ...(jsonError ? styles.textareaError : {}),
            }}
            spellCheck={false}
          />
          <button
            onClick={handleValidate}
            disabled={
              !selectedSubject || !payload.trim() || !!jsonError || loading
            }
            style={{
              ...styles.validateBtn,
              ...(!selectedSubject || !payload.trim() || !!jsonError || loading
                ? styles.validateBtnDisabled
                : {}),
            }}
          >
            {loading ? (
              <span style={styles.btnLoading}>
                <span style={styles.spinnerSmall} />
                Validating...
              </span>
            ) : (
              "Validate Payload"
            )}
          </button>
        </div>

        <div style={styles.outputSection}>
          <div style={styles.sectionHeader}>
            <span style={styles.sectionTitle}>Validation Result</span>
            {result && (
              <span
                style={{
                  ...styles.statusBadge,
                  ...(result.status === "valid"
                    ? styles.statusValid
                    : styles.statusInvalid),
                }}
              >
                {result.status === "valid"
                  ? "✓ Valid"
                  : result.status === "invalid"
                    ? "✗ Invalid"
                    : "⚠ Error"}
              </span>
            )}
          </div>

          <div
            data-testid="payload-validator-output"
            style={{
              ...styles.outputBox,
              ...(result?.status === "valid" ? styles.outputBoxValid : {}),
              ...(result?.status === "invalid" ? styles.outputBoxInvalid : {}),
              ...(result?.status === "error" ? styles.outputBoxError : {}),
            }}
          >
            {!result && !loading && (
              <div style={styles.outputEmpty}>
                <div style={styles.outputEmptyIcon}>✓</div>
                <div style={styles.outputEmptyText}>
                  Validation results will appear here
                </div>
              </div>
            )}

            {loading && (
              <div style={styles.outputEmpty}>
                <div style={styles.spinnerMedium} />
                <div style={styles.outputEmptyText}>Validating payload...</div>
              </div>
            )}

            {result && result.status === "valid" && (
              <div style={styles.validResult}>
                <div style={styles.validIcon}>✓</div>
                <div style={styles.validTitle}>Payload is Valid</div>
                <div style={styles.validText}>
                  The payload conforms to the latest schema for{" "}
                  <strong style={{ color: "#a78bfa" }}>
                    {selectedSubject}
                  </strong>
                </div>
              </div>
            )}

            {result && result.status === "invalid" && (
              <div style={styles.invalidResult}>
                <div style={styles.invalidHeader}>
                  <div style={styles.invalidIcon}>✗</div>
                  <div>
                    <div style={styles.invalidTitle}>Payload is Invalid</div>
                    <div style={styles.invalidSubtitle}>
                      {result.data.errors?.length || 0} validation error
                      {result.data.errors?.length !== 1 ? "s" : ""} found
                    </div>
                  </div>
                </div>
                <div style={styles.errorList}>
                  {result.data.errors?.map((err, i) => (
                    <div key={i} style={styles.errorItem}>
                      <div style={styles.errorField}>
                        <span style={styles.errorFieldLabel}>Field</span>
                        <span style={styles.errorFieldValue}>
                          {err.field || "root"}
                        </span>
                      </div>
                      <div style={styles.errorMessage}>{err.message}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result && result.status === "error" && (
              <div style={styles.errorResult}>
                <div style={styles.errorResultIcon}>⚠</div>
                <div style={styles.errorResultText}>{result.message}</div>
              </div>
            )}
          </div>
        </div>
      </div>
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
    padding: "14px 20px",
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
  btnGroup: {
    display: "flex",
    gap: "8px",
    alignItems: "center",
  },
  exampleBtn: {
    backgroundColor: "#1a2744",
    border: "1px solid #2d4a7a",
    borderRadius: "7px",
    color: "#63b3ed",
    padding: "8px 16px",
    fontSize: "13px",
    fontWeight: "500",
    cursor: "pointer",
  },
  clearBtn: {
    backgroundColor: "#2d3748",
    border: "1px solid #4a5568",
    borderRadius: "7px",
    color: "#a0aec0",
    padding: "8px 16px",
    fontSize: "13px",
    fontWeight: "500",
    cursor: "pointer",
  },
  btnDisabled: {
    opacity: "0.4",
    cursor: "not-allowed",
  },
  body: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "0",
    minHeight: "400px",
  },
  inputSection: {
    padding: "20px",
    borderRight: "1px solid #2d3748",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  outputSection: {
    padding: "20px",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  sectionHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    fontSize: "11px",
    fontWeight: "600",
    color: "#718096",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  jsonErrorBadge: {
    backgroundColor: "#2d1b1b",
    border: "1px solid #742a2a",
    borderRadius: "4px",
    padding: "2px 8px",
    fontSize: "11px",
    color: "#fc8181",
  },
  textarea: {
    flex: 1,
    minHeight: "280px",
    backgroundColor: "#0d1117",
    border: "1px solid #2d3748",
    borderRadius: "8px",
    color: "#a8d8ea",
    padding: "14px",
    fontSize: "12px",
    fontFamily: "'Fira Code', 'Cascadia Code', 'Consolas', monospace",
    lineHeight: "1.6",
    resize: "vertical",
    outline: "none",
  },
  textareaError: {
    borderColor: "#742a2a",
  },
  validateBtn: {
    backgroundColor: "#553c9a",
    border: "1px solid #a78bfa",
    borderRadius: "8px",
    color: "#e9d8fd",
    padding: "10px 20px",
    fontSize: "13px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.2s",
  },
  validateBtnDisabled: {
    backgroundColor: "#2d3748",
    borderColor: "#4a5568",
    color: "#718096",
    cursor: "not-allowed",
  },
  btnLoading: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    justifyContent: "center",
  },
  spinnerSmall: {
    width: "14px",
    height: "14px",
    border: "2px solid #4a5568",
    borderTop: "2px solid #a78bfa",
    borderRadius: "50%",
    display: "inline-block",
    animation: "spin 0.8s linear infinite",
  },
  spinnerMedium: {
    width: "28px",
    height: "28px",
    border: "3px solid #2d3748",
    borderTop: "3px solid #a78bfa",
    borderRadius: "50%",
    animation: "spin 0.8s linear infinite",
    marginBottom: "12px",
  },
  statusBadge: {
    borderRadius: "4px",
    padding: "2px 10px",
    fontSize: "12px",
    fontWeight: "700",
  },
  statusValid: {
    backgroundColor: "#1a2e1a",
    border: "1px solid #276227",
    color: "#68d391",
  },
  statusInvalid: {
    backgroundColor: "#2e1a1a",
    border: "1px solid #742a2a",
    color: "#fc8181",
  },
  outputBox: {
    flex: 1,
    minHeight: "280px",
    backgroundColor: "#0d1117",
    border: "1px solid #2d3748",
    borderRadius: "8px",
    padding: "16px",
    display: "flex",
    flexDirection: "column",
  },
  outputBoxValid: {
    borderColor: "#276227",
    backgroundColor: "#0d1a0d",
  },
  outputBoxInvalid: {
    borderColor: "#742a2a",
    backgroundColor: "#1a0d0d",
  },
  outputBoxError: {
    borderColor: "#744a2a",
    backgroundColor: "#1a110d",
  },
  outputEmpty: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "12px",
  },
  outputEmptyIcon: {
    fontSize: "32px",
    color: "#2d3748",
  },
  outputEmptyText: {
    color: "#4a5568",
    fontSize: "13px",
  },
  validResult: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
    gap: "10px",
    textAlign: "center",
  },
  validIcon: {
    fontSize: "48px",
    color: "#48bb78",
  },
  validTitle: {
    fontSize: "18px",
    fontWeight: "700",
    color: "#68d391",
  },
  validText: {
    fontSize: "13px",
    color: "#718096",
    lineHeight: "1.6",
  },
  invalidResult: {
    display: "flex",
    flexDirection: "column",
    gap: "14px",
  },
  invalidHeader: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  invalidIcon: {
    fontSize: "28px",
    color: "#fc8181",
  },
  invalidTitle: {
    fontSize: "15px",
    fontWeight: "700",
    color: "#fc8181",
  },
  invalidSubtitle: {
    fontSize: "12px",
    color: "#718096",
    marginTop: "2px",
  },
  errorList: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  errorItem: {
    backgroundColor: "#2e1a1a",
    border: "1px solid #742a2a",
    borderRadius: "7px",
    padding: "10px 14px",
  },
  errorField: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginBottom: "4px",
  },
  errorFieldLabel: {
    fontSize: "10px",
    fontWeight: "600",
    color: "#718096",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  errorFieldValue: {
    fontSize: "12px",
    fontWeight: "600",
    color: "#fc8181",
    fontFamily: "monospace",
  },
  errorMessage: {
    fontSize: "12px",
    color: "#feb2b2",
  },
  errorResult: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
    gap: "10px",
    textAlign: "center",
  },
  errorResultIcon: {
    fontSize: "32px",
    color: "#ed8936",
  },
  errorResultText: {
    color: "#ed8936",
    fontSize: "13px",
  },
};
