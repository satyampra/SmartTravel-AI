
/* =========================================
   SMARTTRAVEL AI - JAVASCRIPT
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    console.log("SmartTravel AI website loaded successfully!");

    /* =====================================
       TRIP PLANNER FORM
    ===================================== */

    const plannerForm = document.querySelector(".planner-form");

    if (plannerForm) {

        plannerForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const destination = document.querySelector(
                '.input-group input[type="text"]'
            )?.value.trim() || "";

            const budget = document.querySelector(
                '.input-group input[type="number"]'
            )?.value.trim() || "";

            const duration = document.querySelector(
                ".input-group select"
            )?.value || "";

            if (destination === "") {
                alert("Please enter your destination.");
                return;
            }

            if (budget === "" || Number(budget) <= 0) {
                alert("Please enter a valid budget.");
                return;
            }

            if (duration === "" || duration === "Select duration") {
                alert("Please select your trip duration.");
                return;
            }

            alert(
                "Trip details submitted successfully!\n\n" +
                "Destination: " + destination + "\n" +
                "Budget: ₹" + budget + "\n" +
                "Duration: " + duration
            );

        });
    }


    /* =====================================
       NAVBAR SCROLL EFFECT
    ===================================== */

    const navbar = document.querySelector(".navbar");

    window.addEventListener("scroll", function () {

        if (navbar) {

            if (window.scrollY > 50) {
                navbar.style.boxShadow =
                    "0 4px 20px rgba(0, 0, 0, 0.12)";
            } else {
                navbar.style.boxShadow =
                    "0 2px 15px rgba(0, 0, 0, 0.08)";
            }

        }

    });


    /* =====================================
       LOGIN FORM
    ===================================== */

    const loginButton =
        document.getElementById("loginBtn") ||
        document.querySelector(".login-btn");

    const loginModal = document.getElementById("loginModal");
    const closeLogin = document.getElementById("closeLogin");
    const loginForm = document.getElementById("loginForm");

    // Open Login Form
    if (loginButton && loginModal) {

        loginButton.addEventListener("click", function (event) {

            event.preventDefault();
            loginModal.style.display = "flex";

        });
    }

    // Close Login Form
    if (closeLogin && loginModal) {

        closeLogin.addEventListener("click", function () {

            loginModal.style.display = "none";

        });
    }

    // Login Form Submit - Flask + MySQL
    if (loginForm) {

        loginForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            const email = document.getElementById("loginEmail").value.trim();
            const password = document.getElementById("loginPassword").value;

            try {

                const response = await fetch("/login", {

                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        email: email,
                        password: password
                    })

                });

                const result = await response.json();

                if (response.ok) {

                    alert(result.message);
                    window.location.href = result.redirect;

                } else {

                    alert(result.message);

                }

            } catch (error) {

                console.error("Login Error:", error);
                alert("Server connection failed!");

            }

        });
    }


    /* =====================================
       REGISTER / SIGN UP FORM
    ===================================== */

    const registerButton = document.getElementById("registerBtn");
    const registerModal = document.getElementById("registerModal");
    const closeRegister = document.getElementById("closeRegister");
    const registerForm = document.getElementById("registerForm");
    const backToLogin = document.getElementById("backToLogin");

    // Open Register Form
    if (registerButton && registerModal) {

        registerButton.addEventListener("click", function (event) {

            event.preventDefault();
            registerModal.style.display = "flex";

        });
    }

    // Close Register Form
    if (closeRegister && registerModal) {

        closeRegister.addEventListener("click", function () {

            registerModal.style.display = "none";

        });
    }

    // Register Form Submit - Flask + MySQL
    if (registerForm) {

        registerForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            const name = document.getElementById("registerName").value.trim();
            const email = document.getElementById("registerEmail").value.trim();
            const password = document.getElementById("registerPassword").value;
            const confirmPassword = document.getElementById("confirmPassword").value;

            if (password !== confirmPassword) {

                alert("Passwords do not match!");
                return;

            }

            if (password.length < 8) {

                alert("Password must be at least 8 characters!");
                return;

            }

            try {

                const response = await fetch("/register", {

                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        name: name,
                        email: email,
                        password: password,
                        confirmPassword: confirmPassword
                    })

                });

                const result = await response.json();

                alert(result.message);

                if (response.ok) {

                    registerForm.reset();
                    registerModal.style.display = "none";

                }

            } catch (error) {

                alert("Server connection failed. Please start Flask server.");

                console.error("Registration Error:", error);

            }

        });
    }

    // Back to Login
    if (backToLogin && registerModal) {

        backToLogin.addEventListener("click", function (event) {

            event.preventDefault();

            registerModal.style.display = "none";

            if (loginModal) {
                loginModal.style.display = "flex";
            }

        });
    }


    /* =====================================
       FEATURE CARDS
    ===================================== */

    const featureCards = document.querySelectorAll(".feature-card");

    featureCards.forEach(function (card) {

        card.addEventListener("mouseenter", function () {
            card.style.cursor = "pointer";
        });

    });


    /* =====================================
       DESTINATION CARDS
    ===================================== */

    const destinationCards =
        document.querySelectorAll(".destination-card");

    destinationCards.forEach(function (card) {

        card.addEventListener("click", function () {

            const heading = card.querySelector("h3");

            if (heading) {

                const destinationName = heading.textContent;

                alert(
                    "You selected " + destinationName +
                    ".\n\nDestination details will be loaded here."
                );

            }

        });

    });


    /* =====================================
       SMOOTH SCROLLING
    ===================================== */

    const navLinks =
        document.querySelectorAll('.nav-links a[href^="#"]');

    navLinks.forEach(function (link) {

        link.addEventListener("click", function (event) {

            const targetId = link.getAttribute("href");

            if (targetId === "#") {
                return;
            }

            const target = document.querySelector(targetId);

            if (target) {

                event.preventDefault();

                target.scrollIntoView({
                    behavior: "smooth"
                });

            }

        });

    });

});



