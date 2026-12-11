from werkzeug.security import generate_password_hash, check_password_hash
from flask import Flask, request, jsonify, render_template, session, redirect, url_for
import mysql.connector
from werkzeug.security import generate_password_hash, check_password_hash

from recommendation_model import get_recommendations


app = Flask(__name__)

# Secret key for session
app.secret_key = "smarttravel-ai-secret-key"


# ==========================================
# DATABASE CONNECTION
# ==========================================

def get_db_connection():
    return mysql.connector.connect(
        host="localhost",
        user="root",
        password="",
        database="smarttravel_ai"
    )


# ==========================================
# HOME PAGE
# ==========================================

@app.route("/")
def home():
    return render_template("index.html")


# ==========================================
# REGISTER
# ==========================================

@app.route("/register", methods=["POST"])
def register():

    try:
        data = request.get_json() or {}

        name = data.get("name", "").strip()
        email = data.get("email", "").strip()
        password = data.get("password", "")

        # Check empty fields
        if not name or not email or not password:
            return jsonify({
                "message": "Please fill all fields."
            }), 400

        # Check password length
        if len(password) < 8:
            return jsonify({
                "message": "Password must be at least 8 characters."
            }), 400

        # Hash password
        password_hash = generate_password_hash(password)

        # Connect to database
        conn = get_db_connection()
        cursor = conn.cursor()

        # Insert user into database
        cursor.execute(
            """
            INSERT INTO users
            (full_name, email, password_hash)
            VALUES (%s, %s, %s)
            """,
            (name, email, password_hash)
        )

        # Save changes
        conn.commit()

        cursor.close()
        conn.close()

        return jsonify({
            "message": "Registration successful!"
        }), 201

    except mysql.connector.IntegrityError:
        return jsonify({
            "message": "Email already registered."
        }), 409

    except Exception as error:
        print("DATABASE ERROR:", error)

        return jsonify({
            "message": str(error)
        }), 500


# ==========================================
# LOGIN
# ==========================================

@app.route("/login", methods=["POST"])
def login():

    try:
        data = request.get_json() or {}

        email = data.get("email", "").strip()
        password = data.get("password", "")

        print("LOGIN EMAIL:", email)
        print("PASSWORD RECEIVED:", bool(password))

        if not email or not password:
            return jsonify({
                "message": "Please enter email and password."
            }), 400

        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute(
            "SELECT * FROM users WHERE email = %s",
            (email,)
        )

        user = cursor.fetchone()

        cursor.close()
        conn.close()

        print("USER FOUND:", user is not None)

        if not user:
            return jsonify({
                "message": "Invalid email or password."
            }), 401

        password_correct = check_password_hash(
            user["password_hash"],
            password
        )

        print("PASSWORD CORRECT:", password_correct)

        if not password_correct:
            return jsonify({
                "message": "Invalid email or password."
            }), 401

        session["user_id"] = user["id"]
        session["user_name"] = user["full_name"]
        session["user_role"] = user["role"]

        if user["role"] == "admin":
            redirect_url = url_for("admin_dashboard")
        else:
         redirect_url = url_for("dashboard")

        return jsonify({
          "message": "Login successful!",
          "redirect": redirect_url
        }), 200

    except Exception as error:
        print("LOGIN ERROR:", error)

        return jsonify({
            "message": "Login failed. Please try again."
        }), 500

# ==========================================
# DASHBOARD
# ==========================================

@app.route("/dashboard")
def dashboard():

    if "user_id" not in session:
        return redirect(url_for("home"))

    return render_template(
        "dashboard.html",
        user_name=session.get("user_name")
    )
