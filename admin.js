// =========================
// ADMIN SIDEBAR NAVIGATION
// =========================

const sidebarItems =
    document.querySelectorAll(".sidebar-item");

const adminSections =
    document.querySelectorAll(".admin-section");

const pageTitle =
    document.getElementById("pageTitle");


sidebarItems.forEach(function(item) {

    item.addEventListener("click", function() {

        const sectionId =
            item.getAttribute("data-section");


        // Remove active from all buttons

        sidebarItems.forEach(function(button) {

            button.classList.remove("active");

        });


        // Add active to clicked button

        item.classList.add("active");


        // Hide all sections

        adminSections.forEach(function(section) {

            section.classList.remove(
                "active-section"
            );

        });


        // Show selected section

        const selectedSection =
            document.getElementById(sectionId);


        if (selectedSection) {

            selectedSection.classList.add(
                "active-section"
            );

        }


        // Change page title

        if (sectionId === "dashboardSection") {

            pageTitle.textContent =
                "Admin Dashboard";

        }

        else if (sectionId === "usersSection") {

            pageTitle.textContent =
                "User Management";

        }

        else if (sectionId === "destinationsSection") {

            pageTitle.textContent =
                "Destination Management";

        }

        else if (sectionId === "tripsSection") {

            pageTitle.textContent =
                "Trip Management";

        }

        else if (sectionId === "settingsSection") {

            pageTitle.textContent =
                "Settings";

        }

    });

});

// =========================
// ADMIN STATISTICS
// =========================

async function loadAdminStats() {

    try {

        const response =
            await fetch("/admin-stats");

        const data =
            await response.json();

        if (!response.ok) {

            console.log(data.message);
            return;

        }

        document.getElementById(
            "adminTotalUsers"
        ).textContent = data.total_users;


        document.getElementById(
            "adminTotalTrips"
        ).textContent = data.total_trips;


        document.getElementById(
            "adminTotalDestinations"
        ).textContent =
            data.total_destinations;


        document.getElementById(
            "adminTotalBudget"
        ).textContent =
            "₹" +
            data.total_budget.toLocaleString("en-IN");

    }

    catch (error) {

        console.error(
            "Admin Stats Error:",
            error
        );

    }
}


document.addEventListener(
    "DOMContentLoaded",
    function () {

        loadAdminStats();

    }
);





// =========================
// ADMIN USER MANAGEMENT
// =========================

const loadAdminUsersButton =
    document.getElementById("loadAdminUsers");


if (loadAdminUsersButton) {

    loadAdminUsersButton.addEventListener(
        "click",
        async function () {

            const resultBox =
                document.getElementById("adminUsersResult");

            resultBox.innerHTML =
                "<p>Loading users...</p>";

            try {

                const response =
                    await fetch("/admin-users");

                const data =
                    await response.json();

                if (!response.ok) {

                    resultBox.innerHTML =
                        `<p>${data.message}</p>`;

                    return;
                }


                if (data.users.length === 0) {

                    resultBox.innerHTML =
                        "<p>No users found.</p>";

                    return;
                }


                let html = `
                    <div class="users-table-container">

                        <table class="users-table">

                            <thead>

                                <tr>
                                    <th>ID</th>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Created</th>
                                    <th>Action</th>
                                </tr>

                            </thead>

                            <tbody>
                `;


                data.users.forEach(function(user) {

                    html += `
                        <tr>

                            <td>${user.id}</td>

                            <td>
                                ${user.full_name}
                            </td>

                            <td>
                                ${user.email}
                            </td>

                            <td>
                                <span class="role-badge">
                                    ${user.role}
                                </span>
                            </td>

                            <td>
                                ${user.created_at}
                            </td>

                            <td>

                                ${
                                    user.id ===
                                    getCurrentUserId()
                                    ? "<span>Current Admin</span>"
                                    :
                                    `<button
                                        class="delete-user-btn"
                                        onclick="deleteAdminUser(${user.id})">
                                        Delete
                                    </button>`
                                }

                            </td>

                        </tr>
                    `;

                });


                html += `
                            </tbody>

                        </table>

                    </div>
                `;

                resultBox.innerHTML = html;

            }

            catch (error) {

                console.error(
                    "Admin Users Error:",
                    error
                );

                resultBox.innerHTML =
                    "<p>Unable to load users.</p>";

            }

        }
    );

}


