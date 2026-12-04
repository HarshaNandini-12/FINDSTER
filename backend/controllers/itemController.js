const Item = require("../models/Item");

// REPORT A NEW ITEM
const reportItem = async (req, res) => {
    try {
        const {
            itemName,
            description,
            category,
            status,
            location,
            contact
        } = req.body;

        // Get permanent image URL from Cloudinary
        const imageUrl = req.file ? req.file.path : "";

        const newItem = new Item({
            itemName,
            description,
            category,
            status,
            location,
            contact,
            image: imageUrl,
            user: req.user ? req.user._id : undefined
        });

        const savedItem = await newItem.save();

        res.status(201).json({
            success: true,
            message: "Item reported successfully",
            item: savedItem
        });

    } catch (error) {
        console.error("Report Item Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to report item",
            error: error.message
        });
    }
};


// GET ALL ITEMS
const getItems = async (req, res) => {
    try {
        const items = await Item.find().sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            items
        });

    } catch (error) {
        console.error("Get Items Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch items",
            error: error.message
        });
    }
};


// GET SINGLE ITEM
const getItemById = async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Item not found"
            });
        }

        res.status(200).json({
            success: true,
            item
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch item",
            error: error.message
        });
    }
};


module.exports = {
    reportItem,
    getItems,
    getItemById
};