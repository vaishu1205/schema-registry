CREATE TABLE IF NOT EXISTS subjects (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) UNIQUE NOT NULL,
    compatibility_mode VARCHAR(10) NOT NULL DEFAULT 'BACKWARD',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS schema_versions (
    id SERIAL PRIMARY KEY,
    subject_id INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
    version INTEGER NOT NULL,
    schema_definition JSONB NOT NULL,
    is_deprecated BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(subject_id, version)
);

INSERT INTO subjects (name, compatibility_mode) VALUES
    ('user-profile', 'BACKWARD'),
    ('order-event', 'BACKWARD')
ON CONFLICT (name) DO NOTHING;

INSERT INTO schema_versions (subject_id, version, schema_definition)
VALUES (
    (SELECT id FROM subjects WHERE name = 'user-profile'),
    1,
    '{
        "type": "object",
        "properties": {
            "id": {"type": "string"},
            "name": {"type": "string"}
        },
        "required": ["id"]
    }'::jsonb
)
ON CONFLICT (subject_id, version) DO NOTHING;

INSERT INTO schema_versions (subject_id, version, schema_definition)
VALUES (
    (SELECT id FROM subjects WHERE name = 'user-profile'),
    2,
    '{
        "type": "object",
        "properties": {
            "id": {"type": "string"},
            "name": {"type": "string"},
            "email": {"type": "string"}
        },
        "required": ["id"]
    }'::jsonb
)
ON CONFLICT (subject_id, version) DO NOTHING;

INSERT INTO schema_versions (subject_id, version, schema_definition)
VALUES (
    (SELECT id FROM subjects WHERE name = 'order-event'),
    1,
    '{
        "type": "object",
        "properties": {
            "orderId": {"type": "string"},
            "userId": {"type": "string"},
            "amount": {"type": "number"},
            "status": {"type": "string"}
        },
        "required": ["orderId", "userId", "amount"]
    }'::jsonb
)
ON CONFLICT (subject_id, version) DO NOTHING;