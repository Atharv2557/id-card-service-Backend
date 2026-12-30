import multer from "multer";
import path from "path";
import fs from "fs";
import { randomUUID } from "crypto";

// Employee photos ka folder
const uploadPath = path.join(
    process.cwd(),
    "src",
    "uploads",
    "employees"
);

// Agar folder exist nahi karta toh create kar do
if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath, { recursive: true });
}

// Storage configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadPath);
    },

    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase();

        const fileName = `${randomUUID()}${extension}`;

        cb(null, fileName);
    }
});

// Only image files allowed
const fileFilter: multer.Options["fileFilter"] = (
    req,
    file,
    cb
) => {
    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error("Only JPG, PNG and WEBP images are allowed."));
    }
};

// Final multer configuration
const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5 MB
    }
});

export default upload;