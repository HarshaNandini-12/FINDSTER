const express = require("express");
const Claim = require("../models/Claim");
const Item = require("../models/Item");
const User = require("../models/User");

const {
    verifyToken,
    verifyAdmin
} = require("../middleware/authMiddleware");

const router = express.Router();

// SUBMIT CLAIM
router.post("/submit", verifyToken, async (req, res) => {
    try {
        const { item, description } = req.body;

        if (!item || !description) {
            return res.status(400).json({
                success: false,
                message: "Item and description are required"
            });
        }

        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const existingItem = await Item.findById(item);

        if (!existingItem) {
            return res.status(404).json({
                success: false,
                message: "Item not found"
            });
        }

        const claim = await Claim.create({
            item,
            claimantName: user.name,
            claimantEmail: user.email.toLowerCase(),
            description
        });

        res.status(201).json({
            success: true,
            message: "Claim submitted successfully",
            claim
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});
// ADMIN - VIEW ALL CLAIMS
router.get("/", verifyToken, verifyAdmin, async (req, res) => {
    try {
        const claims = await Claim.find()
            .populate("item")
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            claims
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// ADMIN - APPROVE OR REJECT CLAIM
router.patch("/:id/status", verifyToken, verifyAdmin, async (req, res) => {
    try {
        const { status } = req.body;

        if (!["Approved", "Rejected"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid claim status"
            });
        }

        const claim = await Claim.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true, runValidators: true }
        ).populate("item");

        if (!claim) {
            return res.status(404).json({
                success: false,
                message: "Claim not found"
            });
        }

        res.json({
            success: true,
            message: "Claim status updated successfully",
            claim
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// STUDENT - VIEW OWN CLAIMS
router.get("/my-claims", verifyToken, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const claims = await Claim.find({
            claimantEmail: user.email.toLowerCase()
        })
        .populate("item")
        .sort({ createdAt: -1 });

        res.json({
            success: true,
            claims
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;
;