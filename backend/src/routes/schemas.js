const express = require("express");
const router = express.Router();
const db = require("../db");
const { requireApiKey } = require("../middleware/auth");
const { checkCompatibility } = require("../services/compatibility");

router.get("/subjects", async (req, res) => {
  const result = await db.query(
    "SELECT name, compatibility_mode, created_at FROM subjects ORDER BY created_at ASC",
  );
  res.json({ subjects: result.rows });
});

router.get("/:subject/versions", async (req, res) => {
  const { subject } = req.params;

  const subjectResult = await db.query(
    "SELECT id FROM subjects WHERE name = $1",
    [subject],
  );

  if (subjectResult.rows.length === 0) {
    return res.status(404).json({ error: "Subject not found" });
  }

  const subjectId = subjectResult.rows[0].id;

  const result = await db.query(
    "SELECT version FROM schema_versions WHERE subject_id = $1 ORDER BY version ASC",
    [subjectId],
  );

  const versions = result.rows.map((r) => r.version);
  res.json({ versions });
});

router.get("/:subject/versions/:version", async (req, res) => {
  const { subject, version } = req.params;

  const subjectResult = await db.query(
    "SELECT id FROM subjects WHERE name = $1",
    [subject],
  );

  if (subjectResult.rows.length === 0) {
    return res.status(404).json({ error: "Subject not found" });
  }

  const subjectId = subjectResult.rows[0].id;

  const result = await db.query(
    "SELECT version, schema_definition, is_deprecated, created_at FROM schema_versions WHERE subject_id = $1 AND version = $2",
    [subjectId, parseInt(version)],
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: "Version not found" });
  }

  const row = result.rows[0];

  res.json({
    subject,
    version: row.version,
    schema: row.schema_definition,
    is_deprecated: row.is_deprecated,
    created_at: row.created_at,
  });
});

router.post("/:subject", requireApiKey, async (req, res) => {
  const { subject } = req.params;
  const { schema } = req.body;

  if (!schema) {
    return res.status(400).json({ error: "Missing schema in request body" });
  }

  let subjectResult = await db.query(
    "SELECT id, compatibility_mode FROM subjects WHERE name = $1",
    [subject],
  );

  if (subjectResult.rows.length === 0) {
    const insertResult = await db.query(
      "INSERT INTO subjects (name, compatibility_mode) VALUES ($1, $2) RETURNING id, compatibility_mode",
      [subject, "BACKWARD"],
    );
    subjectResult = { rows: insertResult.rows };
  }

  const subjectId = subjectResult.rows[0].id;
  const compatibilityMode = subjectResult.rows[0].compatibility_mode;

  const latestResult = await db.query(
    "SELECT version, schema_definition FROM schema_versions WHERE subject_id = $1 AND is_deprecated = false ORDER BY version DESC LIMIT 1",
    [subjectId],
  );

  if (latestResult.rows.length > 0) {
    const latestSchema = latestResult.rows[0].schema_definition;
    const result = checkCompatibility(latestSchema, schema, compatibilityMode);

    if (!result.compatible) {
      return res.status(409).json({
        error: "Schema is not compatible",
        details: result.errors,
      });
    }
  }

  const versionResult = await db.query(
    "SELECT COALESCE(MAX(version), 0) + 1 AS next_version FROM schema_versions WHERE subject_id = $1",
    [subjectId],
  );

  const nextVersion = versionResult.rows[0].next_version;

  await db.query(
    "INSERT INTO schema_versions (subject_id, version, schema_definition) VALUES ($1, $2, $3)",
    [subjectId, nextVersion, JSON.stringify(schema)],
  );

  res.status(201).json({ subject, version: nextVersion });
});

router.post("/:subject/compatibility", requireApiKey, async (req, res) => {
  const { subject } = req.params;
  const { schema } = req.body;

  if (!schema) {
    return res.status(400).json({ error: "Missing schema in request body" });
  }

  const subjectResult = await db.query(
    "SELECT id, compatibility_mode FROM subjects WHERE name = $1",
    [subject],
  );

  if (subjectResult.rows.length === 0) {
    return res.status(404).json({ error: "Subject not found" });
  }

  const subjectId = subjectResult.rows[0].id;
  const compatibilityMode = subjectResult.rows[0].compatibility_mode;

  const latestResult = await db.query(
    "SELECT schema_definition FROM schema_versions WHERE subject_id = $1 AND is_deprecated = false ORDER BY version DESC LIMIT 1",
    [subjectId],
  );

  if (latestResult.rows.length === 0) {
    return res.json({ is_compatible: true });
  }

  const latestSchema = latestResult.rows[0].schema_definition;
  const result = checkCompatibility(latestSchema, schema, compatibilityMode);

  res.json({ is_compatible: result.compatible, details: result.errors });
});

router.delete(
  "/:subject/versions/:version",
  requireApiKey,
  async (req, res) => {
    const { subject, version } = req.params;

    const subjectResult = await db.query(
      "SELECT id FROM subjects WHERE name = $1",
      [subject],
    );

    if (subjectResult.rows.length === 0) {
      return res.status(404).json({ error: "Subject not found" });
    }

    const subjectId = subjectResult.rows[0].id;

    const versionResult = await db.query(
      "SELECT id FROM schema_versions WHERE subject_id = $1 AND version = $2",
      [subjectId, parseInt(version)],
    );

    if (versionResult.rows.length === 0) {
      return res.status(404).json({ error: "Version not found" });
    }

    await db.query(
      "UPDATE schema_versions SET is_deprecated = true WHERE subject_id = $1 AND version = $2",
      [subjectId, parseInt(version)],
    );

    res.status(204).send();
  },
);

module.exports = router;