function getCurrentUserId() {

    const element =
        document.getElementById("currentAdminId");

    return parseInt(element.value);

}


async function deleteAdminUser(userId) {

    const confirmDelete =
        confirm(
            "Are you sure you want to delete this user?"
        );

    if (!confirmDelete) {
        return;
    }


    try {

        const response =
            await fetch(
                `/admin-delete-user/${userId}`,
                {
                    method: "DELETE"
                }
            );


        const data =
            await response.json();


        alert(data.message);


        if (response.ok) {

            document
                .getElementById("loadAdminUsers")
                .click();

        }

    }

    catch (error) {

        console.error(
            "Delete User Error:",
            error
        );

        alert(
            "Unable to delete user."
        );

    }

}

// =========================
// DESTINATION MANAGEMENT
// =========================

const showDestinationForm =
    document.getElementById("showDestinationForm");

const destinationForm =
    document.getElementById("destinationForm");

const cancelDestination =
    document.getElementById("cancelDestination");


if (showDestinationForm) {

    showDestinationForm.addEventListener(
        "click",
        function () {

            destinationForm.style.display = "block";

        }
    );

}


if (cancelDestination) {

    cancelDestination.addEventListener(
        "click",
        function () {

            destinationForm.style.display = "none";

        }
    );

}


// ADD DESTINATION

const addDestination =
    document.getElementById("addDestination");