// =============================
// AI TRAVEL RECOMMENDATION
// =============================

const recommendBtn =
    document.getElementById("recommendBtn");

if (recommendBtn) {

    recommendBtn.addEventListener("click", async function() {

        const category =
            document.getElementById("travelCategory").value;

        const budget =
            document.getElementById("travelBudget").value;

        const interest =
            document.getElementById("travelInterest").value;

        const resultBox =
            document.getElementById("recommendationResult");


        // Validation
        if (!category || !budget || !interest) {

            resultBox.innerHTML = `
                <div class="recommendation-message">
                    <p>
                        ⚠️ Please select Category, Budget and Interest.
                    </p>
                </div>
            `;

            return;
        }


        // Loading message
        resultBox.innerHTML = `
            <div class="recommendation-message">
                <p>🤖 AI is finding the best destinations for you...</p>
            </div>
        `;


        try {

            const response = await fetch("/recommend", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    category: category,

                    budget: budget,

                    interest: interest

                })

            });


            const result =
                await response.json();


            console.log("AI Recommendation Response:", result);


            if (!response.ok) {

                resultBox.innerHTML = `
                    <div class="recommendation-message">
                        <p>
                            ❌ ${result.message || "Unable to get recommendations."}
                        </p>
                    </div>
                `;

                return;
            }


            if (
                result.recommendations &&
                result.recommendations.length > 0
            ) {

                let html = `
                    <div class="recommendation-header">

                        <h2>
                            🤖 AI Recommended Destinations
                        </h2>

                        <p>
                            Based on your selected preferences
                        </p>

                    </div>

                    <div class="recommendation-grid">
                `;


                result.recommendations.forEach(function(place) {

    html += `
        <div class="recommendation-card">

            <div class="recommendation-icon">
                📍
            </div>

            <h3>${place.destination}</h3>

            <p>
                <strong>Category:</strong>
                ${place.category}
            </p>

            <p>
                <strong>Budget:</strong>
                ${place.budget}
            </p>

            <p>
                <strong>Interest:</strong>
                ${place.interest}
            </p>

            <div class="recommendation-score">
                AI Match:
                ${Math.round(place.score * 100)}%
            </div>

            <button
                class="save-recommended-trip-btn"
                onclick="openSaveTripForm('${place.destination}')">

                💾 Save This Trip

            </button>

        </div>
    `;
});


                html += `
                    </div>
                `;


                resultBox.innerHTML = html;

            }

            else {

                resultBox.innerHTML = `
                    <div class="recommendation-message">

                        <h3>
                            😕 No suitable destination found
                        </h3>

                        <p>
                            Try changing your budget or interests.
                        </p>

                    </div>
                `;

            }


        } catch (error) {

            console.error(
                "Recommendation Error:",
                error
            );


            resultBox.innerHTML = `
                <div class="recommendation-message">

                    <h3>
                        ❌ Something went wrong
                    </h3>

                    <p>
                        Unable to connect with AI recommendation system.
                    </p>

                </div>
            `;

        }

    });

}





// ==========================================
// SMART ITINERARY
// ==========================================

const generateItinerary =
    document.getElementById("generateItinerary");

if (generateItinerary) {

    generateItinerary.addEventListener(
        "click",
        async function () {

            const destination =
                document.getElementById(
                    "itineraryDestination"
                ).value;

            const duration =
                document.getElementById(
                    "itineraryDuration"
                ).value;

            const resultBox =
                document.getElementById(
                    "itineraryResult"
                );

            if (!destination) {

                alert("Please select a destination.");

                return;
            }

            resultBox.innerHTML =
                "<p>Generating your itinerary...</p>";

            try {

                const response = await fetch(
                    "/itinerary",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body: JSON.stringify({
                            destination: destination,
                            duration: duration
                        })
                    }
                );

                const data = await response.json();

                if (!response.ok) {

                    resultBox.innerHTML =
                        `<p>${data.message}</p>`;

                    return;
                }

                let html = `
                    <h3>
                        ${data.destination}
                        - ${data.duration} Day Trip
                    </h3>
                `;

                data.itinerary.forEach(function (day) {

                    html += `
                        <div class="itinerary-day">

                            <h4>
                                Day ${day.day}
                            </h4>

                            <p>
                                <strong>
                                    ${day.place}
                                </strong>
                            </p>

                            <p>
                                ${day.activity}
                            </p>

                        </div>
                    `;
                });

                resultBox.innerHTML = html;

            } catch (error) {

                console.error(
                    "Itinerary Error:",
                    error
                );

                resultBox.innerHTML =
                    "<p>Unable to connect to server.</p>";
            }
        }
    );
}



// ==========================================
// TRAVEL BUDGET PLANNER
// ==========================================

