// ============================================================
// FLUX LAB - PROJECT UPLOAD SYSTEM
// ============================================================

// ------------------------------------------------------------
// 1. GET HTML ELEMENTS
// ------------------------------------------------------------

const projectType = document.getElementById("projectType");
const videoLength = document.getElementById("videoLength");
const deliveryOptions = document.getElementById("deliveryOptions");
const priceDisplay = document.getElementById("price-display");
const creativeBrief = document.getElementById("creativeBrief");
const charCount = document.getElementById("charCount");
const referenceLink = document.getElementById("referenceLink");
const projectFiles = document.getElementById("projectFiles");
const fileList = document.getElementById("fileList");
const uploadForm = document.querySelector(".upload-form");


// ------------------------------------------------------------
// 2. PRICING
// ------------------------------------------------------------
// Prices can be changed here later without changing the
// rest of the JavaScript.
//
// 24 = 24 hours
// 48 = 48 hours
// 72 = 72 hours
// 120 = 5 days
// ------------------------------------------------------------

const pricing = {

    "Short Form Editing": {

        "under1": {
            24: 40,
            48: 30,
            72: 25
        },

        "1to5": {
            24: 55,
            48: 45,
            72: 35
        }

    },


    "YouTube Editing": {

        "5to10": {
            48: 120,
            72: 100,
            120: 85
        },

        "10to20": {
            48: 170,
            72: 150,
            120: 130
        },

        "20plus": {
            120: 250
        }

    },


    "Podcast Editing": {

        "10to20": {
            72: 100,
            120: 80
        },

        "20plus": {
            120: 150
        }

    }

};


// ------------------------------------------------------------
// 3. CHARACTER COUNTER
// ------------------------------------------------------------

if (creativeBrief && charCount) {

    creativeBrief.addEventListener("input", function () {

        charCount.textContent = creativeBrief.value.length;

    });

}


// ------------------------------------------------------------
// 4. SMALL HELPERS
// ------------------------------------------------------------
// Shared by the delivery buttons, the review screen and the
// confirmation screen, so each piece of logic lives in exactly
// one place instead of being copy-pasted three times.
// ------------------------------------------------------------

// Turns a delivery value (24 / 48 / 72 / 120) into display text.
function getDeliveryLabel(hours) {

    const value = Number(hours);

    if (value === 24) {
        return "24 Hours";
    }

    if (value === 48) {
        return "48 Hours";
    }

    if (value === 72) {
        return "72 Hours";
    }

    if (value === 120) {
        return "5 Days";
    }

    return hours + " Hours";

}

// Gets the human-readable text of a <select>'s chosen option,
// e.g. "Under 1 Minute" instead of the raw value "under1".
function getSelectedOptionText(selectElement) {

    if (!selectElement || selectElement.selectedIndex < 0) {
        return "";
    }

    return selectElement.options[selectElement.selectedIndex].text;

}

// Escapes text before it goes into innerHTML, so anything a
// client types (name, brief, reference link) is always shown
// as plain text and can never be interpreted as HTML.
function escapeHtml(value) {

    const div = document.createElement("div");

    div.textContent = value == null ? "" : String(value);

    return div.innerHTML;

}


// ------------------------------------------------------------
// 5. RESET PRICE
// ------------------------------------------------------------

function resetPrice(message) {

    if (priceDisplay) {

        priceDisplay.textContent = message || "Select a service";

    }

}


// ------------------------------------------------------------
// 6. CLEAR DELIVERY OPTIONS
// ------------------------------------------------------------

function clearDeliveryOptions() {

    if (deliveryOptions) {

        deliveryOptions.innerHTML = "";

    }

}


// ------------------------------------------------------------
// 7. CREATE DELIVERY OPTION
// ------------------------------------------------------------

function createDeliveryOption(hours, price) {

    const label = document.createElement("label");

    label.className = "delivery-option";


    const radio = document.createElement("input");

    radio.type = "radio";

    radio.name = "delivery";

    radio.value = hours;


    const text = document.createElement("span");

    text.textContent = getDeliveryLabel(hours);


    label.appendChild(radio);

    label.appendChild(text);

    deliveryOptions.appendChild(label);


    // --------------------------------------------------------
    // PRICE CHANGES WHEN DELIVERY TIME IS SELECTED
    // --------------------------------------------------------

    radio.addEventListener("change", function () {

        if (radio.checked) {

            priceDisplay.textContent = "$" + price;

        }

    });

}


// ------------------------------------------------------------
// 8. BUILD DELIVERY OPTIONS
// ------------------------------------------------------------

