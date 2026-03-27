const express = require("express");
const router = express.Router();
const Ajv = require("ajv");
const addFormats = require("ajv-formats");
const db = require("../db");

const ajv = new Ajv({ allErrors: true });
addFormats(ajv);

router.post("/:subject", async (req, res) => {
  const { subject } = req.params;
  const payload = req.body;

  const subjectResult = await db.query(
    "SELECT id FROM subjects WHERE name = $1",
    [subject],
  );

  if (subjectResult.rows.length === 0) {
    return res.status(404).json({ error: "Schema subject not found" });
  }

  const subjectId = subjectResult.rows[0].id;

  const latestResult = await db.query(
    "SELECT schema_definition FROM schema_versions WHERE subject_id = $1 AND is_deprecated = false ORDER BY version DESC LIMIT 1",
    [subjectId],
  );

  if (latestResult.rows.length === 0) {
    return res
      .status(404)
      .json({ error: "No active schema version found for subject" });
  }

  const schemaDef = latestResult.rows[0].schema_definition;

  const validate = ajv.compile(schemaDef);
  const valid = validate(payload);

  if (!valid) {
    const errors = validate.errors.map((err) => ({
      field: err.instancePath
        ? err.instancePath.replace(/^\//, "").replace(/\//g, ".")
        : err.params?.missingProperty || "root",
      message: err.message,
    }));

    return res.status(400).json({
      status: "invalid",
      errors,
    });
  }

  res.status(200).json({ status: "valid" });
});

module.exports = router;
