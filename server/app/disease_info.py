"""Reference content for each class the model can output.

The model only outputs a class name and probabilities. Symptoms, treatments,
prevention and typical severity below are fixed reference content per class.
"""

from __future__ import annotations

from typing import TypedDict


class DiseaseInfo(TypedDict):
    diseaseName: str
    severity: str  # none | low | moderate | critical (typical severity for the disease)
    symptoms: list[str]
    treatments: list[str]
    prevention: list[str]


DISEASE_INFO: dict[str, DiseaseInfo] = {
    "Healthy": {
        "diseaseName": "Healthy leaf",
        "severity": "none",
        "symptoms": ["No powdery coating or rust spots were detected on this leaf."],
        "treatments": ["No treatment needed. Keep up your regular watering and feeding routine."],
        "prevention": [
            "Water at the base of the plant and keep leaves dry.",
            "Give plants enough space for good airflow.",
            "Check leaves weekly so problems are caught early.",
        ],
    },
    "Powdery": {
        "diseaseName": "Powdery mildew",
        "severity": "moderate",
        "symptoms": [
            "White or grey powdery patches on the top of leaves.",
            "Leaves may curl, yellow or drop if left untreated.",
        ],
        "treatments": [
            "Remove and bin badly affected leaves (do not compost them).",
            "Spray with a sulfur-based or potassium bicarbonate fungicide, following the label.",
            "Repeat every 7 to 10 days until new growth stays clean.",
        ],
        "prevention": [
            "Improve airflow by pruning crowded growth.",
            "Water the soil, not the leaves, and water in the morning.",
            "Avoid heavy nitrogen feeding, which encourages soft growth.",
        ],
    },
    "Rust": {
        "diseaseName": "Leaf rust",
        "severity": "moderate",
        "symptoms": [
            "Orange, yellow or brown pustules, often on the underside of leaves.",
            "Yellow spots on the top of the leaf above the pustules.",
        ],
        "treatments": [
            "Pick off and bin affected leaves; do not compost them.",
            "Apply a copper or sulfur fungicide labelled for rust, following the label.",
            "Clear fallen leaves around the plant, where spores survive.",
        ],
        "prevention": [
            "Avoid wetting leaves when watering.",
            "Space plants so leaves dry quickly.",
            "Clear plant debris at the end of the season.",
        ],
    },
}