function buildDeliveryOptions() {

    clearDeliveryOptions();

    resetPrice();


    const selectedProject = projectType
        ? projectType.value
        : "";

    const selectedLength = videoLength
        ? videoLength.value
        : "";


    // Nothing selected yet
    if (!selectedProject) {

        return;

    }


    // --------------------------------------------------------
    // MOTION GRAPHICS
    // --------------------------------------------------------

    if (selectedProject === "Motion Graphics") {

        const message = document.createElement("p");

        message.textContent =
            "Motion graphics projects require a custom quote.";

        deliveryOptions.appendChild(message);


        priceDisplay.textContent = "Custom Quote";


        return;

    }


    // --------------------------------------------------------
    // CHECK WHETHER VIDEO LENGTH IS REQUIRED
    // --------------------------------------------------------

    if (!selectedLength) {

        resetPrice("Select a video length");

        return;

    }


    // --------------------------------------------------------
    // FIND PRICING
    // --------------------------------------------------------

    const projectPricing =
        pricing[selectedProject];

    const lengthPricing =
        projectPricing
            ? projectPricing[selectedLength]
            : null;


    if (!lengthPricing) {

        // This service/length combo isn't priced yet.
        // Say so instead of silently showing nothing.

        const message = document.createElement("p");

        message.textContent =
            "We don't currently offer " + getSelectedOptionText(videoLength) +
            " turnarounds for " + selectedProject +
            ". Please choose a different length or contact us for a custom quote.";

        deliveryOptions.appendChild(message);

        priceDisplay.textContent = "Contact Us";

        return;

    }


    // --------------------------------------------------------
    // CREATE ALL AVAILABLE DELIVERY OPTIONS
    // --------------------------------------------------------

    Object.keys(lengthPricing).forEach(function (hours) {

        const price = lengthPricing[hours];

        createDeliveryOption(hours, price);

    });

}


// ------------------------------------------------------------
// 9. PROJECT TYPE / VIDEO LENGTH CHANGE
// ------------------------------------------------------------

if (projectType) {

    projectType.addEventListener("change", function () {

        buildDeliveryOptions();

    });

}

if (videoLength) {

    videoLength.addEventListener("change", function () {

        buildDeliveryOptions();

    });

}


// ------------------------------------------------------------
// 10. INITIAL STATE
// ------------------------------------------------------------

clearDeliveryOptions();

resetPrice();


// ------------------------------------------------------------
// 11. FORM VALIDATION
// ------------------------------------------------------------

function validateForm() {

    if (!uploadForm) {
        return false;
    }


    // Browser handles required fields automatically,
    // but we also check the important fields ourselves.

    const nameInput =
        uploadForm.querySelector('input[type="text"]');

    const emailInput =
        uploadForm.querySelector('input[type="email"]');


    // --------------------------------------------------------
    // NAME
    // --------------------------------------------------------

    if (!nameInput || nameInput.value.trim() === "") {

        alert("Please enter your full name.");

        if (nameInput) {
            nameInput.focus();
        }

        return false;

    }


    // --------------------------------------------------------
    // EMAIL
    // --------------------------------------------------------

    if (!emailInput || emailInput.value.trim() === "") {

        alert("Please enter your email address.");

        if (emailInput) {
            emailInput.focus();
        }

        return false;

    }


    // --------------------------------------------------------
    // PROJECT TYPE
    // --------------------------------------------------------

    if (!projectType || projectType.value === "") {

        alert("Please select a project type.");

        if (projectType) {
            projectType.focus();
        }

        return false;

    }


    // --------------------------------------------------------
    // CREATIVE BRIEF
    // --------------------------------------------------------

    if (creativeBrief) {

        const briefLength =
            creativeBrief.value.trim().length;


        if (briefLength < 80) {

            alert(
                "Please provide more details about your project. " +
                "Your brief must contain at least 80 characters."
            );

            creativeBrief.focus();

            return false;

        }


        if (briefLength > 1200) {

            alert(
                "Your project description is too long. " +
                "Please keep it under 1200 characters."
            );

            creativeBrief.focus();

            return false;

        }

    }


    // --------------------------------------------------------
    // DELIVERY
    // --------------------------------------------------------

    const selectedDelivery =
        document.querySelector(
            'input[name="delivery"]:checked'
        );


    // Motion Graphics uses a custom quote,
    // so it doesn't require a delivery radio button.

    if (
        projectType.value !== "Motion Graphics" &&
        !selectedDelivery
    ) {

        alert("Please select a delivery time.");

        return false;

    }


    return true;

}


