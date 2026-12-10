// A very small JSON Schema checker: just the parts PagePlay's schemas use.
// Supports type, required, properties, additionalProperties: false, items,
// minItems, maxItems, minimum, maximum, enum, anyOf, oneOf and { "$ref": "item" }.

function typeOf(value) {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  if (Number.isInteger(value)) return "integer";
  return typeof value;
}

function matchesType(value, wanted) {
  const actual = typeOf(value);
  return actual === wanted || (wanted === "number" && actual === "integer");
}

// Returns a list of problems (empty when the value fits the schema).
// `checkItem(value, path)` is called wherever the schema says { "$ref": "item" }.
export function check(value, schema, path, checkItem) {
  if (schema.$ref === "item") return checkItem(value, path);

  if (schema.anyOf) {
    const fits = schema.anyOf.some((option) => check(value, option, path, checkItem).length === 0);
    return fits ? [] : [`${path}: does not fit any allowed form`];
  }

  if (schema.oneOf) {
    const fits = schema.oneOf.filter((option) => check(value, option, path, checkItem).length === 0).length;
    if (fits !== 1) return [`${path}: should fit exactly one allowed form, fits ${fits}`];
  }

  const problems = [];
  if (schema.type) {
    const allowed = [].concat(schema.type);
    if (!allowed.some((wanted) => matchesType(value, wanted))) {
      return [`${path}: should be ${allowed.join(" or ")}, found ${typeOf(value)}`];
    }
  }
  if (schema.enum && !schema.enum.includes(value)) {
    problems.push(`${path}: "${value}" is not one of ${schema.enum.join(", ")}`);
  }
  if (typeof value === "number") {
    if (schema.minimum != null && value < schema.minimum) problems.push(`${path}: ${value} is below ${schema.minimum}`);
    if (schema.maximum != null && value > schema.maximum) problems.push(`${path}: ${value} is above ${schema.maximum}`);
  }

  if (Array.isArray(value)) {
    if (schema.minItems != null && value.length < schema.minItems) problems.push(`${path}: needs at least ${schema.minItems}`);
    if (schema.maxItems != null && value.length > schema.maxItems) problems.push(`${path}: allows at most ${schema.maxItems}`);
    if (schema.items) {
      value.forEach((entry, i) => problems.push(...check(entry, schema.items, `${path}[${i}]`, checkItem)));
    }
  } else if (typeOf(value) === "object") {
    for (const key of schema.required || []) {
      if (!(key in value)) problems.push(`${path}: "${key}" is missing`);
    }
    for (const [key, entry] of Object.entries(value)) {
      const rule = schema.properties?.[key];
      if (rule) problems.push(...check(entry, rule, `${path}.${key}`, checkItem));
      else if (schema.additionalProperties === false) problems.push(`${path}: "${key}" is not a known field`);
    }
  }
  return problems;
}
