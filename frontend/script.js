
const API = "https://findster-backend.onrender.com/api";

let token = localStorage.getItem("token") || "";

// SELECTED IMAGE
let selectedImageFile = null;
let previewObjectURL = null;

// GET USER ROLE
function getUserRole() {
    try {
        if (!token) return "";

        const payload = JSON.parse(
            atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))
        );

        return payload.role || "";
    } catch (error) {
        return "";
    }
}

// UPDATE NAVIGATION
function updateNavigation() {
    const role = getUserRole();
    const loggedIn = !!token;

    document.getElementById("loginBtn").style.display =
        loggedIn ? "none" : "inline-block";

    document.getElementById("signupBtn").style.display =
        loggedIn ? "none" : "inline-block";

    document.getElementById("logoutBtn").style.display =
        loggedIn ? "inline-block" : "none";

    document.getElementById("adminBtn").style.display =
        loggedIn && role === "admin" ? "inline-block" : "none";

    const myClaimsBtn = document.getElementById("myClaimsBtn");

    if (myClaimsBtn) {
        myClaimsBtn.style.display =
            loggedIn && role !== "admin" ? "inline-block" : "none";
    }
    const adminBtn = document.getElementById("adminBtn");

if (adminBtn) {
    adminBtn.style.display = loggedIn ? "inline-block" : "none";
    adminBtn.textContent = "Manage Claims";
}
const adminBtn = document.getElementById("adminBtn");
const adminDashboardBtn = document.getElementById("adminDashboardBtn");

if (adminBtn) {
    adminBtn.style.display = loggedIn ? "inline-block" : "none";
}

if (adminDashboardBtn) {
    adminDashboardBtn.style.display =
        loggedIn && role === "admin" ? "inline-block" : "none";
}
}

// LOGIN
function showLogin() {
    const section = document.getElementById("authSection");

    section.classList.remove("hidden");

    document.getElementById("authTitle").textContent = "Login";
    document.getElementById("nameField").classList.add("hidden");
    document.getElementById("name").required = false;

    document.getElementById("authSubmitButton").textContent = "Login";
    document.getElementById("authForm").dataset.mode = "login";

    section.scrollIntoView({ behavior: "smooth" });
}

// REGISTER
function showRegister() {
    const section = document.getElementById("authSection");

    section.classList.remove("hidden");

    document.getElementById("authTitle").textContent = "Create Account";
    document.getElementById("nameField").classList.remove("hidden");
    document.getElementById("name").required = true;

    document.getElementById("authSubmitButton").textContent = "Register";
    document.getElementById("authForm").dataset.mode = "register";

    section.scrollIntoView({ behavior: "smooth" });
}

// SHOW REPORT FORM
function showReportForm() {
    if (!token) {
        alert("Please login first to report an item.");
        showLogin();
        return;
    }

    document.getElementById("reportSection").classList.remove("hidden");

    document.getElementById("reportSection").scrollIntoView({
        behavior: "smooth"
    });
}

function showReport() {
    showReportForm();
}

// IMAGE PREVIEW
function setSelectedImage(file) {
    const preview = document.getElementById("imagePreview");

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        alert("Please select a valid image.");
        return;
    }

    selectedImageFile = file;

    // Remove previous preview URL
    if (previewObjectURL) {
        URL.revokeObjectURL(previewObjectURL);
    }

    // Create new preview
    previewObjectURL = URL.createObjectURL(file);

    preview.innerHTML = "";

    const img = document.createElement("img");
    img.src = previewObjectURL;
    img.alt = "Selected item photo";
    img.style.width = "100%";
    img.style.maxWidth = "300px";
    img.style.maxHeight = "250px";
    img.style.objectFit = "contain";
    img.style.marginTop = "15px";
    img.style.borderRadius = "10px";

    preview.appendChild(img);
    preview.style.display = "block";
}

