function flattenSchema(schema, prefix = "") {
  const fields = {};

  if (!schema || !schema.properties) {
    return fields;
  }

  const required = schema.required || [];

  for (const [key, value] of Object.entries(schema.properties)) {
    const fullPath = prefix ? `${prefix}.${key}` : key;

    fields[fullPath] = {
      type: value.type || "any",
      isRequired: required.includes(key),
      hasDefault: value.default !== undefined,
      format: value.format || null,
    };

    if (value.type === "object" && value.properties) {
      const nested = flattenSchema(value, fullPath);
      Object.assign(fields, nested);
    }

    if (value.type === "array" && value.items) {
      const itemFields = flattenSchema(value.items, `${fullPath}[]`);
      Object.assign(fields, itemFields);
    }
  }

  return fields;
}

function isTypeCompatible(oldType, newType) {
  if (oldType === newType) return true;

  const numericUpcast = {
    integer: ["number", "integer"],
    number: ["number"],
  };

  if (numericUpcast[oldType]) {
    return numericUpcast[oldType].includes(newType);
  }

  return false;
}

function isBackwardCompatible(oldSchema, newSchema) {
  const oldFields = flattenSchema(oldSchema);
  const newFields = flattenSchema(newSchema);
  const errors = [];

  for (const [field, oldMeta] of Object.entries(oldFields)) {
    if (!(field in newFields)) {
      errors.push(
        `Field '${field}' was removed. Backward compatibility requires all old fields to exist in the new schema.`,
      );
      continue;
    }

    const newMeta = newFields[field];

    if (!isTypeCompatible(oldMeta.type, newMeta.type)) {
      errors.push(
        `Field '${field}' type changed from '${oldMeta.type}' to '${newMeta.type}'. This is not a compatible type change.`,
      );
    }
  }

  for (const [field, newMeta] of Object.entries(newFields)) {
    if (!(field in oldFields)) {
      if (newMeta.isRequired && !newMeta.hasDefault) {
        errors.push(
          `New field '${field}' is required without a default value. Backward compatibility requires new fields to be optional or have a default.`,
        );
      }
    }
  }

  return { compatible: errors.length === 0, errors };
}

function isForwardCompatible(oldSchema, newSchema) {
  const oldFields = flattenSchema(oldSchema);
  const newFields = flattenSchema(newSchema);
  const errors = [];

  for (const [field, newMeta] of Object.entries(newFields)) {
    if (!(field in oldFields)) {
      if (!newMeta.hasDefault) {
        errors.push(
          `New field '${field}' has no default value. Forward compatibility requires new fields to have defaults so old consumers can process new data.`,
        );
      }
    }
  }

  for (const [field, oldMeta] of Object.entries(oldFields)) {
    if (field in newFields) {
      const newMeta = newFields[field];
      if (!isTypeCompatible(oldMeta.type, newMeta.type)) {
        errors.push(
          `Field '${field}' type changed from '${oldMeta.type}' to '${newMeta.type}'. This is not a compatible type change.`,
        );
      }
    }
  }

  return { compatible: errors.length === 0, errors };
}

function isFullCompatible(oldSchema, newSchema) {
  const backward = isBackwardCompatible(oldSchema, newSchema);
  const forward = isForwardCompatible(oldSchema, newSchema);

  const errors = [...backward.errors, ...forward.errors];

  return { compatible: errors.length === 0, errors };
}

function checkCompatibility(oldSchema, newSchema, mode) {
  switch (mode) {
    case "BACKWARD":
      return isBackwardCompatible(oldSchema, newSchema);
    case "FORWARD":
      return isForwardCompatible(oldSchema, newSchema);
    case "FULL":
      return isFullCompatible(oldSchema, newSchema);
    case "NONE":
      return { compatible: true, errors: [] };
    default:
      return isBackwardCompatible(oldSchema, newSchema);
  }
}

module.exports = {
  checkCompatibility,
  isBackwardCompatible,
  isForwardCompatible,
  isFullCompatible,
};
