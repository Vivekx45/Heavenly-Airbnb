if (process.env.NODE_ENV !== "production") require("dotenv").config();

const DEFAULT_ATLAS_DATABASE_NAME = "heavenly_workflow_dev";
const LEGACY_ATLAS_DATABASE_NAME = "heavenly_cloud";

function getMongoUrl() {
    const configuredUrl = process.env.MONGODB_URI?.trim();
    if (!configuredUrl) {
        throw new Error("MONGODB_URI is required. Set it to your MongoDB Atlas connection URI in .env.");
    }

    let parsedUrl;
    try {
        parsedUrl = new URL(configuredUrl);
    } catch {
        throw new Error("MONGODB_URI must be a valid MongoDB connection URI.");
    }

    if (!["mongodb:", "mongodb+srv:"].includes(parsedUrl.protocol)) {
        throw new Error("MONGODB_URI must use mongodb:// or mongodb+srv://.");
    }
    if (!parsedUrl.hostname.toLowerCase().endsWith(".mongodb.net")) {
        throw new Error("MONGODB_URI must point to a MongoDB Atlas cluster (*.mongodb.net).");
    }

    const configuredDatabaseName = process.env.ATLAS_DB_NAME?.trim();
    if (process.env.NODE_ENV === "production" && !configuredDatabaseName) {
        throw new Error("ATLAS_DB_NAME is required in production so the app connects to the intended Atlas database.");
    }

    const databaseName = configuredDatabaseName || DEFAULT_ATLAS_DATABASE_NAME;
    if (databaseName === LEGACY_ATLAS_DATABASE_NAME) {
        throw new Error(`Refusing to connect to legacy database ${LEGACY_ATLAS_DATABASE_NAME}; configure a separate ATLAS_DB_NAME.`);
    }
    parsedUrl.pathname = `/${encodeURIComponent(databaseName)}`;

    return parsedUrl.toString();
}
module.exports = { getMongoUrl };