// UPLOAD FILE
document.getElementById("itemImage").addEventListener("change", function() {
    if (this.files && this.files[0]) {
        setSelectedImage(this.files[0]);

        // Clear camera input
        document.getElementById("cameraImage").value = "";
    }
});

// TAKE PHOTO
document.getElementById("cameraImage").addEventListener("change", function() {
    if (this.files && this.files[0]) {
        setSelectedImage(this.files[0]);

        // Clear upload input
        document.getElementById("itemImage").value = "";
    }
});

// CLEAR SELECTED IMAGE
function clearSelectedImage() {
    selectedImageFile = null;

    document.getElementById("itemImage").value = "";
    document.getElementById("cameraImage").value = "";

    const preview = document.getElementById("imagePreview");

    preview.innerHTML = "";
    preview.style.display = "none";

    if (previewObjectURL) {
        URL.revokeObjectURL(previewObjectURL);
        previewObjectURL = null;
    }
}

// LOGIN AND REGISTRATION
document.getElementById("authForm").addEventListener("submit", async function(e) {
    e.preventDefault();

    const mode = this.dataset.mode;

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (mode !== "login" && mode !== "register") {
        alert("Please select Login or Sign Up.");
        return;
    }

    const endpoint = mode === "register"
        ? "/auth/register"
        : "/auth/login";

    const body = mode === "register"
        ? { name, email, password }
        : { email, password };

    try {
        const response = await fetch(API + endpoint, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(body)
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Something went wrong.");
            return;
        }

        if (mode === "login") {
            if (!data.token) {
                alert("Login response did not contain a token.");
                return;
            }

            token = data.token;
            localStorage.setItem("token", token);

            updateNavigation();
        }

        alert(data.message || "Successful!");

        this.reset();

        document.getElementById("authSection").classList.add("hidden");

        loadItems();

    } catch (error) {
        alert("Unable to connect to server.");
    }
});

// REPORT ITEM WITH UPLOAD OR CAMERA PHOTO
document.getElementById("reportForm").addEventListener("submit", async function(e) {
    e.preventDefault();

    if (!token) {
        alert("Please login first to report an item.");
        showLogin();
        return;
    }

    const formData = new FormData();

    formData.append("itemName", document.getElementById("itemName").value);
    formData.append("description", document.getElementById("description").value);
    formData.append("category", document.getElementById("category").value);
    formData.append("status", document.getElementById("status").value);
    formData.append("location", document.getElementById("location").value);
    formData.append("contact", document.getElementById("contact").value);

    // Add selected image from either upload or camera
    if (selectedImageFile) {
        formData.append("image", selectedImageFile);
    }

    const submitButton = this.querySelector('button[type="submit"]');

    submitButton.disabled = true;
    submitButton.textContent = "Submitting...";

    try {
        const response = await fetch(API + "/items/report", {
            method: "POST",
            headers: {
                "Authorization": "Bearer " + token
            },
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Unable to report item.");
            return;
        }

        alert(data.message || "Item reported successfully!");

        this.reset();

        // Clear selected image and preview
        clearSelectedImage();

        loadItems();

    } catch (error) {
        alert("Unable to connect to server.");
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Submit Report";
    }
});

// LOAD ITEMS
async function loadItems() {
    try {
        const response = await fetch(API + "/items");
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load items");
        }

        displayItems(data.items || data);

    } catch (error) {
        document.getElementById("itemList").textContent =
            "Unable to load items. Please try again.";
    }
}