if (addDestination) {

    addDestination.addEventListener(
        "click",
        async function () {

            const name =
                document.getElementById(
                    "destinationName"
                ).value.trim();

            const state =
                document.getElementById(
                    "destinationState"
                ).value.trim();

            const category =
                document.getElementById(
                    "destinationCategory"
                ).value;

            const budget =
                document.getElementById(
                    "destinationBudget"
                ).value;

            const bestFor =
                document.getElementById(
                    "destinationBestFor"
                ).value.trim();

            const description =
                document.getElementById(
                    "destinationDescription"
                ).value.trim();

            const resultBox =
                document.getElementById(
                    "destinationFormResult"
                );


            if (!name || !state || !category || !budget) {

                resultBox.innerHTML =
                    "<p>Please fill all required fields.</p>";

                return;
            }


            try {

                const response =
                    await fetch(
                        "/admin-add-destination",
                        {
                            method: "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body: JSON.stringify({

                                name: name,
                                state: state,
                                category: category,
                                budget: budget,
                                best_for: bestFor,
                                description: description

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


                resultBox.innerHTML =
                    `<p>✅ ${data.message}</p>`;


                // Clear form

                document.getElementById(
                    "destinationName"
                ).value = "";

                document.getElementById(
                    "destinationState"
                ).value = "";

                document.getElementById(
                    "destinationCategory"
                ).value = "";

                document.getElementById(
                    "destinationBudget"
                ).value = "";

                document.getElementById(
                    "destinationBestFor"
                ).value = "";

                document.getElementById(
                    "destinationDescription"
                ).value = "";


                // Refresh list

                document
                    .getElementById(
                        "loadDestinations"
                    )
                    .click();

            }

            catch (error) {

                console.error(
                    "Add Destination Error:",
                    error
                );

                resultBox.innerHTML =
                    "<p>Unable to add destination.</p>";

            }

        }
    );

}


// LOAD DESTINATIONS

const loadDestinations =
    document.getElementById("loadDestinations");


if (loadDestinations) {

    loadDestinations.addEventListener(
        "click",
        async function () {

            const resultBox =
                document.getElementById(
                    "adminDestinationsResult"
                );

            resultBox.innerHTML =
                "<p>Loading destinations...</p>";


            try {

                const response =
                    await fetch(
                        "/admin-destinations"
                    );

                const data =
                    await response.json();


                if (!response.ok) {

                    resultBox.innerHTML =
                        `<p>${data.message}</p>`;

                    return;
                }


                if (data.destinations.length === 0) {

                    resultBox.innerHTML =
                        "<p>No destinations found.</p>";

                    return;
                }


                let html = `
                    <div class="destination-table-container">

                        <table class="users-table">

                            <thead>

                                <tr>
                                    <th>ID</th>
                                    <th>Destination</th>
                                    <th>State</th>
                                    <th>Category</th>
                                    <th>Budget</th>
                                    <th>Best For</th>
                                    <th>Action</th>
                                </tr>

                            </thead>

                            <tbody>
                `;


                data.destinations.forEach(
                    function(destination) {

                        html += `

                            <tr>

                                <td>
                                    ${destination.id}
                                </td>

                                <td>
                                    ${destination.name}
                                </td>

                                <td>
                                    ${destination.state || "-"}
                                </td>

                                <td>
                                    ${destination.category || "-"}
                                </td>

                                <td>
                                    ${destination.budget || "-"}
                                </td>

                                <td>
                                    ${destination.best_for || "-"}
                                </td>

                                <td>

                                    <button
                                        class="delete-user-btn"
                                        onclick="deleteDestination(
                                            ${destination.id}
                                        )"
                                    >
                                        Delete
                                    </button>

                                </td>

                            </tr>

                        `;

                    }
                );


                html += `
                            </tbody>

                        </table>

                    </div>
                `;


                resultBox.innerHTML = html;

            }

            catch (error) {

                console.error(
                    "Load Destinations Error:",
                    error
                );

                resultBox.innerHTML =
                    "<p>Unable to load destinations.</p>";

            }

        }
    );

}


// DELETE DESTINATION

async function deleteDestination(destinationId) {

    const confirmDelete =
        confirm(
            "Are you sure you want to delete this destination?"
        );


    if (!confirmDelete) {
        return;
    }


    try {

        const response =
            await fetch(
                `/admin-delete-destination/${destinationId}`,
                {
                    method: "DELETE"
                }
            );


        const data =
            await response.json();


        alert(data.message);


        if (response.ok) {

            document
                .getElementById(
                    "loadDestinations"
                )
                .click();

        }

    }

    catch (error) {

        console.error(
            "Delete Destination Error:",
            error
        );

        alert(
            "Unable to delete destination."
        );

    }

}


// =========================
// TRIP MANAGEMENT
// =========================

const loadAdminTrips =
    document.getElementById("loadAdminTrips");


if (loadAdminTrips) {

    loadAdminTrips.addEventListener(
        "click",
        async function () {

            const resultBox =
                document.getElementById(
                    "adminTripsResult"
                );

            resultBox.innerHTML =
                "<p>Loading trips...</p>";

            try {

                const response =
                    await fetch("/admin-trips");

                const data =
                    await response.json();

                if (!response.ok) {

                    resultBox.innerHTML =
                        `<p>${data.message}</p>`;

                    return;
                }

                if (data.trips.length === 0) {

                    resultBox.innerHTML =
                        "<p>No trips found.</p>";

                    return;
                }

                let html = `
                    <div class="admin-trip-table-container">

                        <table class="users-table">

                            <thead>

                                <tr>
                                    <th>ID</th>
                                    <th>User</th>
                                    <th>Email</th>
                                    <th>Destination</th>
                                    <th>Duration</th>
                                    <th>Budget</th>
                                    <th>Interest</th>
                                    <th>Created</th>
                                    <th>Action</th>
                                </tr>

                            </thead>

                            <tbody>
                `;

                data.trips.forEach(
                    function(trip) {

                        html += `
                            <tr>

                                <td>
                                    ${trip.id}
                                </td>

                                <td>
                                    ${trip.full_name}
                                </td>

                                <td>
                                    ${trip.email}
                                </td>

                                <td>
                                    ${trip.destination}
                                </td>

                                <td>
                                    ${trip.duration} Days
                                </td>

                                <td>
                                    ₹${Number(
                                        trip.budget
                                    ).toLocaleString("en-IN")}
                                </td>

                                <td>
                                    ${trip.interest || "-"}
                                </td>

                                <td>
                                    ${trip.created_at}
                                </td>

                                <td>

                                    <button
                                        class="delete-user-btn"
                                        onclick="deleteAdminTrip(${trip.id})"
                                    >
                                        Delete
                                    </button>

                                </td>

                            </tr>
                        `;

                    }
                );

                html += `
                            </tbody>

                        </table>

                    </div>
                `;

                resultBox.innerHTML = html;

            } catch (error) {

                console.error(
                    "Load Admin Trips Error:",
                    error
                );

                resultBox.innerHTML =
                    "<p>Unable to load trips.</p>";

            }

        }
    );

}


// DELETE ADMIN TRIP

async function deleteAdminTrip(tripId) {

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
                `/admin-delete-trip/${tripId}`,
                {
                    method: "DELETE"
                }
            );

        const data =
            await response.json();

        alert(data.message);

        if (response.ok) {

            document
                .getElementById("loadAdminTrips")
                .click();

        }

    } catch (error) {

        console.error(
            "Delete Admin Trip Error:",
            error
        );

        alert(
            "Unable to delete trip."
        );

    }

}


