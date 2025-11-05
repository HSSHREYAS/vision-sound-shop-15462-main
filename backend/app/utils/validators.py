def clamp_float(x: float, low: float = 0.0, high: float = 1.0) -> float:
    """Clamp a float value between low and high"""
    return max(low, min(high, x))