// ------------------------------------------------------------
// 12. FILE VALIDATION
// ------------------------------------------------------------

function validateFiles() {

    if (!projectFiles) {
        return true;
    }


    const files = projectFiles.files;


    // No files selected
    if (files.length === 0) {

        alert("Please upload at least one project file.");

        return false;

    }


    // --------------------------------------------------------
    // BASIC FILE SIZE CHECK
    // --------------------------------------------------------
    // This is only a browser-side safety check.
    // The real backend will eventually handle large uploads.

    const maxFileSize =
        2 * 1024 * 1024 * 1024; // 2GB per file


    for (let i = 0; i < files.length; i++) {

        if (files[i].size > maxFileSize) {

            alert(
                files[i].name +
                " is larger than 2GB. Please choose a smaller file."
            );

            return false;

        }

    }


    return true;

}


// ------------------------------------------------------------
// 13. GET SELECTED PRICE
// ------------------------------------------------------------

function getSelectedPrice() {

    const selectedDelivery =
        document.querySelector(
            'input[name="delivery"]:checked'
        );


    if (
        projectType &&
        projectType.value === "Motion Graphics"
    ) {

        return "Custom Quote";

    }


    if (!selectedDelivery) {

        return "$0";

    }


    const selectedProject =
        projectType.value;

    const selectedLength =
        videoLength
            ? videoLength.value
            : "";


    const projectPricing =
        pricing[selectedProject];


    if (!projectPricing) {

        return "$0";

    }


    const lengthPricing =
        projectPricing[selectedLength];


    if (!lengthPricing) {

        return "$0";

    }


    const price =
        lengthPricing[selectedDelivery.value];


    if (price === undefined) {

        return "$0";

    }


    return "$" + price;

}


// ------------------------------------------------------------
// 14. CREATE PROJECT SUMMARY
// ------------------------------------------------------------

function createProjectSummary() {

    const nameInput =
        uploadForm.querySelector('input[type="text"]');

    const emailInput =
        uploadForm.querySelector('input[type="email"]');


    const selectedDelivery =
        document.querySelector(
            'input[name="delivery"]:checked'
        );


    const name =
        nameInput
            ? nameInput.value.trim()
            : "";


    const email =
        emailInput
            ? emailInput.value.trim()
            : "";


    const service =
        projectType
            ? projectType.value
            : "";


    const length =
        getSelectedOptionText(videoLength);


    const delivery =
        selectedDelivery
            ? getDeliveryLabel(selectedDelivery.value)
            : "Custom Quote";


    const price =
        getSelectedPrice();


    return {
        name: name,
        email: email,
        service: service,
        videoLength: length,
        reference: referenceLink
            ? referenceLink.value.trim()
            : "",
        delivery: delivery,
        price: price,
        fileCount: projectFiles
            ? projectFiles.files.length
            : 0,
        brief: creativeBrief
            ? creativeBrief.value.trim()
            : ""
    };

}


// ------------------------------------------------------------
// 15. PROJECT REVIEW SCREEN
// ------------------------------------------------------------
// Shown right after the client submits, so they can double
// check everything before it actually goes to you.
// ------------------------------------------------------------

function showProjectReview(summary) {

    const review = document.createElement("div");

    review.className = "project-review-overlay";

    review.innerHTML = `
        <div class="project-review">

            <button
                type="button"
                class="review-close"
                id="closeReview"
            >
                &times;
            </button>

            <h2>Review Your Project</h2>

            <p class="review-intro">
                Please check your details before submitting.
            </p>


            <div class="review-section">

                <h3>Customer</h3>

                <p>
                    <strong>Name:</strong>
                    ${escapeHtml(summary.name)}
                </p>

                <p>
                    <strong>Email:</strong>
                    ${escapeHtml(summary.email)}
                </p>

            </div>


            <div class="review-section">

                <h3>Project</h3>

                <p>
                    <strong>Service:</strong>
                    ${escapeHtml(summary.service)}
                </p>

                ${
                    summary.videoLength
                    ? `
                    <p>
                        <strong>Video Length:</strong>
                        ${escapeHtml(summary.videoLength)}
                    </p>
                    `
                    : ""
                }

                ${
                    summary.reference
                    ? `
                    <p>
                        <strong>Reference Link:</strong>
                        <a href="${escapeHtml(summary.reference)}" target="_blank" rel="noopener noreferrer">${escapeHtml(summary.reference)}</a>
                    </p>
                    `
                    : ""
                }

                <p>
                    <strong>Delivery:</strong>
                    ${escapeHtml(summary.delivery)}
                </p>

                <p class="review-price">
                    <strong>Estimated Price:</strong>
                    ${escapeHtml(summary.price)}
                </p>

                <p>
                    <strong>Files:</strong>
                    ${summary.fileCount} selected
                </p>

            </div>


            <div class="review-section">

                <h3>Creative Brief</h3>

                <p class="review-brief">${escapeHtml(summary.brief)}</p>

            </div>


            <div class="review-actions">

                <button
                    type="button"
                    class="secondary-btn"
                    id="editProject"
                >
                    Go Back
                </button>

                <button
                    type="button"
                    class="primary-btn"
                    id="confirmProject"
                >
                    Confirm Project
                </button>

            </div>

        </div>
    `;


    document.body.appendChild(review);


    // Close review

    document
        .getElementById("closeReview")
        .addEventListener("click", function () {

            review.remove();

        });


    // Go back to edit

    document
        .getElementById("editProject")
        .addEventListener("click", function () {

            review.remove();

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });

        });


    // Confirm and submit

    document
        .getElementById("confirmProject")
        .addEventListener("click", function () {

            review.remove();

            showSubmittedScreen(summary);

        });

}


