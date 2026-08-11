/**
 * validate(schema, 'body' | 'params' | 'query')
 * Runs a Zod schema against the given request part. On failure returns a
 * uniform 400 response listing every invalid field. On success replaces
 * the request part with the parsed (and coerced/trimmed) data.
 */
function validate(schema, source = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || source,
        message: issue.message,
      }));
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors,
      });
    }

    req[source] = result.data;
    return next();
  };
}

module.exports = validate;
