
// CHANGED: added a second argument "source" so the same middleware can check
// req.body (default), req.query (?page=2) or req.params (/:id).
// Existing routes call validateRequest(schema) and still validate the body.
//
// Usage:
//   validateRequest(schema)            -> checks req.body
//   validateRequest(schema, "query")   -> checks req.query
//   validateRequest(schema, "params")  -> checks req.params
export const validateRequest = (schema, source = "body") => {
    return (req, res, next) => {
        const result = schema.safeParse(req[source]);

        if (!result.success) {
            const errors = result.error.issues.map((issue) => ({
                field: issue.path.length ? issue.path.join(".") : source,
                message: issue.message,
            }));

            return res.status(400).json({
                message: "Validation failed",
                errors,
            });
        }

        // Save the cleaned data so the controller uses Zod's output
        // (e.g. "?page=2" becomes the number 2, defaults filled in).
        if (source === "body") {
            req.body = result.data;
        } else {
            // CHANGED: in Express 5, req.query is read-only, so it can't be
            // replaced like req.body. Store the result separately instead:
            // "query" -> req.validatedQuery, "params" -> req.validatedParams.
            const key = `validated${source[0].toUpperCase()}${source.slice(1)}`;
            req[key] = result.data;
        }

        next();
    };
};