const calculateBudget =
    document.getElementById("calculateBudget");

if (calculateBudget) {

    calculateBudget.addEventListener(
        "click",
        async function () {

            const destination =
                document.getElementById(
                    "budgetDestination"
                ).value;

            const days =
                document.getElementById(
                    "budgetDays"
                ).value;

            const dailyBudget =
                document.getElementById(
                    "dailyBudget"
                ).value;

            const resultBox =
                document.getElementById(
                    "budgetResult"
                );


            if (!destination) {

                alert("Please select a destination.");

                return;
            }


            if (!days || !dailyBudget) {

                alert(
                    "Please enter days and daily budget."
                );

                return;
            }


            resultBox.innerHTML =
                "<p>Calculating budget...</p>";


            try {

                const response = await fetch(
                    "/budget",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body: JSON.stringify({
                            destination: destination,
                            days: days,
                            daily_budget: dailyBudget
                        })
                    }
                );


                const data =
                    await response.json();


                if (!response.ok) {

                    resultBox.innerHTML =
                        `<p>${data.message}</p>`;

                    return;
                }


                resultBox.innerHTML = `

                    <h3>
                        ${data.destination}
                        - Estimated Budget
                    </h3>

                    <p>
                        <strong>
                            Trip Duration:
                        </strong>
                        ${data.days} Days
                    </p>

                    <hr>

                    <p>
                        🏨 Hotel:
                        ₹${data.hotel}
                    </p>

                    <p>
                        🍴 Food:
                        ₹${data.food}
                    </p>

                    <p>
                        🚌 Transport:
                        ₹${data.transport}
                    </p>

                    <p>
                        🎯 Activities:
                        ₹${data.activities}
                    </p>

                    <hr>

                    <h3>
                        Total Estimated Cost:
                        ₹${data.total}
                    </h3>

                `;

            } catch (error) {

                console.error(
                    "Budget Error:",
                    error
                );

                resultBox.innerHTML =
                    "<p>Unable to connect to server.</p>";
            }

        }
    );
}

// ==========================================
// MY TRIPS
// ==========================================

const loadTrips =
    document.getElementById("loadTrips");

if (loadTrips) {

    loadTrips.addEventListener(
        "click",
        async function () {

            const resultBox =
                document.getElementById(
                    "myTripsResult"
                );

            resultBox.innerHTML =
                "<p>Loading your trips...</p>";

            try {

                const response =
                    await fetch("/my-trips");

                const data =
                    await response.json();

                if (!response.ok) {

                    resultBox.innerHTML =
                        `<p>${data.message}</p>`;

                    return;
                }

                if (data.trips.length === 0) {

                    resultBox.innerHTML =
                        "<p>No saved trips found.</p>";

                    return;
                }

                let html = "";

                data.trips.forEach(function (trip) {

                    html += `
                        <div class="itinerary-day">

                            <h3>
                                ${trip.destination}
                            </h3>

                            <p>
                                <strong>Duration:</strong>
                                ${trip.duration} Days
                            </p>

                            <p>
                                <strong>Budget:</strong>
                                ₹${trip.budget}
                            </p>

                            <p>
                                <strong>Interest:</strong>
                                ${trip.interest || "Not specified"}
                            </p>

                            <button
                                onclick="deleteTrip(${trip.id})"
                            >
                                Delete Trip
                            </button>

                        </div>
                    `;
                });

                resultBox.innerHTML = html;

            } catch (error) {

                console.error(
                    "My Trips Error:",
                    error
                );

                resultBox.innerHTML =
                    "<p>Unable to load trips.</p>";
            }
        }
    );
}


// ==========================================
// DELETE TRIP
// ==========================================

async function deleteTrip(tripId) {

    const confirmDelete =
        confirm(
            "Are you sure you want to delete this trip?"
        );

    if (!confirmDelete) {
        return;
    }

    try {

        const response =
            await fetch(
                `/delete-trip/${tripId}`,
                {
                    method: "DELETE"
                }
            );

        const data =
            await response.json();

        alert(data.message);

        if (response.ok) {

            document
                .getElementById("loadTrips")
                .click();
        }

    } catch (error) {

        console.error(
            "Delete Trip Error:",
            error
        );

        alert("Unable to delete trip.");
    }
}
// ==========================================
// SAVE TRIP
// ==========================================

const saveTripButton =
    document.getElementById("saveTrip");

if (saveTripButton) {

    saveTripButton.addEventListener(
        "click",
        async function () {

            const destination =
                document.getElementById(
                    "saveDestination"
                ).value;

            const duration =
                document.getElementById(
                    "saveDuration"
                ).value;

            const budget =
                document.getElementById(
                    "saveBudget"
                ).value;

            const interest =
                document.getElementById(
                    "saveInterest"
                ).value;

            const resultBox =
                document.getElementById(
                    "saveTripResult"
                );


            if (!destination ||
                !duration ||
                !budget ||
                !interest) {

                alert(
                    "Please fill all trip details."
                );

                return;
            }


            resultBox.innerHTML =
                "<p>Saving your trip...</p>";


            try {

                const response =
                    await fetch(
                        "/save-trip",
                        {
                            method: "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body: JSON.stringify({

                                destination:
                                    destination,

                                duration:
                                    duration,

                                budget:
                                    budget,

                                interest:
                                    interest
                            })
                        }
                    );


                const data =
                    await response.json();


                if (!response.ok) {

                    resultBox.innerHTML =
                        `<p>${data.message}</p>`;

                    return;
                }


                resultBox.innerHTML = `
                    <p>
                        ✅ ${data.message}
                    </p>
                `;


                // Clear form

                document.getElementById(
                    "saveDestination"
                ).value = "";

                document.getElementById(
                    "saveDuration"
                ).value = "";

                document.getElementById(
                    "saveBudget"
                ).value = "";

                document.getElementById(
                    "saveInterest"
                ).value = "";


            } catch (error) {

                console.error(
                    "Save Trip Error:",
                    error
                );

                resultBox.innerHTML =
                    "<p>Unable to save trip.</p>";
            }

        }
    );
}
// =========================
// DASHBOARD STATISTICS
// =========================