// ------------------------------------------------------------
// 16. SUBMITTED CONFIRMATION SCREEN
// ------------------------------------------------------------
// Shown once the client confirms in the review screen above.
// Reuses the same overlay styling so it feels like one flow.
// ------------------------------------------------------------

function showSubmittedScreen(summary) {

    const confirmation = document.createElement("div");

    confirmation.className = "project-review-overlay";

    confirmation.innerHTML = `
        <div class="project-review">

            <h2>Project Submitted</h2>

            <p class="review-intro">
                Thanks, ${escapeHtml(summary.name)}. We've received your project details.
            </p>


            <div class="review-section">

                <p>
                    <strong>Service:</strong>
                    ${escapeHtml(summary.service)}
                </p>

                ${
                    summary.videoLength
                    ? `
                    <p>
                        <strong>Video Length:</strong>
                        ${escapeHtml(summary.videoLength)}
                    </p>
                    `
                    : ""
                }

                <p>
                    <strong>Delivery:</strong>
                    ${escapeHtml(summary.delivery)}
                </p>

                <p class="review-price">
                    <strong>Estimated Price:</strong>
                    ${escapeHtml(summary.price)}
                </p>

            </div>

            <p>
                We'll review your project and send confirmed payment
                instructions to <strong>${escapeHtml(summary.email)}</strong>.
            </p>

            <div class="review-actions">

                <button
                    type="button"
                    class="primary-btn"
                    id="closeSubmittedScreen"
                >
                    Done
                </button>

            </div>

        </div>
    `;


    document.body.appendChild(confirmation);


    document
        .getElementById("closeSubmittedScreen")
        .addEventListener("click", function () {

            confirmation.remove();

        });

}


// ------------------------------------------------------------
// 17. FILE LIST DISPLAY
// ------------------------------------------------------------

if (projectFiles && fileList) {

    projectFiles.addEventListener("change", function () {

        fileList.innerHTML = "";

        if (projectFiles.files.length === 0) {
            return;
        }

        Array.from(projectFiles.files).forEach(function (file) {

            const fileItem = document.createElement("div");

            fileItem.className = "file-item";

            const sizeMB =
                (file.size / (1024 * 1024)).toFixed(2);

            fileItem.innerHTML = `
                <span>${escapeHtml(file.name)}</span>
                <small>${sizeMB} MB</small>
            `;

            fileList.appendChild(fileItem);

        });

    });

}


// ------------------------------------------------------------
// 18. SUBMIT PROJECT
// ------------------------------------------------------------
// One handler: validate fields, validate files, show the
// review screen. (Previously there were two separate submit
// handlers fighting each other here - see the summary notes.)
// ------------------------------------------------------------

if (uploadForm) {

    uploadForm.addEventListener("submit", function (event) {

        event.preventDefault();


        if (!validateForm()) {
            return;
        }

        if (!validateFiles()) {
            return;
        }


        const summary = createProjectSummary();

        showProjectReview(summary);

    });

}


// ------------------------------------------------------------
// 19. FINAL INITIALIZATION
// ------------------------------------------------------------

document.addEventListener(
    "DOMContentLoaded",
    function () {

        if (projectType && projectType.value) {

            buildDeliveryOptions();

        }

        if (creativeBrief && charCount) {

            charCount.textContent =
                creativeBrief.value.length;

        }

    }
);
