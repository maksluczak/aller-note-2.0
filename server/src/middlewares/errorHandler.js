const { ZodError } = require("zod");
const AppError = require("../utils/AppError");

const DUPLICATE_CODES = {
    email: "auth.email_taken",
    username: "users.username_taken",
    name: "locations.name_taken"
};

const errorHandler = (err, req, res, next) => {
    if (err instanceof AppError) {
        return res.status(err.status).json({ code: err.code, errors: err.errors });
    }

    if (err instanceof ZodError) {
        const errors = {};
        for (const issue of err.issues) {
            const field = issue.path.join(".") || "body";
            errors[field] = [...(errors[field] ?? []), issue.message];
        }
        return res.status(400).json({ code: "common.validation_failed", errors });
    }

    if (err.type === "entity.parse.failed") {
        return res.status(400).json({ code: "common.invalid_json" });
    }
    if (err.type === "entity.too.large") {
        return res.status(413).json({ code: "common.validation_failed" });
    }

    if (err.code === 11000) {
        const field = Object.keys(err.keyPattern ?? {})[0];
        return res.status(409).json({ code: DUPLICATE_CODES[field] ?? "common.unexpected" });
    }

    console.error(`${req.method} ${req.originalUrl}`, err);
    return res.status(500).json({ code: "common.unexpected" });
};

module.exports = errorHandler;