async function loadDashboardStats() {

    try {

        const response = await fetch("/dashboard-stats");

        const data = await response.json();

        if (!response.ok) {
            console.log(data.message);
            return;
        }

        document.getElementById("totalTrips").textContent =
            data.total_trips;

        document.getElementById("totalBudget").textContent =
            "₹" + data.total_budget.toLocaleString("en-IN");

        document.getElementById("latestDestination").textContent =
            data.latest_destination;

    } catch (error) {

        console.error(
            "Dashboard Stats Error:",
            error
        );

    }
}


// Load statistics when dashboard opens
document.addEventListener("DOMContentLoaded", function () {

    if (document.getElementById("totalTrips")) {
        loadDashboardStats();
    }

});
// =========================
// PROFILE MANAGEMENT
// =========================

async function loadProfile() {

    try {

        const response = await fetch("/profile");
        const data = await response.json();

        if (!response.ok) {
            console.log(data.message);
            return;
        }

        document.getElementById("profileName").value =
            data.full_name;

        document.getElementById("profileEmail").value =
            data.email;

        document.getElementById("profileCreated").textContent =
            data.created_at;

    } catch (error) {

        console.error("Profile Error:", error);

    }
}


const updateProfileButton =
    document.getElementById("updateProfile");

if (updateProfileButton) {

    updateProfileButton.addEventListener(
        "click",
        async function () {

            const name =
                document.getElementById("profileName").value.trim();

            const email =
                document.getElementById("profileEmail").value.trim();

            const resultBox =
                document.getElementById("profileResult");

            if (!name || !email) {
                resultBox.innerHTML =
                    "<p>Please fill all fields.</p>";
                return;
            }

            try {

                const response = await fetch(
                    "/update-profile",
                    {
                        method: "PUT",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            name: name,
                            email: email
                        })
                    }
                );

                const data = await response.json();

                if (!response.ok) {

                    resultBox.innerHTML =
                        `<p>${data.message}</p>`;

                    return;
                }

                resultBox.innerHTML =
                    `<p>✅ ${data.message}</p>`;

            } catch (error) {

                console.error(
                    "Update Profile Error:",
                    error
                );

                resultBox.innerHTML =
                    "<p>Unable to update profile.</p>";
            }
        }
    );

}


// Load profile when dashboard opens
document.addEventListener(
    "DOMContentLoaded",
    function () {

        if (document.getElementById("profileName")) {
            loadProfile();
        }

    }
);


/* ==========================================
   USER SIDEBAR NAVIGATION
========================================== */

const userSidebarItems =
    document.querySelectorAll(".user-sidebar-item");

const userSections =
    document.querySelectorAll(".user-section");

const userPageTitle =
    document.getElementById("userPageTitle");


userSidebarItems.forEach(function(item) {

    item.addEventListener("click", function() {

        const sectionId =
            item.getAttribute("data-section");


        /* Remove active from all buttons */

        userSidebarItems.forEach(function(button) {

            button.classList.remove("active");

        });


        /* Add active to clicked button */

        item.classList.add("active");


        /* Hide all sections */

        userSections.forEach(function(section) {

            section.classList.remove(
                "active-user-section"
            );

        });


        /* Show selected section */

        const selectedSection =
            document.getElementById(sectionId);


        if (selectedSection) {

            selectedSection.classList.add(
                "active-user-section"
            );

        }


        /* Change page title */

        if (sectionId === "userDashboardSection") {

            userPageTitle.textContent =
                "Dashboard";

        }

        else if (sectionId === "plannerSection") {

            userPageTitle.textContent =
                "AI Trip Planner";

        }

        else if (sectionId === "myTripsSection") {

            userPageTitle.textContent =
                "My Trips";

        }

        else if (sectionId === "destinationsSection") {

            userPageTitle.textContent =
                "Destinations";

        }

        else if (sectionId === "budgetSection") {

            userPageTitle.textContent =
                "Budget Planner";

        }

        else if (sectionId === "profileSection") {

            userPageTitle.textContent =
                "My Profile";

        }

    });

});


/* ==========================================
   QUICK ACTION BUTTONS
========================================== */

const userActionButtons =
    document.querySelectorAll(".user-action-btn");


userActionButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        const target =
            button.getAttribute("data-target");


        const sidebarButton =
            document.querySelector(
                `.user-sidebar-item[data-section="${target}"]`
            );


        if (sidebarButton) {

            sidebarButton.click();

        }

    });

});

// ==========================================
// MY TRIPS
// ==========================================

let myTripsData = [];


