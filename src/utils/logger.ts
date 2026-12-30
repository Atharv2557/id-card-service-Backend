import winston from "winston";
import path from "path";

const logger = winston.createLogger({
    level: process.env.NODE_ENV === "development" ? "debug" : "info",

    format: winston.format.combine(
        winston.format.timestamp({
            format: "YYYY-MM-DD HH:mm:ss"
        }),

        winston.format.errors({ stack: true }),

        winston.format.json()
    ),

    transports: [
        // Console logs
        new winston.transports.Console({
            format: winston.format.combine(
                winston.format.colorize(),
                winston.format.simple()
            )
        }),

        // Error logs
        new winston.transports.File({
            filename: path.join(process.cwd(), "logs", "error.log"),
            level: "error"
        }),

        // All application logs
        new winston.transports.File({
            filename: path.join(process.cwd(), "logs", "combined.log")
        })
    ]
});

export default logger;