// DISPLAY ITEMS
function displayItems(items) {
    const list = document.getElementById("itemList");
    list.innerHTML = "";

    if (!Array.isArray(items) || items.length === 0) {
        list.textContent = "No items found.";
        return;
    }

    items.forEach(item => {
        const card = document.createElement("div");
        card.className = "item-card";

        if (item.image) {
            const img = document.createElement("img");

            img.src = item.image.startsWith("http")
                ? item.image
                : "https://findster-backend.onrender.com" +
                  (item.image.startsWith("/") ? item.image : "/" + item.image);

            img.alt = item.itemName;
            img.style.width = "100%";
            img.style.height = "180px";
            img.style.objectFit = "contain";

            img.onerror = function() {
                this.style.display = "none";
            };

            card.appendChild(img);
        }

        const heading = document.createElement("h3");
        heading.textContent = item.itemName;

        const badge = document.createElement("span");
        badge.textContent = (item.status || "").toUpperCase();

        badge.className = (item.status || "").toLowerCase() === "lost"
            ? "status-badge lost"
            : "status-badge found";

        const description = document.createElement("p");
        description.textContent = item.description;

        const status = document.createElement("p");
        status.textContent = "Status: " + item.status;

        const location = document.createElement("p");
        location.textContent = "Location: " + item.location;

        card.append(heading, badge, description, status, location);

        const detailsButton = document.createElement("button");
        detailsButton.textContent = "View Details";
        detailsButton.className = "details-button";

        detailsButton.addEventListener("click", function(event) {
            event.stopPropagation();
            showItemDetails(item);
        });

        card.appendChild(detailsButton);

        card.addEventListener("click", function() {
            document.querySelectorAll(".item-card").forEach(itemCard => {
                itemCard.classList.remove("selected");
            });

            card.classList.add("selected");
        });

        list.appendChild(card);
    });
}

// SEARCH ITEMS
async function searchItems() {
    const query = document.getElementById("searchInput").value.trim();

    if (!query) {
        loadItems();
        return;
    }

    try {
        const response = await fetch(
            API + "/items/search?q=" + encodeURIComponent(query)
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error("Search failed");
        }

        displayItems(data.items || data);

    } catch (error) {
        alert("Search failed. Please try again.");
    }
}

// VIEW ITEM DETAILS
function showItemDetails(item) {
    const oldPopup = document.getElementById("itemDetailsPopup");

    if (oldPopup) {
        oldPopup.remove();
    }

    const popup = document.createElement("div");
    popup.className = "item-details-overlay";
    popup.id = "itemDetailsPopup";

    const image = item.image
        ? (item.image.startsWith("http")
            ? item.image
            : "https://findster-backend.onrender.com" +
              (item.image.startsWith("/") ? item.image : "/" + item.image))
        : "";

    popup.innerHTML = `
        <div class="item-details-box">

            <button class="close-popup" id="closeDetails">×</button>

            ${image ? `<img src="${escapeHTML(image)}" class="details-image" alt="Item photo">` : ""}

            <h2>${escapeHTML(item.itemName)}</h2>

            <p><strong>Status:</strong> ${escapeHTML(item.status)}</p>

            <p><strong>Description:</strong> ${escapeHTML(item.description)}</p>

            <p><strong>Location:</strong> ${escapeHTML(item.location)}</p>

            <p><strong>Contact:</strong> ${escapeHTML(item.contact)}</p>

            <button class="claim-button" id="claimButton">
                Claim This Item
            </button>

        </div>
    `;

    document.body.appendChild(popup);

    popup.querySelector("#closeDetails").addEventListener("click", function() {
        popup.remove();
    });

    popup.addEventListener("click", function(event) {
        if (event.target === popup) {
            popup.remove();
        }
    });

    const claimButton = popup.querySelector("#claimButton");

    claimButton.addEventListener("click", function() {

        if (!token) {
            alert("Please login first to claim an item.");
            popup.remove();
            showLogin();
            return;
        }

        if (popup.querySelector("#claimForm")) {
            return;
        }

        const form = document.createElement("form");
        form.id = "claimForm";

        form.innerHTML = `
            <h3>Submit Your Claim</h3>

            <p>Your registered name and email will be used automatically.</p>

            <textarea id="claimDescription"
                placeholder="Why does this item belong to you?"
                required></textarea>

            <button type="submit" class="claim-submit-button">
                Submit Claim
            </button>
        `;

        popup.querySelector(".item-details-box").appendChild(form);

        form.scrollIntoView({
            behavior: "smooth",
            block: "nearest"
        });

        form.addEventListener("submit", async function(e) {
            e.preventDefault();

            const description = form.querySelector("#claimDescription").value.trim();

            if (!description) {
                alert("Please enter your claim description.");
                return;
            }

            const submitButton = form.querySelector(".claim-submit-button");

            submitButton.disabled = true;
            submitButton.textContent = "Submitting...";

            try {
                const response = await fetch(API + "/claims/submit", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": "Bearer " + token
                    },
                    body: JSON.stringify({
                        item: item._id,
                        description: description
                    })
                });

                const data = await response.json();

                if (!response.ok) {
                    alert(data.message || "Claim submission failed.");

                    submitButton.disabled = false;
                    submitButton.textContent = "Submit Claim";
                    return;
                }

                alert(data.message || "Claim submitted successfully!");

                popup.remove();

            } catch (error) {
                alert("Unable to connect to server.");

                submitButton.disabled = false;
                submitButton.textContent = "Submit Claim";
            }
        });
    });
}

