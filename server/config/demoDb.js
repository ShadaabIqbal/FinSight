const mongoose = require("mongoose");

const demoConnection = mongoose.createConnection(
    process.env.MONGODB_DEMO_URI
);

demoConnection.on("connected", () => {
    console.log("Demo MongoDB connected successfully");
});

demoConnection.on("error", (error) => {
    console.error("Demo MongoDB connection failed:", error.message);
});

module.exports = demoConnection;