async function loadMyTrips() {

    const resultBox =
        document.getElementById("myTripsResult");

    if (!resultBox) return;


    resultBox.innerHTML = `
        <div class="my-trips-loading">
            <p>⏳ Loading your trips...</p>
        </div>
    `;


    try {

        const response =
            await fetch("/my-trips");


        const data =
            await response.json();


        console.log("MY TRIPS RESPONSE:", data);


        if (!response.ok) {

            resultBox.innerHTML = `
                <div class="my-trips-message">
                    <h3>❌ Unable to load trips</h3>
                    <p>${data.message || "Please login again."}</p>
                </div>
            `;

            return;
        }


        myTripsData = data.trips || [];


        renderMyTrips();


    } catch (error) {

        console.error(
            "My Trips Error:",
            error
        );


        resultBox.innerHTML = `
            <div class="my-trips-message">

                <h3>❌ Something went wrong</h3>

                <p>
                    Unable to connect with the server.
                </p>

            </div>
        `;

    }

}


function renderMyTrips() {

    const resultBox =
        document.getElementById("myTripsResult");

    if (!resultBox) return;


    if (myTripsData.length === 0) {

        resultBox.innerHTML = `

            <div class="my-trips-empty">

                <div class="empty-trip-icon">
                    ✈️
                </div>

                <h3>No Trips Yet</h3>

                <p>
                    You haven't saved any trips yet.
                </p>

                <button
                    class="primary-btn"
                    data-target="plannerSection"
                    id="startFirstTrip">

                    🤖 Plan Your First Trip

                </button>

            </div>

        `;


        const firstTripButton =
            document.getElementById("startFirstTrip");


        if (firstTripButton) {

            firstTripButton.addEventListener(
                "click",
                function() {

                    const plannerButton =
                        document.querySelector(
                            '.user-sidebar-item[data-section="plannerSection"]'
                        );

                    if (plannerButton) {
                        plannerButton.click();
                    }

                }
            );

        }

        return;
    }


    let html = `
        <div class="my-trips-grid">
    `;


    myTripsData.forEach(function(trip) {

        html += `

            <div class="my-trip-card">

                <div class="my-trip-card-header">

                    <div class="my-trip-icon">
                        📍
                    </div>

                    <span class="trip-status">
                        Saved
                    </span>

                </div>


                <h3>
                    ${trip.destination}
                </h3>


                <div class="my-trip-info">

                    <div>
                        <span>📅 Duration</span>
                        <strong>
                            ${trip.duration} Days
                        </strong>
                    </div>


                    <div>
                        <span>💰 Budget</span>
                        <strong>
                            ₹${Number(trip.budget).toLocaleString("en-IN")}
                        </strong>
                    </div>


                    <div>
                        <span>❤️ Interest</span>
                        <strong>
                            ${trip.interest || "General"}
                        </strong>
                    </div>

                </div>


                <div class="my-trip-date">

                    Created:
                    ${trip.created_at || "N/A"}

                </div>


                <button
                    class="delete-trip-btn"
                    onclick="deleteMyTrip(${trip.id})">

                    🗑️ Delete Trip

                </button>

            </div>

        `;

    });


    html += `
        </div>
    `;


    resultBox.innerHTML = html;

}


async function deleteMyTrip(tripId) {

    const confirmDelete =
        confirm(
            "Are you sure you want to delete this trip?"
        );


    if (!confirmDelete) return;


    try {

        const response =
            await fetch(
                `/delete-trip/${tripId}`,
                {
                    method: "DELETE"
                }
            );


        const data =
            await response.json();


        alert(data.message);


        if (response.ok) {

            await loadMyTrips();

            // Dashboard statistics refresh
            if (typeof loadDashboardStats === "function") {
                loadDashboardStats();
            }

        }


    } catch (error) {

        console.error(
            "Delete Trip Error:",
            error
        );

        alert(
            "Unable to delete trip."
        );

    }

}


// Refresh button

const refreshMyTrips =
    document.getElementById("refreshMyTrips");


if (refreshMyTrips) {

    refreshMyTrips.addEventListener(
        "click",
        loadMyTrips
    );

}


// Load trips when page opens

document.addEventListener(
    "DOMContentLoaded",
    function() {

        loadMyTrips();

    }
);


// ==========================================
// DESTINATION SEARCH & FILTER
// ==========================================

const destinationSearch =
    document.getElementById("destinationSearch");

const destinationCategory =
    document.getElementById("destinationCategory");


function filterUserDestinations() {

    const cards =
        document.querySelectorAll(
            ".destination-user-card"
        );

    const search =
        destinationSearch
            ? destinationSearch.value
                .toLowerCase()
                .trim()
            : "";

    const category =
        destinationCategory
            ? destinationCategory.value
            : "all";


    cards.forEach(function(card) {

        const name =
            card
                .getAttribute("data-name")
                .toLowerCase();

        const cardCategory =
            card.getAttribute("data-category");


        const matchesSearch =
            name.includes(search);

        const matchesCategory =
            category === "all" ||
            cardCategory === category;


        if (
            matchesSearch &&
            matchesCategory
        ) {

            card.style.display = "";

        } else {

            card.style.display = "none";

        }

    });

}


if (destinationSearch) {

    destinationSearch.addEventListener(
        "input",
        filterUserDestinations
    );

}


if (destinationCategory) {

    destinationCategory.addEventListener(
        "change",
        filterUserDestinations
    );

}