// SAFE HTML TEXT
function escapeHTML(value) {
    const div = document.createElement("div");
    div.textContent = value || "";
    return div.innerHTML;
}

// MANAGE CLAIMS - ADMIN AND ITEM OWNER
async function loadAdminClaims() {
    const adminSection = document.getElementById("adminSection");
    const claimsList = document.getElementById("claimsList");

    if (!token) {
        alert("Please login first.");
        showLogin();
        return;
    }

    adminSection.classList.remove("hidden");
    adminSection.scrollIntoView({ behavior: "smooth" });

    claimsList.textContent = "Loading claims...";

    try {
        const response = await fetch(API + "/claims/manage", {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        const data = await response.json();

        if (!response.ok) {
            claimsList.textContent =
                data.message || "Unable to load claims.";
            return;
        }

        claimsList.innerHTML = "";

        if (!data.claims || data.claims.length === 0) {
            claimsList.textContent = "No claims received for your items.";
            return;
        }

        data.claims.forEach(claim => {
            const card = document.createElement("div");
            card.className = "claim-card";

            const title = document.createElement("h3");
            title.textContent = claim.item
                ? claim.item.itemName
                : "Item unavailable";

            const name = document.createElement("p");
            name.textContent = "Claimant: " + claim.claimantName;

            const email = document.createElement("p");
            email.textContent = "Email: " + claim.claimantEmail;

            const description = document.createElement("p");
            description.textContent =
                "Description: " + claim.description;

            const status = document.createElement("p");
            status.textContent = "Status: " + claim.status;

            card.append(title, name, email, description, status);

            if (claim.status === "Pending") {
                const approve = document.createElement("button");
                approve.textContent = "Approve";
                approve.onclick = () =>
                    updateClaimStatus(claim._id, "Approved");

                const reject = document.createElement("button");
                reject.textContent = "Reject";
                reject.onclick = () =>
                    updateClaimStatus(claim._id, "Rejected");

                card.append(approve, reject);
            }

            claimsList.appendChild(card);
        });

    } catch (error) {
        claimsList.textContent = "Unable to connect to server.";
    }
}

// ADMIN DASHBOARD
async function loadAdminDashboard() {

    if (!token || getUserRole() !== "admin") {
        alert("Admin access required.");
        return;
    }

    const adminSection = document.getElementById("adminSection");

    adminSection.classList.remove("hidden");
    adminSection.scrollIntoView({ behavior: "smooth" });

    const claimsList = document.getElementById("claimsList");

    claimsList.textContent = "Loading all claims...";

    try {
        const response = await fetch(API + "/claims", {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        const data = await response.json();

        if (!response.ok) {
            claimsList.textContent =
                data.message || "Unable to load admin claims.";
            return;
        }

        claimsList.innerHTML = "";

        if (!data.claims || data.claims.length === 0) {
            claimsList.textContent = "No claims submitted yet.";
            return;
        }

        data.claims.forEach(claim => {

            const card = document.createElement("div");
            card.className = "claim-card";

            card.innerHTML = `
                <h3>${claim.item ? claim.item.itemName : "Item unavailable"}</h3>
                <p>Claimant: ${claim.claimantName}</p>
                <p>Email: ${claim.claimantEmail}</p>
                <p>Description: ${claim.description}</p>
                <p>Status: ${claim.status}</p>
            `;

            if (claim.status === "Pending") {

                const approve = document.createElement("button");
                approve.textContent = "Approve";
                approve.onclick = () =>
                    updateClaimStatus(claim._id, "Approved");

                const reject = document.createElement("button");
                reject.textContent = "Reject";
                reject.onclick = () =>
                    updateClaimStatus(claim._id, "Rejected");

                card.append(approve, reject);
            }

            claimsList.appendChild(card);
        });

    } catch (error) {
        claimsList.textContent = "Unable to connect to server.";
    }
}

// UPDATE CLAIM STATUS
async function updateClaimStatus(claimId, status) {
    try {
        const response = await fetch(
            API + "/claims/" + claimId + "/status",
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + token
                },
                body: JSON.stringify({ status })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Unable to update claim.");
            return;
        }

        alert(data.message);
        loadAdminClaims();

    } catch (error) {
        alert("Unable to connect to server.");
    }
}
// UPDATE CLAIM STATUS
async function updateClaimStatus(claimId, status) {
    try {
        const response = await fetch(
            API + "/claims/" + claimId + "/status",
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + token
                },
                body: JSON.stringify({ status: status })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Unable to update claim.");
            return;
        }

        alert("Claim " + status + " successfully!");

        loadAdminClaims();

    } catch (error) {
        alert("Unable to connect to the server.");
    }
}

// SHOW MY CLAIMS SECTION
function showMyClaims() {
    if (!token) {
        alert("Please login first to view your claims.");
        showLogin();
        return;
    }

    const section = document.getElementById("myClaimsSection");

    section.classList.remove("hidden");

    section.scrollIntoView({
        behavior: "smooth"
    });

    trackMyClaims();
}
// TRACK STUDENT CLAIMS
async function trackMyClaims() {
    const claimsList = document.getElementById("myClaimsList");

    if (!token) {
        alert("Please login first to track your claims.");
        showLogin();
        return;
    }

    claimsList.textContent = "Loading your claims...";

    try {
        const response = await fetch(API + "/claims/my-claims", {
            method: "GET",
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        const data = await response.json();

        if (!response.ok) {
            claimsList.textContent =
                data.message || "Unable to load claims.";
            return;
        }

        claimsList.innerHTML = "";

        if (!data.claims || data.claims.length === 0) {
            claimsList.textContent = "You have not submitted any claims yet.";
            return;
        }

        data.claims.forEach(claim => {
            const card = document.createElement("div");
            card.className = "claim-card";

            const itemName = document.createElement("h3");
            itemName.textContent = claim.item
                ? claim.item.itemName
                : "Item unavailable";

            const status = document.createElement("p");
            status.textContent = "Status: " + claim.status;

            const date = document.createElement("p");
            date.textContent = "Submitted: " +
                new Date(claim.createdAt).toLocaleDateString();

            card.append(itemName, status, date);
            claimsList.appendChild(card);
        });

    } catch (error) {
        claimsList.textContent = "Unable to connect to server.";
    }
}

// LOGOUT
function logout() {
    localStorage.removeItem("token");
    token = "";

    document.getElementById("adminSection").classList.add("hidden");
    document.getElementById("authSection").classList.add("hidden");
    document.getElementById("reportSection").classList.add("hidden");
    document.getElementById("myClaimsSection").classList.add("hidden");

    document.getElementById("myClaimsList").innerHTML = "";

    updateNavigation();

    alert("You have logged out successfully!");
}

// START WEBSITE
updateNavigation();
loadItems();
