const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const routes = require("./src/routes");
const logger = require("./src/middlewares/logger");
const { apiLimiter } = require("./src/middlewares/rateLimiter");
const errorHandler = require("./src/middlewares/errorHandler");

const app = express();

app.set("trust proxy", 1);

app.use(helmet());
app.use(cors({
    origin: process.env.CLIENT_ORIGINS.split(","),
    credentials: true
}));
app.use(logger);
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());

app.get("/health", (req, res) => res.json({ status: "ok" }));

app.use("/", apiLimiter, routes);

app.use((req, res) => res.status(404).json({ code: "common.not_found" }));
app.use(errorHandler);

module.exports = app;
