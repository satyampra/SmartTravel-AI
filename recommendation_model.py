import pandas as pd
from sklearn.preprocessing import OneHotEncoder
from sklearn.metrics.pairwise import cosine_similarity


# Travel destination dataset
data = {
    "destination": [
        "Goa",
        "Manali",
        "Jaipur",
        "Kerala",
        "Rishikesh",
        "Udaipur",
        "Shimla",
        "Andaman"
    ],

    "category": [
        "Beach",
        "Mountain",
        "Historical",
        "Nature",
        "Adventure",
        "Historical",
        "Mountain",
        "Beach"
    ],

    "budget": [
        "Medium",
        "Medium",
        "Low",
        "High",
        "Low",
        "Medium",
        "Medium",
        "High"
    ],

    "interest": [
        "Beach",
        "Adventure",
        "History",
        "Nature",
        "Adventure",
        "History",
        "Nature",
        "Beach"
    ]
}


# Convert data into DataFrame
df = pd.DataFrame(data)


# Create encoder
encoder = OneHotEncoder(handle_unknown="ignore")


# Convert category, budget and interest into numerical features
features = encoder.fit_transform(
    df[["category", "budget", "interest"]]
)


# Recommendation function
def get_recommendations(category, budget, interest):

    user_data = pd.DataFrame([
        {
            "category": category,
            "budget": budget,
            "interest": interest
        }
    ])

    # Convert user input into numerical features
    user_features = encoder.transform(
        user_data[["category", "budget", "interest"]]
    )

    # Calculate similarity
    similarity = cosine_similarity(
        user_features,
        features
    )

    # Get similarity scores
    scores = similarity[0]

    # Copy dataset
    result = df.copy()

    # Add score column
    result["score"] = scores

    # Sort according to highest score
    result = result.sort_values(
        "score",
        ascending=False
    )

    # Return top 3 recommendations
    return result.head(3).to_dict(orient="records")