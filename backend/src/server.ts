import dotenv from "dotenv";
import app from "./app";
import sequelize from "./config/database";
import "./models/Associations";

dotenv.config();

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {

        await sequelize.authenticate();

        console.log("MySQL Database Connected Successfully!");

        await sequelize.sync();

        console.log("Database Tables Synchronized Successfully!");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {

        console.error("Database Connection Failed:", error);

    }
};

startServer();



















