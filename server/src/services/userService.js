const bcrypt = require("bcrypt");
const User = require("../models/User");
const Note = require("../models/Note");
const AppError = require("../utils/AppError");
const authService = require("./authService");
const locationService = require("./locationService");

const findUser = async (userId) => {
    const user = await User.findById(userId).populate("location");
    if (!user) {
        throw new AppError(404, "users.not_found");
    }
    return user;
};

const checkPassword = async (user, password, field) => {
    if (!(await bcrypt.compare(password, user.passwordHash))) {
        throw new AppError(400, "auth.invalid_password", { [field]: ["auth.invalid_password"] });
    }
};

const checkNotLastAdmin = async (user) => {
    if (user.role === "admin" && (await User.countDocuments({ role: "admin" })) <= 1) {
        throw new AppError(409, "users.last_admin");
    }
};

const deleteUserWithNotes = async (user) => {
    await Note.deleteMany({ user: user._id });
    await user.deleteOne();
};

const getMe = (userId) =>
    findUser(userId);

const updateMe = async (userId, { username, locationId }) => {
    const user = await findUser(userId);

    if (username && username !== user.username) {
        if (await User.exists({ username })) {
            throw new AppError(409, "users.username_taken");
        }
        user.username = username;
    }

    if (locationId) {
        user.location = await locationService.findLocation(locationId);
    }

    await user.save();
    return user;
};

const changePassword = async (userId, { currentPassword, newPassword }) => {
    const user = await findUser(userId);
    await checkPassword(user, currentPassword, "currentPassword");

    user.passwordHash = await authService.hashPassword(newPassword);
    user.refreshTokens = [];
    await user.save();

    return authService.createSession(user);
};

const deleteMe = async (userId, password) => {
    const user = await findUser(userId);
    await checkPassword(user, password, "password");
    await checkNotLastAdmin(user);
    await deleteUserWithNotes(user);
};

module.exports = {
    findUser,
    checkNotLastAdmin,
    deleteUserWithNotes,
    getMe,
    updateMe,
    changePassword,
    deleteMe
};