// =========================
// RECENT TRIPS
// =========================

async function loadRecentTrips() {

    const resultBox =
        document.getElementById(
            "recentTripsResult"
        );

    if (!resultBox) {
        return;
    }

    try {

        const response =
            await fetch(
                "/admin-recent-trips"
            );

        const data =
            await response.json();

        if (!response.ok) {

            resultBox.innerHTML =
                `<p>${data.message}</p>`;

            return;
        }

        if (data.trips.length === 0) {

            resultBox.innerHTML =
                "<p>No trips available yet.</p>";

            return;
        }


        let html = `
            <div class="recent-trip-list">
        `;


        data.trips.forEach(
            function(trip) {

                html += `
                    <div class="recent-trip-item">

                        <div class="trip-info">

                            <strong>
                                ${trip.destination}
                            </strong>

                            <span>
                                ${trip.full_name}
                            </span>

                        </div>


                        <div class="trip-details">

                            <span>
                                ${trip.duration} Days
                            </span>

                            <span>
                                ₹${Number(
                                    trip.budget
                                ).toLocaleString("en-IN")}
                            </span>

                        </div>

                    </div>
                `;

            }
        );


        html += `
            </div>
        `;

        resultBox.innerHTML = html;

    } catch (error) {

        console.error(
            "Recent Trips Error:",
            error
        );

        resultBox.innerHTML =
            "<p>Unable to load recent trips.</p>";

    }
}


// Load recent trips when admin page opens

document.addEventListener(
    "DOMContentLoaded",
    function() {

        loadRecentTrips();

    }
);



// =========================
// QUICK ACTIONS
// =========================

const quickActionButtons =
    document.querySelectorAll(
        ".quick-action-btn"
    );


quickActionButtons.forEach(
    function(button) {

        button.addEventListener(
            "click",
            function() {

                const target =
                    button.getAttribute(
                        "data-target"
                    );

                const sidebarButton =
                    document.querySelector(
                        `.sidebar-item[data-section="${target}"]`
                    );

                if (sidebarButton) {

                    sidebarButton.click();

                }

            }
        );

    }
);


const viewAllTrips =
    document.getElementById(
        "viewAllTrips"
    );


if (viewAllTrips) {

    viewAllTrips.addEventListener(
        "click",
        function() {

            const tripsButton =
                document.querySelector(
                    '.sidebar-item[data-section="tripsSection"]'
                );

            if (tripsButton) {

                tripsButton.click();

            }

        }
    );

}

// ==========================================
// ADMIN SETTINGS TABS
// ==========================================

const settingsMenuItems =
    document.querySelectorAll(
        ".settings-menu-item"
    );


const settingsPanels =
    document.querySelectorAll(
        ".settings-panel"
    );