@app.route("/dashboard-stats", methods=["GET"])
def dashboard_stats():
    try:
        if "user_id" not in session:
            return jsonify({"message": "Please login first."}), 401

        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT
                COUNT(*) AS total_trips,
                COALESCE(SUM(budget), 0) AS total_budget,
                MAX(created_at) AS last_trip_date
            FROM trips
            WHERE user_id = %s
            """,
            (session["user_id"],)
        )

        stats = cursor.fetchone()

        cursor.execute(
            """
            SELECT destination
            FROM trips
            WHERE user_id = %s
            ORDER BY created_at DESC
            LIMIT 1
            """,
            (session["user_id"],)
        )

        latest_trip = cursor.fetchone()

        cursor.close()
        conn.close()

        return jsonify({
            "total_trips": stats["total_trips"],
            "total_budget": float(stats["total_budget"]),
            "latest_destination": (
                latest_trip["destination"]
                if latest_trip else "No trips yet"
            )
        }), 200

    except Exception as error:
        print("DASHBOARD STATS ERROR:", error)
        return jsonify({
            "message": "Unable to load dashboard statistics."
        }), 500


# =========================
# ADMIN DASHBOARD
# =========================

@app.route("/admin")
def admin_dashboard():

    if "user_id" not in session:
        return redirect(url_for("home"))

    if session.get("user_role") != "admin":
        return redirect(url_for("dashboard"))

    return render_template(
        "admin.html",
        user_name=session.get("user_name")
    )


@app.route("/admin-stats")
def admin_stats():

    try:

        if "user_id" not in session:
            return jsonify({"message": "Please login first."}), 401

        if session.get("user_role") != "admin":
            return jsonify({"message": "Access denied."}), 403

        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        # Total users
        cursor.execute(
            "SELECT COUNT(*) AS total_users FROM users"
        )
        total_users = cursor.fetchone()["total_users"]

        # Total trips
        cursor.execute(
            "SELECT COUNT(*) AS total_trips FROM trips"
        )
        total_trips = cursor.fetchone()["total_trips"]

        # Total budget
        cursor.execute(
            """
            SELECT COALESCE(SUM(budget), 0) AS total_budget
            FROM trips
            """
        )
        total_budget = cursor.fetchone()["total_budget"]

        # Total destinations
        cursor.execute(
            "SELECT COUNT(*) AS total_destinations FROM destinations"
        )
        total_destinations = cursor.fetchone()["total_destinations"]

        cursor.close()
        conn.close()

        return jsonify({
            "total_users": total_users,
            "total_trips": total_trips,
            "total_budget": float(total_budget),
            "total_destinations": total_destinations
        }), 200

    except Exception as error:

        print("ADMIN STATS ERROR:", error)

        return jsonify({
            "message": "Unable to load admin statistics."
        }), 500


# =========================
# ADMIN - RECENT TRIPS
# =========================

@app.route("/admin-recent-trips")
def admin_recent_trips():

    try:

        if "user_id" not in session:
            return jsonify({
                "message": "Please login first."
            }), 401

        if session.get("user_role") != "admin":
            return jsonify({
                "message": "Access denied."
            }), 403

        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT
                trips.id,
                users.full_name,
                trips.destination,
                trips.duration,
                trips.budget,
                trips.interest,
                trips.created_at
            FROM trips
            INNER JOIN users
            ON trips.user_id = users.id
            ORDER BY trips.created_at DESC
            LIMIT 5
            """
        )

        trips = cursor.fetchall()

        cursor.close()
        conn.close()

        for trip in trips:
            trip["created_at"] = str(
                trip["created_at"]
            )

        return jsonify({
            "trips": trips
        }), 200

    except Exception as error:

        print(
            "ADMIN RECENT TRIPS ERROR:",
            error
        )

        return jsonify({
            "message": "Unable to load recent trips."
        }), 500

    # =========================
# ADMIN - USER MANAGEMENT
# =========================

@app.route("/admin-users")
def admin_users():

    try:

        if "user_id" not in session:
            return jsonify({
                "message": "Please login first."
            }), 401

        if session.get("user_role") != "admin":
            return jsonify({
                "message": "Access denied."
            }), 403

        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT id, full_name, email, role, created_at
            FROM users
            ORDER BY created_at DESC
            """
        )

        users = cursor.fetchall()

        cursor.close()
        conn.close()

        for user in users:
            user["created_at"] = str(user["created_at"])

        return jsonify({
            "users": users
        }), 200

    except Exception as error:

        print("ADMIN USERS ERROR:", error)

        return jsonify({
            "message": "Unable to load users."
        }), 500

        # =========================
# ADMIN - DESTINATION MANAGEMENT
# =========================

@app.route("/admin-destinations")
def admin_destinations():

    try:

        if "user_id" not in session:
            return jsonify({
                "message": "Please login first."
            }), 401

        if session.get("user_role") != "admin":
            return jsonify({
                "message": "Access denied."
            }), 403

        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT *
            FROM destinations
            ORDER BY id DESC
            """
        )

        destinations = cursor.fetchall()

        cursor.close()
        conn.close()

        return jsonify({
            "destinations": destinations
        }), 200

    except Exception as error:

        print("ADMIN DESTINATIONS ERROR:", error)

        return jsonify({
            "message": "Unable to load destinations."
        }), 500


