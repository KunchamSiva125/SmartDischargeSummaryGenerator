DIAGNOSIS_TO_SPECIALIST = {
    "Hypertension (High BP)": "Cardiologist",
    "Stroke": "Neurologist",
    "Diabetes": "Endocrinologist",
    "Asthma": "Pulmonologist",
    "Arthritis": "Orthopedic Doctor",
    "Kidney Stones": "Urologist",
    "Liver Disease": "Gastroenterologist",
    "Cataract": "Ophthalmologist",
    "Acne": "Dermatologist",
    "Cancer": "Oncologist"
}

def get_specialist_for_diagnosis(diagnosis: str) -> str:
    if not diagnosis:
        return "General"
    
    diagnosis_lower = diagnosis.lower()
    for disease, specialist in DIAGNOSIS_TO_SPECIALIST.items():
        if disease.lower() in diagnosis_lower:
            return specialist
            
    return "General"