// ==========================================
// EXPLORE DESTINATION DETAILS
// ==========================================

const placeDetails = {

    Goa: {
        image: "/static/images/goa.jpg",
        category: "Beach",
        location: "Goa, India",
        budget: "Medium",
        bestTime: "November - February",
        description: "Goa is famous for beautiful beaches, relaxing holidays, nightlife, water activities and Portuguese heritage.",
        attractions: [
            "Baga Beach",
            "Calangute Beach",
            "Fort Aguada",
            "Basilica of Bom Jesus"
        ]
    },

    Manali: {
        image: "/static/images/manali.jpg",
        category: "Mountain",
        location: "Himachal Pradesh, India",
        budget: "Medium",
        bestTime: "October - June",
        description: "Manali is a beautiful mountain destination known for snow, valleys, adventure activities and scenic landscapes.",
        attractions: [
            "Solang Valley",
            "Rohtang Pass",
            "Hadimba Temple",
            "Mall Road"
        ]
    },

    Jaipur: {
        image: "/static/images/jaipur.jpg",
        category: "Historical",
        location: "Rajasthan, India",
        budget: "Low",
        bestTime: "October - March",
        description: "Jaipur, the Pink City, is famous for royal palaces, forts, colourful markets and rich Rajasthani culture.",
        attractions: [
            "Amber Fort",
            "Hawa Mahal",
            "City Palace",
            "Jantar Mantar"
        ]
    },

    Kerala: {
        image: "/static/images/kerala.jpg",
        category: "Nature",
        location: "Kerala, India",
        budget: "High",
        bestTime: "September - March",
        description: "Kerala is known for backwaters, greenery, beaches, hill stations and peaceful natural surroundings.",
        attractions: [
            "Alleppey Backwaters",
            "Munnar",
            "Kovalam Beach",
            "Thekkady"
        ]
    },

    Rishikesh: {
        image: "/static/images/rishikesh.jpg",
        category: "Adventure",
        location: "Uttarakhand, India",
        budget: "Low",
        bestTime: "September - November",
        description: "Rishikesh is popular for adventure activities, river rafting, yoga, temples and beautiful Himalayan surroundings.",
        attractions: [
            "River Rafting",
            "Laxman Jhula",
            "Ram Jhula",
            "Ganga Aarti"
        ]
    },

    Udaipur: {
        image: "/static/images/udaipur.jpg",
        category: "Historical",
        location: "Rajasthan, India",
        budget: "Medium",
        bestTime: "October - March",
        description: "Udaipur is famous for beautiful lakes, royal palaces, heritage architecture and romantic scenic views.",
        attractions: [
            "City Palace",
            "Lake Pichola",
            "Sajjangarh Palace",
            "Fateh Sagar Lake"
        ]
    },

    Shimla: {
        image: "/static/images/shimla.jpg",
        category: "Mountain",
        location: "Himachal Pradesh, India",
        budget: "Medium",
        bestTime: "March - June",
        description: "Shimla is a popular hill station known for pleasant weather, mountains, colonial architecture and scenic views.",
        attractions: [
            "Mall Road",
            "The Ridge",
            "Kufri",
            "Jakhu Temple"
        ]
    },

    Varanasi: {
        image: "/static/images/varanasi.jpg",
        category: "Historical",
        location: "Uttar Pradesh, India",
        budget: "Low",
        bestTime: "October - March",
        description: "Varanasi is one of India's oldest cities and is famous for its ghats, temples, spiritual atmosphere and Ganga Aarti.",
        attractions: [
            "Dashashwamedh Ghat",
            "Kashi Vishwanath Temple",
            "Assi Ghat",
            "Sarnath"
        ]
    },

    Srinagar: {
        image: "/static/images/srinagar.jpg",
        category: "Nature",
        location: "Jammu & Kashmir, India",
        budget: "High",
        bestTime: "April - October",
        description: "Srinagar is famous for Dal Lake, houseboats, gardens and beautiful Himalayan scenery.",
        attractions: [
            "Dal Lake",
            "Mughal Gardens",
            "Shikara Ride",
            "Gulmarg"
        ]
    },

    "Leh-Ladakh": {
        image: "/static/images/leh.jpg",
        category: "Adventure",
        location: "Ladakh, India",
        budget: "High",
        bestTime: "May - September",
        description: "Leh-Ladakh offers dramatic mountain landscapes, high-altitude lakes, monasteries and unforgettable road trips.",
        attractions: [
            "Pangong Lake",
            "Nubra Valley",
            "Magnetic Hill",
            "Shanti Stupa"
        ]
    },

    Darjeeling: {
        image: "/static/images/darjeeling.jpg",
        category: "Mountain",
        location: "West Bengal, India",
        budget: "Medium",
        bestTime: "March - May",
        description: "Darjeeling is famous for tea gardens, mountain views, toy trains and beautiful sunrise views.",
        attractions: [
            "Tiger Hill",
            "Batasia Loop",
            "Darjeeling Himalayan Railway",
            "Tea Gardens"
        ]
    },

    Amritsar: {
        image: "/static/images/amritsar.jpg",
        category: "Historical",
        location: "Punjab, India",
        budget: "Low",
        bestTime: "October - March",
        description: "Amritsar is known for its historical and cultural attractions, especially the Golden Temple.",
        attractions: [
            "Golden Temple",
            "Jallianwala Bagh",
            "Wagah Border",
            "Partition Museum"
        ]
    },

    Andaman: {
        image: "/static/images/andaman.jpg",
        category: "Beach",
        location: "Andaman & Nicobar Islands, India",
        budget: "High",
        bestTime: "October - May",
        description: "Andaman is known for beautiful beaches, coral reefs, water sports and clear blue water.",
        attractions: [
            "Radhanagar Beach",
            "Cellular Jail",
            "Ross Island",
            "Scuba Diving"
        ]
    }

};


