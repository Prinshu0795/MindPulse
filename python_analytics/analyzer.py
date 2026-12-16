import pandas as pd
import numpy as np
from scipy.stats import pearsonr
from math import isfinite
from typing import List, Dict, Any

def sanitize_numpy(obj):
    if isinstance(obj, dict):
        return {k: sanitize_numpy(v) for k, v in obj.items()}
    elif isinstance(obj, list):
        return [sanitize_numpy(v) for v in obj]
    elif isinstance(obj, (np.integer, np.int64, np.int32, np.int16, np.int8)):
        return int(obj)
    elif isinstance(obj, (float, np.floating)):
        return float(obj) if isfinite(obj) else None
    elif isinstance(obj, np.ndarray):
        return sanitize_numpy(obj.tolist())
    elif isinstance(obj, (np.bool_, bool)):
        return bool(obj)
    elif pd.isna(obj):
        return None
    return obj

def assessment_score(record):
    if record.get("type") == "DASS-21":
        parts = record.get("subScores")
        if not isinstance(parts, dict):
            return None
        values = [parts.get(key) for key in ("depression", "anxiety", "stress")]
    else:
        values = [record.get("score")]
    if all(type(value) in (int, float) and isfinite(value) for value in values):
        return sum(values)
    return None


def chronological(frame, field):
    # Mongo timestamps may use different offsets and fractional precision.
    if field not in frame:
        frame[field] = pd.NaT
        return frame
    frame[field] = pd.to_datetime(frame[field], format="ISO8601", utc=True, errors="coerce")
    if frame[field].notna().any():
        frame = frame.dropna(subset=[field])
    return frame.sort_values(field, kind="stable")


def compare_checkins(frame):
    """Compare adjacent groups of complete observations, regardless of calendar gaps."""
    fields = ["stressLevel", "anxietyLevel", "sleepQuality", "energyLevel"]
    values = frame.reindex(columns=fields).apply(pd.to_numeric, errors="coerce")
    valid = values.where((values >= 1) & (values <= 10)).dropna().tail(14)
    if len(valid) < 14:
        return {"needed": 14 - len(valid), "metrics": {}}
    previous = valid.head(7).mean().round(1)
    recent = valid.tail(7).mean().round(1)
    return {"needed": 0, "metrics": {
        key: {"previous": previous[key], "recent": recent[key],
              "change": round(float(recent[key] - previous[key]), 1)}
        for key in fields
    }}


def analyze_user_data(legacy: List[Dict[str, Any]], mental: List[Dict[str, Any]], checkins: List[Dict[str, Any]]) -> Dict[str, Any]:
    # Convert to DataFrames
    df_mental = pd.DataFrame([
        {**entry, "score": assessment_score(entry)} for entry in mental
        if entry.get("type") in ("PSS-10", "GAD-7", "PHQ-9", "WHO-5", "DASS-21")
    ])
    df_checkins = pd.DataFrame(checkins) if checkins else pd.DataFrame()

    df_checkins = chronological(df_checkins, "createdAt")
    results = {
        "comparison": compare_checkins(df_checkins),
        "status": "success",
        "current_scores": {},
        "trends": {},
        "stress_triggers": [],
        "sleep_energy": {},
        "correlations": {},
        "insights": []
    }

    # 1. Analyze Mental Assessments (PSS-10, GAD-7, PHQ-9, WHO-5)
    if not df_mental.empty:
        df_mental = chronological(df_mental.dropna(subset=["score"]).copy(), "completedAt")

        for assess_type in df_mental['type'].unique():
            type_df = df_mental[df_mental['type'] == assess_type]
            if len(type_df) > 0:
                latest = type_df.iloc[-1]
                current_score = latest["score"]
                results["current_scores"][assess_type] = {
                    "score": current_score,
                    "severity": latest.get('severity') if isinstance(latest.get('severity'), str) else 'Unknown',
                    "date": latest['completedAt'].isoformat() if pd.notnull(latest['completedAt']) else None
                }
                
                if len(type_df) > 1:
                    prev = type_df.iloc[-2]
                    prev_score = prev["score"]
                    change = current_score - prev_score
                    
                    if assess_type == 'WHO-5':
                        # Higher is better
                        trend = "Improving" if change > 0 else "Declining" if change < 0 else "Stable"
                    else:
                        # Lower is better (PSS, GAD, PHQ, DASS)
                        trend = "Improving" if change < 0 else "Declining" if change > 0 else "Stable"
                        
                    results["trends"][assess_type] = {
                        "trend": trend,
                        "change": float(change),
                        "previous": float(prev_score)
                    }
                    
                    if change != 0:
                        direction = "decreased" if change < 0 else "increased"
                        word = "an improvement" if trend == "Improving" else "a decline"
                        results["insights"].append(
                            f"Your {assess_type} score has {direction} by {abs(float(change))} points since your last assessment, indicating {word}."
                        )

    # 2. Analyze Check-ins (Sleep, Energy, Triggers)
    if not df_checkins.empty:
        metrics = ["sleepQuality", "energyLevel"]
        for metric in metrics:
            values = pd.to_numeric(df_checkins.get(metric, pd.Series(dtype=float)), errors="coerce")
            df_checkins[metric] = values.where(values.between(1, 10))
        df_checkins = df_checkins.dropna(subset=metrics)
        if not df_checkins.empty:
            recent_checkins = df_checkins.tail(7)
            avg_sleep = recent_checkins['sleepQuality'].mean()
            avg_energy = recent_checkins['energyLevel'].mean()
            
            latest_sleep = df_checkins.iloc[-1]['sleepQuality']
            latest_energy = df_checkins.iloc[-1]['energyLevel']
            
            results["sleep_energy"] = {
                "average_sleep": round(float(avg_sleep), 1),
                "average_energy": round(float(avg_energy), 1),
                "latest_sleep": float(latest_sleep),
                "latest_energy": float(latest_energy)
            }
            
            if avg_sleep < 6:
                results["insights"].append("Your average sleep quality has been low recently. Consider prioritizing rest.")
            if avg_energy > 7:
                results["insights"].append("Your energy levels have been consistently good recently.")
                
            if len(df_checkins) >= 5 and (df_checkins[metrics].nunique() > 1).all():
                corr, p_value = pearsonr(df_checkins["sleepQuality"], df_checkins["energyLevel"])
                if isfinite(corr):
                    results["correlations"]["sleep_energy"] = round(float(corr), 2)
                    if corr > 0.5 and p_value < 0.1:
                        results["insights"].append("Your data shows a strong positive relationship between your sleep quality and energy levels.")
                    elif corr < -0.5 and p_value < 0.1:
                        results["insights"].append("Your data shows a negative correlation between sleep and energy.")

    # Count triggers independently of the availability of sleep or energy data.
    all_triggers = [row.get("trigger") for row in legacy]
    for row in checkins:
        triggers = row.get("stressTriggers")
        all_triggers.extend(triggers if isinstance(triggers, list) else [triggers])
    all_triggers = [t.strip() for t in all_triggers
                    if isinstance(t, str) and t.strip() and t.strip().lower() != "unknown"]

    if all_triggers:
        trigger_counts = pd.Series(all_triggers).value_counts()
        results["stress_triggers"] = [{"name": k, "count": int(v)} for k, v in trigger_counts.head(5).items()]

        top_trigger = results["stress_triggers"][0]
        if top_trigger["count"] > 2:
            results["insights"].append(f"'{top_trigger['name']}' has been one of your most frequently recorded stress triggers.")

    if not results["insights"]:
        results["insights"].append("Complete more assessments over time to unlock deeper personalized insights.")

    return sanitize_numpy(results)