@app.route("/admin-add-destination", methods=["POST"])
def admin_add_destination():

    try:

        if "user_id" not in session:
            return jsonify({
                "message": "Please login first."
            }), 401

        if session.get("user_role") != "admin":
            return jsonify({
                "message": "Access denied."
            }), 403

        data = request.get_json() or {}

        name = data.get("name", "").strip()
        state = data.get("state", "").strip()
        category = data.get("category", "").strip()
        budget = data.get("budget", "").strip()
        best_for = data.get("best_for", "").strip()
        description = data.get("description", "").strip()

        if not name or not state or not category or not budget:
            return jsonify({
                "message": "Please fill all required fields."
            }), 400

        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute(
            """
            INSERT INTO destinations
            (name, state, category, budget, best_for, description)
            VALUES (%s, %s, %s, %s, %s, %s)
            """,
            (
                name,
                state,
                category,
                budget,
                best_for,
                description
            )
        )

        conn.commit()

        cursor.close()
        conn.close()

        return jsonify({
            "message": "Destination added successfully!"
        }), 201

    except Exception as error:

        print("ADD DESTINATION ERROR:", error)

        return jsonify({
            "message": "Unable to add destination."
        }), 500

@app.route(
    "/admin-delete-destination/<int:destination_id>",
    methods=["DELETE"]
)
def admin_delete_destination(destination_id):

    try:

        if "user_id" not in session:
            return jsonify({
                "message": "Please login first."
            }), 401

        if session.get("user_role") != "admin":
            return jsonify({
                "message": "Access denied."
            }), 403

        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute(
            """
            DELETE FROM destinations
            WHERE id = %s
            """,
            (destination_id,)
        )

        conn.commit()

        cursor.close()
        conn.close()

        return jsonify({
            "message": "Destination deleted successfully!"
        }), 200

    except Exception as error:

        print("DELETE DESTINATION ERROR:", error)

        return jsonify({
            "message": "Unable to delete destination."
        }), 500


    # =========================
# ADMIN - TRIP MANAGEMENT
# =========================

