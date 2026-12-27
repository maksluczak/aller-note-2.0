const userService = require("../services/userService");
const { updateMeSchema, changePasswordSchema, deleteMeSchema } = require("../validation/validationSchemas");
const { setRefreshCookie, clearRefreshCookie } = require("../utils/refreshCookie");

const getMe = async (req, res) => {
    const user = await userService.getMe(req.user.id);
    res.json(user);
};

const updateMe = async (req, res) => {
    const data = updateMeSchema.parse(req.body);
    const user = await userService.updateMe(req.user.id, data);
    res.json(user);
};

const updatePassword = async (req, res) => {
    const data = changePasswordSchema.parse(req.body);
    const { accessToken, refreshToken, user } = await userService.changePassword(req.user.id, data);

    setRefreshCookie(res, refreshToken);
    res.json({ accessToken, user });
};

const deleteMe = async (req, res) => {
    const { password } = deleteMeSchema.parse(req.body);
    await userService.deleteMe(req.user.id, password);

    clearRefreshCookie(res);
    res.sendStatus(204);
};

module.exports = {
    getMe,
    updateMe,
    updatePassword,
    deleteMe
};
