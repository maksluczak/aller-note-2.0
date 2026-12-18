const cookieOptions = () => {
    const isProduction = process.env.NODE_ENV === "production";
    return {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "none" : "lax",
        path: "/auth"
    };
};

const setRefreshCookie = (res, token) => {
    res.cookie("jwt", token, { ...cookieOptions(), maxAge: 7 * 24 * 60 * 60 * 1000 });
};

const clearRefreshCookie = (res) => {
    res.clearCookie("jwt", cookieOptions());
};

const getRefreshCookie = (req) => req.cookies?.["jwt"];

module.exports = { setRefreshCookie, clearRefreshCookie, getRefreshCookie };
