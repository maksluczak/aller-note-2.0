const crypto = require("node:crypto");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const AppError = require("../utils/AppError");
const locationService = require("./locationService");

const MAX_SESSIONS = 5;
const DUMMY_HASH = bcrypt.hashSync("dummy-password", 12);

const hashToken = (token) =>
    crypto.createHash("sha256").update(token).digest("hex");

const hashPassword = (password) =>
    bcrypt.hash(password, 12);

const createSession = async (user) => {
    const accessToken = jwt.sign({ id: user._id }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: "15m" });
    const refreshToken = jwt.sign({ id: user._id }, process.env.REFRESH_TOKEN_SECRET, {
        expiresIn: "7d",
        jwtid: crypto.randomUUID()
    });

    await User.updateOne(
        { _id: user._id },
        { $push: { refreshTokens: { $each: [hashToken(refreshToken)], $slice: -MAX_SESSIONS } } }
    );
    await user.populate("location");

    return { accessToken, refreshToken, user };
};

const register = async ({ username, email, password }) => {
    if (await User.exists({ email })) {
        throw new AppError(409, "auth.email_taken");
    }
    if (await User.exists({ username })) {
        throw new AppError(409, "users.username_taken");
    }

    const location = await locationService.getDefaultLocation();

    const user = await User.create({
        username,
        email,
        passwordHash: await hashPassword(password),
        location: location._id
    });

    return createSession(user);
};

const login = async ({ email, password }) => {
    const user = await User.findOne({ email });
    const isPasswordCorrect = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);

    if (!user || !isPasswordCorrect) {
        throw new AppError(401, "auth.invalid_credentials");
    }

    return createSession(user);
};

const refresh = async (refreshToken) => {
    if (!refreshToken) {
        throw new AppError(401, "auth.session_expired");
    }

    let payload;
    try {
        payload = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
    } catch {
        throw new AppError(401, "auth.session_expired");
    }

    const tokenHash = hashToken(refreshToken);
    const user = await User.findOneAndUpdate(
        { _id: payload.id, refreshTokens: tokenHash },
        { $pull: { refreshTokens: tokenHash } }
    );
    if (!user) {
        throw new AppError(401, "auth.session_expired");
    }

    return createSession(user);
};

const logout = async (refreshToken) => {
    if (!refreshToken) return;

    const tokenHash = hashToken(refreshToken);
    await User.updateOne({ refreshTokens: tokenHash }, { $pull: { refreshTokens: tokenHash } });
};

module.exports = {
    hashPassword,
    createSession,
    register,
    login,
    refresh,
    logout
};