// ==========================================
// OPEN PLACE DETAILS
// ==========================================

function explorePlace(placeName) {

    const place = placeDetails[placeName];

    if (!place) {
        alert("Destination details not available.");
        return;
    }

    document.getElementById("placeExploreImage").src = place.image;

    document.getElementById("placeExploreCategory").textContent =
        place.category;

    document.getElementById("placeExploreName").textContent =
        placeName;

    document.getElementById("placeExploreDescription").textContent =
        place.description;

    document.getElementById("placeExploreLocation").textContent =
        place.location;

    document.getElementById("placeExploreBudget").textContent =
        place.budget;

    document.getElementById("placeExploreBestTime").textContent =
        place.bestTime;


    const attractionsList =
        document.getElementById("placeExploreAttractions");

    attractionsList.innerHTML = "";

    place.attractions.forEach(function(attraction) {

        const li = document.createElement("li");

        li.textContent = attraction;

        attractionsList.appendChild(li);

    });


    document.getElementById("placeExploreModal")
        .classList.add("show");
}


// ==========================================
// CLOSE PLACE MODAL
// ==========================================

function closePlaceExplore() {

    document.getElementById("placeExploreModal")
        .classList.remove("show");
}


// ==========================================
// CLOSE USING X BUTTON
// ==========================================

const closePlaceExploreButton =
    document.getElementById("closePlaceExplore");

if (closePlaceExploreButton) {

    closePlaceExploreButton.addEventListener(
        "click",
        closePlaceExplore
    );

}


// ==========================================
// CLOSE WHEN CLICKING OUTSIDE
// ==========================================

const placeExploreModal =
    document.getElementById("placeExploreModal");

if (placeExploreModal) {

    placeExploreModal.addEventListener(
        "click",
        function(event) {

            if (event.target === placeExploreModal) {
                closePlaceExplore();
            }

        }
    );

}




// ==========================================
// SAVE TRIP FORM
// ==========================================

function openSaveTripForm(destination) {

    const modal = document.getElementById("saveTripModal");
    const destinationInput =
        document.getElementById("saveTripDestination");

    if (!modal || !destinationInput) {
        console.error("Save Trip modal not found.");
        return;
    }

    // Set selected destination
    destinationInput.value = destination;

    // Open modal
    modal.classList.add("show");
}


// ==========================================
// CLOSE SAVE TRIP MODAL
// ==========================================

function closeSaveTripForm() {

    const modal = document.getElementById("saveTripModal");

    if (modal) {
        modal.classList.remove("show");
    }
}


// ==========================================
// CLOSE BUTTON
// ==========================================

const closeSaveTripModal =
    document.getElementById("closeSaveTripModal");

if (closeSaveTripModal) {

    closeSaveTripModal.addEventListener(
        "click",
        closeSaveTripForm
    );

}


// ==========================================
// CLOSE WHEN CLICKING OUTSIDE
// ==========================================

const saveTripModal =
    document.getElementById("saveTripModal");

if (saveTripModal) {

    saveTripModal.addEventListener(
        "click",
        function(event) {

            if (event.target === saveTripModal) {
                closeSaveTripForm();
            }

        }
    );

}
// ==========================================
// SAVE TRIP TO DATABASE
// ==========================================

const saveTripForm = document.getElementById("saveTripForm");

if (saveTripForm) {

    saveTripForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const destination =
            document.getElementById("saveTripDestination").value;

        const duration =
            document.getElementById("saveTripDuration").value;

        const budget =
            document.getElementById("saveTripBudget").value;

        const interest =
            document.getElementById("saveTripInterest").value;


        // Validation

        if (!destination || !duration || !budget || !interest) {

            alert("Please fill all trip details.");

            return;
        }


        try {

            const response = await fetch("/save-trip", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    destination: destination,
                    duration: Number(duration),
                    budget: Number(budget),
                    interest: interest

                })

            });


            const data = await response.json();

            console.log("SAVE TRIP RESPONSE:", data);


            if (!response.ok) {

                alert(
                    data.message ||
                    "Unable to save trip."
                );

                return;
            }


            alert("✅ Trip saved successfully!");


            // Close modal

            closeSaveTripForm();


            // Reset form

            saveTripForm.reset();


            // Refresh My Trips

            if (typeof loadMyTrips === "function") {

                loadMyTrips();

            }


            // Refresh dashboard statistics

            if (typeof loadDashboardStats === "function") {

                loadDashboardStats();

            }

        }

        catch (error) {

            console.error(
                "SAVE TRIP ERROR:",
                error
            );

            alert(
                "❌ Unable to connect with server."
            );

        }

    });

}




// ==========================================
// BUDGET PLANNER
// ==========================================

const calculateBudgetBtn =
    document.getElementById("calculateBudgetBtn");

