const authService = require("../services/authService");
const { registerSchema, loginSchema } = require("../validation/validationSchemas");
const { setRefreshCookie, clearRefreshCookie, getRefreshCookie } = require("../utils/refreshCookie");

const handleRegister = async (req, res) => {
    const data = registerSchema.parse(req.body);
    const { accessToken, refreshToken, user } = await authService.register(data);

    setRefreshCookie(res, refreshToken);
    res.status(201).json({ accessToken, user });
};

const handleLogin = async (req, res) => {
    const data = loginSchema.parse(req.body);
    const { accessToken, refreshToken, user } = await authService.login(data);

    setRefreshCookie(res, refreshToken);
    res.json({ accessToken, user });
};

const handleRefresh = async (req, res) => {
    try {
        const { accessToken, refreshToken, user } = await authService.refresh(getRefreshCookie(req));

        setRefreshCookie(res, refreshToken);
        res.json({ accessToken, user });
    } catch (err) {
        clearRefreshCookie(res);
        throw err;
    }
};

const handleLogout = async (req, res) => {
    await authService.logout(getRefreshCookie(req));

    clearRefreshCookie(res);
    res.sendStatus(204);
};

module.exports = {
    handleRegister,
    handleLogin,
    handleRefresh,
    handleLogout
};