@app.route("/admin-trips")
def admin_trips():

    try:

        if "user_id" not in session:
            return jsonify({
                "message": "Please login first."
            }), 401

        if session.get("user_role") != "admin":
            return jsonify({
                "message": "Access denied."
            }), 403

        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT
                trips.id,
                users.full_name,
                users.email,
                trips.destination,
                trips.duration,
                trips.budget,
                trips.interest,
                trips.created_at
            FROM trips
            INNER JOIN users
            ON trips.user_id = users.id
            ORDER BY trips.created_at DESC
            """
        )

        trips = cursor.fetchall()

        cursor.close()
        conn.close()

        for trip in trips:
            trip["created_at"] = str(trip["created_at"])

        return jsonify({
            "trips": trips
        }), 200

    except Exception as error:

        print("ADMIN TRIPS ERROR:", error)

        return jsonify({
            "message": "Unable to load trips."
        }), 500

@app.route(
    "/admin-delete-trip/<int:trip_id>",
    methods=["DELETE"]
)
def admin_delete_trip(trip_id):

    try:

        if "user_id" not in session:
            return jsonify({
                "message": "Please login first."
            }), 401

        if session.get("user_role") != "admin":
            return jsonify({
                "message": "Access denied."
            }), 403

        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute(
            """
            DELETE FROM trips
            WHERE id = %s
            """,
            (trip_id,)
        )

        conn.commit()

        cursor.close()
        conn.close()

        return jsonify({
            "message": "Trip deleted successfully!"
        }), 200

    except Exception as error:

        print("ADMIN DELETE TRIP ERROR:", error)

        return jsonify({
            "message": "Unable to delete trip."
        }), 500

# ==========================================
# GET PROFILE
# ==========================================

@app.route("/profile", methods=["GET"])
def get_profile():

    try:

        if "user_id" not in session:
            return jsonify({
                "message": "Please login first."
            }), 401

        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute("""
            SELECT id, full_name, email, created_at
            FROM users
            WHERE id = %s
        """, (session["user_id"],))

        user = cursor.fetchone()

        cursor.close()
        conn.close()

        if not user:
            return jsonify({
                "message": "User not found."
            }), 404

        user["created_at"] = str(
            user["created_at"]
        )

        return jsonify({
            "user": user
        }), 200

    except Exception as error:

        print("PROFILE ERROR:", error)

        return jsonify({
            "message": "Unable to load profile."
        }), 500

    
# ==========================================
# UPDATE PROFILE
# ==========================================

@app.route("/update-profile", methods=["POST"])
def update_profile():

    try:

        if "user_id" not in session:
            return jsonify({
                "message": "Please login first."
            }), 401

        data = request.get_json() or {}

        name = data.get(
            "name",
            ""
        ).strip()

        if not name:

            return jsonify({
                "message": "Name is required."
            }), 400

        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute("""
            UPDATE users
            SET full_name = %s
            WHERE id = %s
        """, (
            name,
            session["user_id"]
        ))

        conn.commit()

        session["user_name"] = name

        cursor.close()
        conn.close()

        return jsonify({
            "message": "Profile updated successfully!"
        }), 200

    except Exception as error:

        print("UPDATE PROFILE ERROR:", error)

        return jsonify({
            "message": "Unable to update profile."
        }), 500

# ==========================================
# LOGOUT
# ==========================================

@app.route("/logout")
def logout():

    session.clear()

    return redirect(url_for("home"))



# ==========================================
# AI RECOMMENDATION
# ==========================================

@app.route("/recommend", methods=["POST"])
def recommend():

    try:
        data = request.get_json() or {}

        category = data.get("category", "")
        budget = data.get("budget", "")
        interest = data.get("interest", "")

        # Check preferences
        if not category or not budget or not interest:
            return jsonify({
                "message": "Please select all preferences."
            }), 400

        # Generate recommendations
        recommendations = get_recommendations(
            category,
            budget,
            interest
        )

        return jsonify({
            "recommendations": recommendations
        }), 200

    except Exception as error:
        print("RECOMMENDATION ERROR:", error)

        return jsonify({
            "message": str(error)
        }), 500




# ==========================================
# SMART ITINERARY
# ==========================================

@app.route("/itinerary", methods=["POST"])
def itinerary():

    try:
        data = request.get_json() or {}

        destination = data.get("destination", "").strip()
        duration = int(data.get("duration", 1))

        if not destination:
            return jsonify({
                "message": "Please select a destination."
            }), 400

        if duration < 1:
            return jsonify({
                "message": "Invalid trip duration."
            }), 400

        itinerary_data = {

            "Goa": [
                ["Baga Beach", "Beach activities and sunset"],
                ["Calangute Beach", "Local shopping and sightseeing"],
                ["Fort Aguada", "Historical sightseeing"],
                ["Dudhsagar Falls", "Nature and adventure"],
                ["Panaji", "City sightseeing and local food"]
            ],

            "Manali": [
                ["Mall Road", "Shopping and local sightseeing"],
                ["Solang Valley", "Adventure activities"],
                ["Hadimba Temple", "Temple visit and sightseeing"],
                ["Old Manali", "Cafes and local exploration"],
                ["Rohtang Pass", "Mountain sightseeing"]
            ],

            "Jaipur": [
                ["Amber Fort", "Historical sightseeing"],
                ["City Palace", "Palace and museum visit"],
                ["Hawa Mahal", "Photography and sightseeing"],
                ["Jantar Mantar", "Historical exploration"],
                ["Local Market", "Shopping and local food"]
            ],

            "Kerala": [
                ["Alleppey", "Backwater sightseeing"],
                ["Munnar", "Tea gardens and nature"],
                ["Mattupetty Dam", "Nature sightseeing"],
                ["Kochi", "City and cultural exploration"],
                ["Varkala", "Beach and relaxation"]
            ],

            "Rishikesh": [
                ["Laxman Jhula", "River-side sightseeing"],
                ["River Rafting", "Adventure activity"],
                ["Neer Garh Waterfall", "Nature exploration"],
                ["Ganga Aarti", "Cultural experience"],
                ["Beatles Ashram", "Historical and cultural visit"]
            ]
        }

        places = itinerary_data.get(
            destination,
            [
                ["Local Sightseeing", "Explore popular places"],
                ["Local Market", "Shopping and local food"],
                ["Nature Spot", "Relax and enjoy nature"]
            ]
        )

        result = []

        for day in range(1, duration + 1):

            activity = places[(day - 1) % len(places)]

            result.append({
                "day": day,
                "place": activity[0],
                "activity": activity[1]
            })

        return jsonify({
            "destination": destination,
            "duration": duration,
            "itinerary": result
        })

    except Exception as error:

        print("ITINERARY ERROR:", error)

        return jsonify({
            "message": "Unable to generate itinerary."
        }), 500




    # ==========================================
# TRAVEL BUDGET PLANNER
# ==========================================

@app.route("/budget", methods=["POST"])
def budget():

    try:
        data = request.get_json() or {}

        destination = data.get("destination", "").strip()
        days = int(data.get("days", 1))
        daily_budget = float(data.get("daily_budget", 0))

        if not destination:
            return jsonify({
                "message": "Please select a destination."
            }), 400

        if days < 1 or daily_budget <= 0:
            return jsonify({
                "message": "Please enter valid budget details."
            }), 400

        # Estimated percentage distribution
        hotel = daily_budget * 0.35
        food = daily_budget * 0.25
        transport = daily_budget * 0.20
        activities = daily_budget * 0.20

        total_daily = (
            hotel +
            food +
            transport +
            activities
        )

        total_trip = total_daily * days

        return jsonify({
            "destination": destination,
            "days": days,
            "daily_budget": daily_budget,
            "hotel": round(hotel, 2),
            "food": round(food, 2),
            "transport": round(transport, 2),
            "activities": round(activities, 2),
            "total": round(total_trip, 2)
        })

    except Exception as error:

        print("BUDGET ERROR:", error)

        return jsonify({
            "message": "Unable to calculate budget."
        }), 500



# ==========================================
# SAVE TRIP
# ==========================================

@app.route("/save-trip", methods=["POST"])
def save_trip():

    try:

        if "user_id" not in session:
            return jsonify({
                "message": "Please login first."
            }), 401

        data = request.get_json() or {}

        destination = data.get("destination", "").strip()
        duration = int(data.get("duration", 0))
        budget = float(data.get("budget", 0))
        interest = data.get("interest", "").strip()

        if not destination or duration <= 0 or budget <= 0:
            return jsonify({
                "message": "Please enter valid trip details."
            }), 400

        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute(
            """
            INSERT INTO trips
            (user_id, destination, duration, budget, interest)
            VALUES (%s, %s, %s, %s, %s)
            """,
            (
                session["user_id"],
                destination,
                duration,
                budget,
                interest
            )
        )

        conn.commit()

        cursor.close()
        conn.close()

        return jsonify({
            "message": "Trip saved successfully!"
        }), 201

    except Exception as error:

        print("SAVE TRIP ERROR:", error)

        return jsonify({
            "message": "Unable to save trip."
        }), 500
# ==========================================
# GET MY TRIPS
# ==========================================

@app.route("/my-trips", methods=["GET"])
def my_trips():

    try:

        if "user_id" not in session:
            return jsonify({
                "message": "Please login first."
            }), 401

        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT id, destination, duration,
                   budget, interest, created_at
            FROM trips
            WHERE user_id = %s
            ORDER BY created_at DESC
            """,
            (session["user_id"],)
        )

        trips = cursor.fetchall()

        cursor.close()
        conn.close()

        return jsonify({
            "trips": trips
        }), 200

    except Exception as error:

        print("MY TRIPS ERROR:", error)

        return jsonify({
            "message": "Unable to load trips."
        }), 500

    # ==========================================
