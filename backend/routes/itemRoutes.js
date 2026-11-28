const express = require("express");
const Item = require("../models/Item");
const User = require("../models/User");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const { verifyToken } = require("../middleware/authMiddleware");

const router = express.Router();

// IMAGE UPLOAD FOLDER
const uploadFolder = path.join(__dirname, "..", "uploads");

if (!fs.existsSync(uploadFolder)) {
    fs.mkdirSync(uploadFolder, { recursive: true });
}

// MULTER STORAGE
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadFolder);
    },

    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: function (req, file, cb) {
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/jpg",
            "image/webp"
        ];

        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error("Only JPG, PNG and WEBP images are allowed."));
        }
    }
});

// REPORT ITEM
router.post(
    "/report",
    verifyToken,
    upload.single("image"),
    async (req, res) => {
        try {
            const {
                itemName,
                description,
                category,
                status,
                location,
                contact
            } = req.body;

            if (
                !itemName ||
                !description ||
                !category ||
                !status ||
                !location ||
                !contact
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Please fill all required fields."
                });
            }

            if (!["Lost", "Found"].includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Status must be Lost or Found."
                });
            }

            const user = await User.findById(req.user.id);

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: "User not found."
                });
            }

            const item = await Item.create({
                itemName,
                description,
                category,
                status,
                location,
                image: req.file
                    ? `/uploads/${req.file.filename}`
                    : "",
                contact,
                reportedBy: user._id
            });

            res.status(201).json({
                success: true,
                message: "Item reported successfully!",
                item
            });

        } catch (error) {
            res.status(400).json({
                success: false,
                message: error.message
            });
        }
    }
);

// GET ALL ITEMS
router.get("/", async (req, res) => {
    try {
        const items = await Item.find()
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: items.length,
            items
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// SEARCH ITEMS
router.get("/search", async (req, res) => {
    try {
        const search = req.query.q || "";

        const items = await Item.find({
            $or: [
                { itemName: { $regex: search, $options: "i" } },
                { category: { $regex: search, $options: "i" } },
                { location: { $regex: search, $options: "i" } }
            ]
        }).sort({ createdAt: -1 });

        res.json({
            success: true,
            count: items.length,
            items
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;