const express = require("express");
const cors = require("cors");
const path = require("path");
const mongoose = require("mongoose");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const itemRoutes = require("./routes/itemRoutes");
const claimRoutes = require("./routes/claimRoutes");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB connected successfully!");
    })
    .catch((error) => {
        console.log("MongoDB connection failed:", error.message);
    });

app.use("/api/auth", authRoutes);
app.use("/api/items", itemRoutes);
app.use("/api/claims", claimRoutes);

app.get("/", (req, res) => {
    res.send("Welcome to FINDSTER - Lost Today. Found Tomorrow.");
});

app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "FINDSTER server is running!"
    });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`FINDSTER server running on port ${PORT}`);
});
function showItemDetails(item) {
    const oldPopup = document.getElementById("itemDetailsPopup");

    if (oldPopup) {
        oldPopup.remove();
    }

    const popup = document.createElement("div");
    popup.id = "itemDetailsPopup";
    popup.className = "item-details-overlay";

    const image = item.image
        ? (item.image.startsWith("http")
            ? item.image
            : "http://localhost:5000" + item.image)
        : "";

    popup.innerHTML = `
        <div class="item-details-box">
            <button class="close-popup" onclick="document.getElementById('itemDetailsPopup').remove()">×</button>

            ${image ? `<img src="${image}" alt="Item photo" class="details-image">` : ""}

            <h2>${escapeHTML(item.itemName)}</h2>

            <p><strong>Status:</strong> ${escapeHTML(item.status)}</p>
            <p><strong>Description:</strong> ${escapeHTML(item.description)}</p>
            <p><strong>Location:</strong> ${escapeHTML(item.location)}</p>
            <p><strong>Contact:</strong> ${escapeHTML(item.contact)}</p>
        </div>
    `;

    document.body.appendChild(popup);
}

function escapeHTML(value) {
    const div = document.createElement("div");
    div.textContent = value || "";
    return div.innerHTML;
}