if (calculateBudgetBtn) {

    calculateBudgetBtn.addEventListener(
        "click",
        function () {

            const totalBudget =
                Number(
                    document.getElementById(
                        "totalBudget"
                    ).value
                );

            const accommodation =
                Number(
                    document.getElementById(
                        "accommodationBudget"
                    ).value
                ) || 0;

            const food =
                Number(
                    document.getElementById(
                        "foodBudget"
                    ).value
                ) || 0;

            const transport =
                Number(
                    document.getElementById(
                        "transportBudget"
                    ).value
                ) || 0;

            const activities =
                Number(
                    document.getElementById(
                        "activityBudget"
                    ).value
                ) || 0;


            // Check total budget

            if (totalBudget <= 0) {

                alert(
                    "Please enter a valid total budget."
                );

                return;
            }


            // Calculate total expenses

            const totalExpenses =
                accommodation +
                food +
                transport +
                activities;


            const remaining =
                totalBudget -
                totalExpenses;


            const result =
                document.getElementById(
                    "budgetResult"
                );


            if (remaining >= 0) {

                result.innerHTML = `

                    <h3>💰 Budget Summary</h3>

                    <div class="budget-card">

                        <p>
                            <strong>Total Budget:</strong>
                            ₹${totalBudget.toLocaleString("en-IN")}
                        </p>

                        <p>
                            <strong>Accommodation:</strong>
                            ₹${accommodation.toLocaleString("en-IN")}
                        </p>

                        <p>
                            <strong>Food:</strong>
                            ₹${food.toLocaleString("en-IN")}
                        </p>

                        <p>
                            <strong>Transport:</strong>
                            ₹${transport.toLocaleString("en-IN")}
                        </p>

                        <p>
                            <strong>Activities:</strong>
                            ₹${activities.toLocaleString("en-IN")}
                        </p>

                        <hr>

                        <p>
                            <strong>Total Expenses:</strong>
                            ₹${totalExpenses.toLocaleString("en-IN")}
                        </p>

                        <p>
                            <strong>Remaining Budget:</strong>
                            ₹${remaining.toLocaleString("en-IN")}
                        </p>

                    </div>

                `;

            } else {

                result.innerHTML = `

                    <h3>⚠️ Budget Exceeded</h3>

                    <p>
                        Your total expenses are
                        ₹${Math.abs(remaining).toLocaleString("en-IN")}
                        more than your budget.
                    </p>

                    <p>
                        <strong>Total Budget:</strong>
                        ₹${totalBudget.toLocaleString("en-IN")}
                    </p>

                    <p>
                        <strong>Total Expenses:</strong>
                        ₹${totalExpenses.toLocaleString("en-IN")}
                    </p>

                `;
            }

        }
    );
}


// ==========================================
// PROFILE
// ==========================================

async function loadProfile() {

    try {

        const response =
            await fetch("/profile");

        const data =
            await response.json();


        if (!response.ok) {

            alert(data.message);

            return;
        }


        const user = data.user;


        document.getElementById(
            "profileName"
        ).textContent =
            user.full_name;


        document.getElementById(
            "profileEmail"
        ).textContent =
            user.email;


        document.getElementById(
            "profileFullName"
        ).value =
            user.full_name;


        document.getElementById(
            "profileEmailInput"
        ).value =
            user.email;


        document.getElementById(
            "profileCreatedAt"
        ).value =
            user.created_at;


    } catch (error) {

        console.error(
            "Profile Loading Error:",
            error
        );

    }
}


// ==========================================
// PROFILE
// ==========================================

async function loadProfile() {

    try {

        const response =
            await fetch("/profile");

        const data =
            await response.json();


        if (!response.ok) {

            alert(data.message);

            return;
        }


        const user = data.user;


        document.getElementById(
            "profileName"
        ).textContent =
            user.full_name;


        document.getElementById(
            "profileEmail"
        ).textContent =
            user.email;


        document.getElementById(
            "profileFullName"
        ).value =
            user.full_name;


        document.getElementById(
            "profileEmailInput"
        ).value =
            user.email;


        document.getElementById(
            "profileCreatedAt"
        ).value =
            user.created_at;


    } catch (error) {

        console.error(
            "Profile Loading Error:",
            error
        );

    }
}


// ==========================================
// UPDATE PROFILE
// ==========================================

const updateProfileBtn =
    document.getElementById(
        "updateProfileBtn"
    );


if (updateProfileBtn) {

    updateProfileBtn.addEventListener(
        "click",
        async function () {

            const name =
                document.getElementById(
                    "profileFullName"
                ).value.trim();


            if (!name) {

                alert(
                    "Please enter your name."
                );

                return;
            }


            try {

                const response =
                    await fetch(
                        "/update-profile",
                        {
                            method: "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body:
                                JSON.stringify({
                                    name: name
                                })
                        }
                    );


                const data =
                    await response.json();


                if (!response.ok) {

                    alert(
                        data.message
                    );

                    return;
                }


                document.getElementById(
                    "profileName"
                ).textContent = name;


                alert(
                    "Profile updated successfully!"
                );


            } catch (error) {

                console.error(
                    "Profile Update Error:",
                    error
                );

                alert(
                    "Unable to update profile."
                );

            }

        }
    );
}


// ==========================================
// LOAD PROFILE
// ==========================================

if (
    document.getElementById(
        "profileSection"
    )
) {

    loadProfile();

}