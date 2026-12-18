const AppError = require("../utils/AppError");

const requireAdmin = (req, res, next) => {
    if (req.user.role !== "admin") {
        throw new AppError(403, "auth.forbidden");
    }
    next();
};

module.exports = requireAdmin;