settingsMenuItems.forEach(
    function(button) {

        button.addEventListener(
            "click",
            function() {

                const target =
                    this.getAttribute(
                        "data-settings"
                    );


                settingsMenuItems.forEach(
                    function(item) {

                        item.classList.remove(
                            "active"
                        );

                    }
                );


                settingsPanels.forEach(
                    function(panel) {

                        panel.classList.remove(
                            "active"
                        );

                    }
                );


                this.classList.add(
                    "active"
                );


                const targetPanel =
                    document.getElementById(
                        target
                    );


                if (targetPanel) {

                    targetPanel.classList.add(
                        "active"
                    );

                }

            }
        );

    }
);

// ==========================================
// LOAD ADMIN SETTINGS
// ==========================================

async function loadAdminSettings() {

    try {

        const response =
            await fetch("/admin/settings");

        const data =
            await response.json();

        if (!response.ok) {

            alert(
                data.message ||
                "Unable to load settings."
            );

            return;
        }

        const settings =
            data.settings;


        // PROFILE

        const adminName =
            document.getElementById(
                "adminName"
            );

        const adminEmail =
            document.getElementById(
                "adminEmail"
            );

        const adminCreatedAt =
            document.getElementById(
                "adminCreatedAt"
            );


        if (adminName) {
            adminName.value =
                settings.full_name;
        }

        if (adminEmail) {
            adminEmail.value =
                settings.email;
        }

        if (adminCreatedAt) {
            adminCreatedAt.value =
                settings.created_at;
        }


        // NOTIFICATIONS

        const emailNotifications =
            document.getElementById(
                "emailNotifications"
            );

        const tripNotifications =
            document.getElementById(
                "tripNotifications"
            );


        if (emailNotifications) {

            emailNotifications.checked =
                Boolean(
                    settings.email_notifications
                );

        }


        if (tripNotifications) {

            tripNotifications.checked =
                Boolean(
                    settings.trip_notifications
                );

        }


        // SYSTEM

        const autoRefresh =
            document.getElementById(
                "autoRefresh"
            );

        const maintenanceMode =
            document.getElementById(
                "maintenanceMode"
            );


        if (autoRefresh) {

            autoRefresh.checked =
                Boolean(
                    settings.auto_refresh
                );

        }


        if (maintenanceMode) {

            maintenanceMode.checked =
                Boolean(
                    settings.maintenance_mode
                );

        }


        // THEME

        applyAdminTheme(
            settings.theme
        );

    }

    catch (error) {

        console.error(
            "Load Settings Error:",
            error
        );

    }

}


// ==========================================
// SAVE ADMIN PROFILE
// ==========================================

const saveAdminProfileBtn =
    document.getElementById(
        "saveAdminProfileBtn"
    );


