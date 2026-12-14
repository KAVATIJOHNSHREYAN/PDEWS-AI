from pathlib import Path
from typing import Dict, Any
import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import GradientBoostingRegressor, RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score

BASE_DIR = Path(__file__).resolve().parents[2]
DATASETS_DIR = BASE_DIR / "datasets"
MODEL_PATH = Path(__file__).resolve().parent / "pdews_model.joblib"

FEATURES = ["temperature", "pressure", "vibration", "runtime_hours", "downtime_hours"]


class DisruptionPredictor:
    def __init__(self):
        self.clf: RandomForestClassifier | None = None
        self.reg: GradientBoostingRegressor | None = None
        self.accuracy: float = 0.0
        self.model_version: str = "rf-gb-v1.0"
        self._load_or_train()

    def _load_or_train(self) -> None:
        if MODEL_PATH.exists():
            bundle = joblib.load(MODEL_PATH)
            self.clf = bundle["clf"]
            self.reg = bundle["reg"]
            self.accuracy = bundle.get("accuracy", 0.94)
            return

        machines_df = pd.read_csv(DATASETS_DIR / "machines.csv")
        preds_df = pd.read_csv(DATASETS_DIR / "predictions.csv")
        merged = machines_df.merge(
            preds_df[["machine_id", "risk_level", "predicted_health_score"]],
            left_on="id",
            right_on="machine_id",
            how="inner",
        )

        X = merged[FEATURES].values
        y_risk = merged["risk_level"].values
        y_health = merged["predicted_health_score"].values

        X_train, X_test, y_r_train, y_r_test, y_h_train, _ = train_test_split(
            X, y_risk, y_health, test_size=0.2, random_state=42
        )

        self.clf = RandomForestClassifier(n_estimators=120, max_depth=10, random_state=42)
        self.clf.fit(X_train, y_r_train)
        preds = self.clf.predict(X_test)
        self.accuracy = round(float(accuracy_score(y_r_test, preds)), 4)

        self.reg = GradientBoostingRegressor(n_estimators=100, random_state=42)
        self.reg.fit(X_train, y_h_train)

        joblib.dump(
            {
                "clf": self.clf,
                "reg": self.reg,
                "accuracy": self.accuracy,
            },
            MODEL_PATH,
        )

    def predict(
        self,
        temperature: float,
        pressure: float,
        vibration: float,
        runtime_hours: float,
        downtime_hours: float,
    ) -> Dict[str, Any]:
        assert self.clf is not None and self.reg is not None
        X = np.array([[temperature, pressure, vibration, runtime_hours, downtime_hours]])
        risk_level = str(self.clf.predict(X)[0])
        probs = self.clf.predict_proba(X)[0]
        classes = list(self.clf.classes_)

        # Failure probability weighted by High + Critical class probabilities
        fail_prob = 0.0
        for idx, cls in enumerate(classes):
            if cls == "Critical":
                fail_prob += probs[idx] * 0.95
            elif cls == "High":
                fail_prob += probs[idx] * 0.72
            elif cls == "Medium":
                fail_prob += probs[idx] * 0.35
            else:
                fail_prob += probs[idx] * 0.08
        fail_prob = round(float(np.clip(fail_prob, 0.02, 0.99)), 4)
        pred_health = round(float(np.clip(self.reg.predict(X)[0], 5.0, 99.9)), 2)

        # Root cause & recommendation engine
        causes = []
        recs = []
        if temperature > 85.0:
            causes.append("Thermal overload / cooling inefficiency")
            recs.append("Inspect coolant circulation and clean heat exchanger")
        if vibration > 3.5:
            causes.append("Excessive mechanical vibration (bearing/alignment wear)")
            recs.append("Perform laser shaft alignment and replace worn bearings")
        if pressure > 125.0:
            causes.append("Hydraulic/pneumatic over-pressurization")
            recs.append("Calibrate pressure relief valves and inspect seals")
        if downtime_hours > runtime_hours * 0.08:
            causes.append("Recurring unplanned downtime pattern")
            recs.append("Schedule comprehensive preventive overhaul")

        if not causes:
            causes.append("Nominal operating parameters")
            recs.append("Continue standard preventive maintenance schedule")

        return {
            "failure_probability": fail_prob,
            "risk_level": risk_level,
            "predicted_health_score": pred_health,
            "root_cause": "; ".join(causes),
            "recommendation": "; ".join(recs),
            "model_version": self.model_version,
            "model_accuracy": self.accuracy,
        }


predictor = DisruptionPredictor()
