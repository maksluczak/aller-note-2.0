const jwt = require("jsonwebtoken");
const User = require("../models/User");
const AppError = require("../utils/AppError");

const verifyJWT = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
        throw new AppError(401, "auth.unauthorized");
    }

    let payload;
    try {
        payload = jwt.verify(authHeader.split(" ")[1], process.env.ACCESS_TOKEN_SECRET);
    } catch {
        throw new AppError(401, "auth.unauthorized");
    }

    const user = await User.findById(payload.id).select("role");
    if (!user) {
        throw new AppError(401, "auth.unauthorized");
    }

    req.user = { id: user._id.toString(), role: user.role };
    next();
};

module.exports = verifyJWT;
