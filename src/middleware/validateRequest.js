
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

        if (source === "body") {
            req.body = result.data;
        } else {
            const key = `validated${source[0].toUpperCase()}${source.slice(1)}`;
            req[key] = result.data;
        }

        next();
    };
};
