const express = require("express");
const Item = require("../models/Item");
const User = require("../models/User");
const multer = require("multer");
const cloudinary = require("cloudinary").v2;

const { verifyToken } = require("../middleware/authMiddleware");

const router = express.Router();

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

const storage = multer.memoryStorage();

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

function uploadToCloudinary(buffer) {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            { folder: "findster" },
            (error, result) => {
                if (error) {
                    reject(error);
                } else {
                    resolve(result.secure_url);
                }
            }
        );

        stream.end(buffer);
    });
}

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

            let imageUrl = "";

            if (req.file) {
                imageUrl = await uploadToCloudinary(req.file.buffer);
            }

            const item = await Item.create({
                itemName,
                description,
                category,
                status,
                location,
                image: imageUrl,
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