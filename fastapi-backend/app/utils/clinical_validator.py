from typing import Dict, Any, List, Optional
import logging

logger = logging.getLogger(__name__)

class ClinicalValidator:
    """Validator for medical numeric values and units."""
    
    # Reference ranges for plausibility checks
    RANGES = {
        "hb": {"min": 4.0, "max": 25.0, "unit": "g/dL"},
        "wbc": {"min": 0.1, "max": 100.0, "unit": "k/uL"}, # Normalized to thousands
        "plt": {"min": 5.0, "max": 1500.0, "unit": "k/uL"}, # Normalized to thousands
        "rbc": {"min": 1.0, "max": 9.0, "unit": "mil/uL"},
        "neut": {"min": 0.0, "max": 100.0, "unit": "%"},
        "lym": {"min": 0.0, "max": 100.0, "unit": "%"},
        "mpv": {"min": 5.0, "max": 20.0, "unit": "fL"}
    }
    
    @staticmethod
    def validate_numeric(test_name: str, value: float) -> Dict[str, Any]:
        """Check if a numeric value is physiologically plausible."""
        clean_name = test_name.lower()
        
        # Mapping common names to keys
        mapping = {
            "hemoglobin": "hb", "hb": "hb", "hgb": "hb",
            "wbc": "wbc", "white blood cell": "wbc", "tlc": "wbc",
            "platelet": "plt", "plt": "plt",
            "rbc": "rbc", "red blood cell": "rbc"
        }
        
        key = None
        for k, v in mapping.items():
            if k in clean_name:
                key = v
                break
                
        if not key or key not in ClinicalValidator.RANGES:
            return {"valid": True, "warning": None}
            
        ref = ClinicalValidator.RANGES[key]
        if ref["min"] <= value <= ref["max"]:
            return {"valid": True, "warning": None}
        else:
            return {
                "valid": False, 
                "warning": f"Value {value} for {test_name} is outside biological plausibility ({ref['min']}-{ref['max']} {ref['unit']}). Please verify OCR."
            }

    @staticmethod
    def check_unit(test_name: str, unit: str) -> bool:
        """Check if the extracted unit matches the test type."""
        # Simple heuristic for now
        unit = unit.lower()
        if "hb" in test_name.lower() and "g" not in unit:
            return False
        return True
