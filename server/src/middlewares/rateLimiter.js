const { rateLimit } = require("express-rate-limit");

const createLimiter = (minutes, limit, options = {}) => rateLimit({
    windowMs: minutes * 60 * 1000,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    handler: (req, res) => res.status(429).json({ code: "common.too_many_requests" }),
    ...options
});

const apiLimiter = createLimiter(15, 300);

const passwordLimiter = createLimiter(5, 5, { skipSuccessfulRequests: true });

const registerLimiter = createLimiter(15, 10);

const refreshLimiter = createLimiter(5, 30);

module.exports = { apiLimiter, passwordLimiter, registerLimiter, refreshLimiter };
