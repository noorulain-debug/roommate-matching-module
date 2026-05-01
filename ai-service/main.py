from fastapi import FastAPI
from pydantic import BaseModel, ConfigDict
from typing import List
from sklearn.metrics.pairwise import cosine_similarity

app = FastAPI()

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    budget: int
    location: str
    gender: str
    preference: str

    # Psychological fields
    smoking: int
    sleep: int
    cleanliness: int
    noise: int
    social: int
    routine: int
    guests: int
    food: int

class RequestData(BaseModel):
    user: User
    candidates: List[User]

# Convert user to vector
def to_vector(user):
    return [
        user.smoking,
        user.sleep,
        user.cleanliness,
        user.noise,
        user.social,
        user.routine,
        user.guests,
        user.food
    ]

@app.post("/match")
def match(data: RequestData):

    results = []

    user_vec = to_vector(data.user)

    for c in data.candidates:

        # STRICT RULE: Skip if gender not same
        if data.user.gender != c.gender:
            continue

        c_vec = to_vector(c)

        # Psychological similarity
        similarity = cosine_similarity([user_vec], [c_vec])[0][0]
        score = round(similarity * 100)
        label = "Excellent Match" if score > 85 else "Good Match" if score > 70 else "Average"

        results.append({
            "id": c.id,
            "score": score,
            "label": label,
            "reason": "Matched based on same gender + psychological compatibility"
        })

    results.sort(key=lambda x: x["score"], reverse=True)
#  ADD THIS PART
    if len(results) == 0:
        return {
            "message": "No compatible roommate found based on gender",
            "matches": []
        }
    return results