if (saveAdminProfileBtn) {

    saveAdminProfileBtn.addEventListener(
        "click",
        async function () {

            const name =
                document.getElementById(
                    "adminName"
                ).value.trim();


            if (!name) {

                alert(
                    "Please enter admin name."
                );

                return;
            }


            try {

                const response =
                    await fetch(
                        "/admin/update-profile",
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


                alert(
                    "Admin profile updated successfully."
                );

            }

            catch (error) {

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
// CHANGE PASSWORD
// ==========================================

const changePasswordBtn =
    document.getElementById(
        "changePasswordBtn"
    );


if (changePasswordBtn) {

    changePasswordBtn.addEventListener(
        "click",
        async function () {

            const currentPassword =
                document.getElementById(
                    "currentPassword"
                ).value;

            const newPassword =
                document.getElementById(
                    "newPassword"
                ).value;

            const confirmPassword =
                document.getElementById(
                    "confirmPassword"
                ).value;


            if (
                !currentPassword ||
                !newPassword ||
                !confirmPassword
            ) {

                alert(
                    "Please fill all password fields."
                );

                return;
            }


            if (
                newPassword !==
                confirmPassword
            ) {

                alert(
                    "New passwords do not match."
                );

                return;
            }


            try {

                const response =
                    await fetch(
                        "/admin/change-password",
                        {
                            method: "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body:
                                JSON.stringify({

                                    current_password:
                                        currentPassword,

                                    new_password:
                                        newPassword,

                                    confirm_password:
                                        confirmPassword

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


                alert(
                    "Password changed successfully."
                );


                document.getElementById(
                    "currentPassword"
                ).value = "";

                document.getElementById(
                    "newPassword"
                ).value = "";

                document.getElementById(
                    "confirmPassword"
                ).value = "";

            }

            catch (error) {

                console.error(
                    "Password Error:",
                    error
                );

                alert(
                    "Unable to change password."
                );

            }

        }
    );

}


// ==========================================
// SAVE ALL SETTINGS
// ==========================================

async function saveAllSettings() {

    const emailNotifications =
        document.getElementById(
            "emailNotifications"
        );

    const tripNotifications =
        document.getElementById(
            "tripNotifications"
        );

    const autoRefresh =
        document.getElementById(
            "autoRefresh"
        );

    const maintenanceMode =
        document.getElementById(
            "maintenanceMode"
        );


    const data = {

        email_notifications:
            emailNotifications
                ? emailNotifications.checked
                : true,

        trip_notifications:
            tripNotifications
                ? tripNotifications.checked
                : true,

        auto_refresh:
            autoRefresh
                ? autoRefresh.checked
                : true,

        maintenance_mode:
            maintenanceMode
                ? maintenanceMode.checked
                : false,

        theme:
            document.body.classList.contains(
                "dark-mode"
            )
                ? "dark"
                : "light"

    };


    try {

        const response =
            await fetch(
                "/admin/save-settings",
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body:
                        JSON.stringify(data)
                }
            );


        const result =
            await response.json();


        if (!response.ok) {

            alert(
                result.message
            );

            return false;
        }


        alert(
            "Settings saved successfully."
        );

        return true;

    }

    catch (error) {

        console.error(
            "Save Settings Error:",
            error
        );

        alert(
            "Unable to save settings."
        );

        return false;
    }

}


// ==========================================
// SAVE BUTTON
// ==========================================

const saveSettingsBtn =
    document.getElementById(
        "saveSettingsBtn"
    );


if (saveSettingsBtn) {

    saveSettingsBtn.addEventListener(
        "click",
        saveAllSettings
    );

}


// ==========================================
// SAVE NOTIFICATION BUTTON
// ==========================================

const saveNotificationSettingsBtn =
    document.getElementById(
        "saveNotificationSettingsBtn"
    );


if (saveNotificationSettingsBtn) {

    saveNotificationSettingsBtn.addEventListener(
        "click",
        saveAllSettings
    );

}


// ==========================================
// THEME
// ==========================================

function applyAdminTheme(theme) {

    const lightModeCard =
        document.getElementById(
            "lightModeCard"
        );

    const darkModeCard =
        document.getElementById(
            "darkModeCard"
        );


    if (theme === "dark") {

        document.body.classList.add(
            "dark-mode"
        );

        darkModeCard?.classList.add(
            "selected"
        );

        lightModeCard?.classList.remove(
            "selected"
        );

    }

    else {

        document.body.classList.remove(
            "dark-mode"
        );

        lightModeCard?.classList.add(
            "selected"
        );

        darkModeCard?.classList.remove(
            "selected"
        );

    }

}


// LIGHT MODE

const lightModeCard =
    document.getElementById(
        "lightModeCard"
    );


if (lightModeCard) {

    lightModeCard.addEventListener(
        "click",
        async function () {

            applyAdminTheme(
                "light"
            );

            await saveAllSettings();

        }
    );

}


// DARK MODE

const darkModeCard =
    document.getElementById(
        "darkModeCard"
    );


if (darkModeCard) {

    darkModeCard.addEventListener(
        "click",
        async function () {

            applyAdminTheme(
                "dark"
            );

            await saveAllSettings();

        }
    );

}


// ==========================================
// LOAD SETTINGS ON PAGE LOAD
// ==========================================

if (
    document.getElementById(
        "settingsSection"
    )
) {

    loadAdminSettings();

}