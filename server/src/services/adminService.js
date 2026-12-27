const User = require("../models/User");
const Note = require("../models/Note");
const AppError = require("../utils/AppError");
const userService = require("./userService");

const checkNotSelf = (adminId, userId) => {
    if (adminId === userId) {
        throw new AppError(400, "admin.cannot_change_self");
    }
};

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getStats = async () => {
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    return {
        users: await User.countDocuments(),
        admins: await User.countDocuments({ role: "admin" }),
        notes: await Note.countDocuments(),
        notesLastWeek: await Note.countDocuments({ updatedAt: { $gte: weekAgo } }),
        newUsersLastWeek: await User.countDocuments({ createdAt: { $gte: weekAgo } })
    };
};

const getUsers = async ({ search, page }) => {
    const pattern = new RegExp(escapeRegex(search), "i");
    const filter = search ? { $or: [{ username: pattern }, { email: pattern }] } : {};

    const total = await User.countDocuments(filter);
    const users = await User.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * 20)
        .limit(20)
        .populate("location");

    const items = [];
    for (const user of users) {
        const notesCount = await Note.countDocuments({ user: user._id });
        items.push({ ...user.toJSON(), notesCount });
    }

    return {
        items,
        page,
        pageSize: 20,
        total,
        totalPages: Math.max(1, Math.ceil(total / 20))
    };
};

const changeRole = async (adminId, userId, role) => {
    checkNotSelf(adminId, userId);
    const user = await userService.findUser(userId);

    if (role === "user") {
        await userService.checkNotLastAdmin(user);
    }

    user.role = role;
    await user.save();
    return user;
};

const deleteUser = async (adminId, userId) => {
    checkNotSelf(adminId, userId);
    const user = await userService.findUser(userId);

    await userService.checkNotLastAdmin(user);
    await userService.deleteUserWithNotes(user);
};

module.exports = {
    getStats,
    getUsers,
    changeRole,
    deleteUser
};
