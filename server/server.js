const app = require("./app");
const connectDB = require("./config/db");

const PORT = process.env.PORT || 5050;
const REQUIRED_ENV = ["DATABASE_URI", "ACCESS_TOKEN_SECRET", "REFRESH_TOKEN_SECRET", "CLIENT_ORIGINS"];

const missing = REQUIRED_ENV.filter((name) => !process.env[name]);
if (missing.length > 0) {
    console.error(`Missing environment variables: ${missing.join(", ")}`);
    process.exit(1);
}

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`> Server running on http://localhost:${PORT}`);
    });
});