# DELETE TRIP
# ==========================================

@app.route("/delete-trip/<int:trip_id>", methods=["DELETE"])
def delete_trip(trip_id):

    try:

        if "user_id" not in session:
            return jsonify({
                "message": "Please login first."
            }), 401

        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute(
            """
            DELETE FROM trips
            WHERE id = %s AND user_id = %s
            """,
            (
                trip_id,
                session["user_id"]
            )
        )

        conn.commit()

        cursor.close()
        conn.close()

        return jsonify({
            "message": "Trip deleted successfully!"
        }), 200

    except Exception as error:

        print("DELETE TRIP ERROR:", error)

        return jsonify({
            "message": "Unable to delete trip."
        }), 500



 # =========================
# PROFILE
# =========================

@app.route("/profile", methods=["GET"])
def profile():
    try:
        if "user_id" not in session:
            return jsonify({"message": "Please login first."}), 401

        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT id, full_name, email, created_at
            FROM users
            WHERE id = %s
            """,
            (session["user_id"],)
        )

        user = cursor.fetchone()

        cursor.close()
        conn.close()

        if not user:
            return jsonify({"message": "User not found."}), 404

        return jsonify({
            "id": user["id"],
            "full_name": user["full_name"],
            "email": user["email"],
            "created_at": str(user["created_at"])
        }), 200

    except Exception as error:
        print("PROFILE ERROR:", error)
        return jsonify({
            "message": "Unable to load profile."
        }), 500




@app.route("/admin-delete-user/<int:user_id>", methods=["DELETE"])
def admin_delete_user(user_id):

    try:

        if "user_id" not in session:
            return jsonify({
                "message": "Please login first."
            }), 401

        if session.get("user_role") != "admin":
            return jsonify({
                "message": "Access denied."
            }), 403

        # Admin apne aap ko delete nahi kar sakta
        if user_id == session["user_id"]:
            return jsonify({
                "message": "You cannot delete your own account."
            }), 400

        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute(
            """
            DELETE FROM users
            WHERE id = %s
            """,
            (user_id,)
        )

        conn.commit()

        cursor.close()
        conn.close()

        return jsonify({
            "message": "User deleted successfully!"
        }), 200

    except Exception as error:

        print("ADMIN DELETE USER ERROR:", error)

        return jsonify({
            "message": "Unable to delete user."
        }), 500

@app.route("/admin/settings", methods=["GET"])
def get_admin_settings():

    try:

        if "user_id" not in session:
            return jsonify({
                "message": "Please login first."
            }), 401

        if session.get("user_role") != "admin":
            return jsonify({
                "message": "Admin access required."
            }), 403

        user_id = session["user_id"]

        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute("""
            SELECT
                u.id,
                u.full_name,
                u.email,
                u.created_at,

                COALESCE(
                    s.email_notifications, 1
                ) AS email_notifications,

                COALESCE(
                    s.trip_notifications, 1
                ) AS trip_notifications,

                COALESCE(
                    s.auto_refresh, 1
                ) AS auto_refresh,

                COALESCE(
                    s.maintenance_mode, 0
                ) AS maintenance_mode,

                COALESCE(
                    s.theme, 'light'
                ) AS theme

            FROM users u

            LEFT JOIN admin_settings s
            ON u.id = s.user_id

            WHERE u.id = %s
        """, (user_id,))

        settings = cursor.fetchone()

        cursor.close()
        conn.close()

        if not settings:
            return jsonify({
                "message": "Admin settings not found."
            }), 404

        settings["created_at"] = str(
            settings["created_at"]
        )

        return jsonify({
            "settings": settings
        }), 200

    except Exception as error:

        print(
            "GET ADMIN SETTINGS ERROR:",
            error
        )

        return jsonify({
            "message":
                "Unable to load admin settings."
        }), 500

@app.route("/admin/update-profile", methods=["POST"])
def admin_update_profile():

    try:

        if "user_id" not in session:
            return jsonify({
                "message": "Please login first."
            }), 401

        if session.get("user_role") != "admin":
            return jsonify({
                "message": "Admin access required."
            }), 403

        data = request.get_json() or {}

        name = data.get(
            "name",
            ""
        ).strip()

        if not name:
            return jsonify({
                "message": "Name is required."
            }), 400

        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute("""
            UPDATE users
            SET full_name = %s
            WHERE id = %s
        """, (
            name,
            session["user_id"]
        ))

        conn.commit()

        session["user_name"] = name

        cursor.close()
        conn.close()

        return jsonify({
            "message":
                "Admin profile updated successfully."
        }), 200

    except Exception as error:

        print(
            "ADMIN PROFILE UPDATE ERROR:",
            error
        )

        return jsonify({
            "message":
                "Unable to update profile."
        }), 500

@app.route("/admin/change-password", methods=["POST"])
def admin_change_password():

    try:

        if "user_id" not in session:
            return jsonify({
                "message": "Please login first."
            }), 401

        if session.get("user_role") != "admin":
            return jsonify({
                "message": "Admin access required."
            }), 403

        data = request.get_json() or {}

        current_password = data.get(
            "current_password",
            ""
        )

        new_password = data.get(
            "new_password",
            ""
        )

        confirm_password = data.get(
            "confirm_password",
            ""
        )

        if not current_password:
            return jsonify({
                "message":
                    "Enter current password."
            }), 400

        if not new_password:
            return jsonify({
                "message":
                    "Enter new password."
            }), 400

        if len(new_password) < 8:
            return jsonify({
                "message":
                    "New password must be at least 8 characters."
            }), 400

        if new_password != confirm_password:
            return jsonify({
                "message":
                    "New passwords do not match."
            }), 400

        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute("""
            SELECT password_hash
            FROM users
            WHERE id = %s
        """, (
            session["user_id"],
        ))

        user = cursor.fetchone()

        if not user:
            cursor.close()
            conn.close()

            return jsonify({
                "message": "Admin not found."
            }), 404

        if not check_password_hash(
            user["password_hash"],
            current_password
        ):

            cursor.close()
            conn.close()

            return jsonify({
                "message":
                    "Current password is incorrect."
            }), 401

        new_password_hash = generate_password_hash(
            new_password
        )

        cursor.execute("""
            UPDATE users
            SET password_hash = %s
            WHERE id = %s
        """, (
            new_password_hash,
            session["user_id"]
        ))

        conn.commit()

        cursor.close()
        conn.close()

        return jsonify({
            "message":
                "Password changed successfully."
        }), 200

    except Exception as error:

        print(
            "CHANGE PASSWORD ERROR:",
            error
        )

        return jsonify({
            "message":
                "Unable to change password."
        }), 500

@app.route("/admin/save-settings", methods=["POST"])
def save_admin_settings():

    try:

        if "user_id" not in session:
            return jsonify({
                "message": "Please login first."
            }), 401

        if session.get("user_role") != "admin":
            return jsonify({
                "message": "Admin access required."
            }), 403

        data = request.get_json() or {}

        email_notifications = int(
            bool(
                data.get(
                    "email_notifications",
                    True
                )
            )
        )

        trip_notifications = int(
            bool(
                data.get(
                    "trip_notifications",
                    True
                )
            )
        )

        auto_refresh = int(
            bool(
                data.get(
                    "auto_refresh",
                    True
                )
            )
        )

        maintenance_mode = int(
            bool(
                data.get(
                    "maintenance_mode",
                    False
                )
            )
        )

        theme = data.get(
            "theme",
            "light"
        )

        if theme not in ["light", "dark"]:
            theme = "light"

        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute("""
            INSERT INTO admin_settings
            (
                user_id,
                email_notifications,
                trip_notifications,
                auto_refresh,
                maintenance_mode,
                theme
            )

            VALUES (%s, %s, %s, %s, %s, %s)

            ON DUPLICATE KEY UPDATE

                email_notifications =
                    VALUES(email_notifications),

                trip_notifications =
                    VALUES(trip_notifications),

                auto_refresh =
                    VALUES(auto_refresh),

                maintenance_mode =
                    VALUES(maintenance_mode),

                theme =
                    VALUES(theme)
        """, (
            session["user_id"],
            email_notifications,
            trip_notifications,
            auto_refresh,
            maintenance_mode,
            theme
        ))

        conn.commit()

        cursor.close()
        conn.close()

        return jsonify({
            "message":
                "Settings saved successfully."
        }), 200

    except Exception as error:

        print(
            "SAVE SETTINGS ERROR:",
            error
        )

        return jsonify({
            "message":
                "Unable to save settings."
        }), 500
# ==========================================
# RUN APPLICATION
# ==========================================

if __name__ == "__main__":
    app.run(debug=True)