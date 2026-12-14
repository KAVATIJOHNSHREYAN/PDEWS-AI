import streamlit as st
import pandas as pd
from pathlib import Path
from app.ai.predictor import predictor

st.set_page_config(
    page_title="PDEWS AI — Production Disruption Early Warning System",
    page_icon="⚡",
    layout="wide",
    initial_sidebar_state="expanded",
)

st.markdown(
    """
    <style>
    .stApp {
        background: radial-gradient(circle at top right, rgba(37, 99, 235, 0.14), transparent 45%),
                    radial-gradient(circle at bottom left, rgba(16, 185, 129, 0.08), transparent 45%),
                    #070b14;
        color: #f1f5f9;
    }
    section[data-testid="stSidebar"] {
        background-color: #0b1220 !important;
        border-right: 1px solid #1e293b;
    }
    div[data-testid="stMetric"] {
        background: rgba(15, 23, 42, 0.85);
        border: 1px solid rgba(59, 130, 246, 0.25);
        border-radius: 12px;
        padding: 16px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.35);
    }
    .stButton > button[kind="primary"] {
        background: linear-gradient(135deg, #2563eb, #1d4ed8);
        border: none;
        border-radius: 8px;
        font-weight: 600;
    }
    </style>
    """,
    unsafe_allow_html=True,
)

DATASETS_DIR = Path(__file__).resolve().parent / "datasets"

DEMO_USERS = {
    "admin": ("admin123", "Admin", "Alex Mercer"),
    "manager": ("manager123", "Manager", "Priya Nair"),
    "engineer": ("engineer123", "Engineer", "Marcus Vance"),
    "supervisor": ("supervisor123", "Supervisor", "Elena Rostova"),
}


@st.cache_data
def load_data(name: str) -> pd.DataFrame:
    return pd.read_csv(DATASETS_DIR / f"{name}.csv")


if "user" not in st.session_state:
    st.session_state.user = None

# Login Screen
if st.session_state.user is None:
    _, center, _ = st.columns([1, 1.5, 1])
    with center:
        st.title("⚡ PDEWS Industrial AI")
        st.caption("AI-Enabled Production Disruption Early Warning System · Andhra Pradesh")
        with st.form("login_form"):
            username = st.text_input("Username", value="admin")
            password = st.text_input("Password", value="admin123", type="password")
            submitted = st.form_submit_button("Sign In to Plant Console", type="primary", use_container_width=True)
            if submitted:
                creds = DEMO_USERS.get(username.strip())
                if creds and creds[0] == password:
                    st.session_state.user = {
                        "username": username.strip(),
                        "role": creds[1],
                        "full_name": creds[2],
                    }
                    st.rerun()
                else:
                    st.error("Invalid credentials. Use admin/admin123, manager/manager123, engineer/engineer123, or supervisor/supervisor123.")
    st.stop()

user = st.session_state.user
st.sidebar.title("⚡ PDEWS AI")
st.sidebar.markdown(f"**{user['full_name']}** (`{user['role']}`)")
if st.sidebar.button("Logout"):
    st.session_state.user = None
    st.rerun()

pages = [
    "Dashboard",
    "Machines",
    "Production",
    "Maintenance",
    "Inventory",
    "Quality",
    "AI Engine",
    "AP Plant Map",
    "Alerts",
    "Reports",
]
page = st.sidebar.radio("Navigation", pages)

df_machines = load_data("machines")
df_prod = load_data("production")
df_alerts = load_data("alerts")

if page == "Dashboard":
    st.title(f"{user['role']} Operations Dashboard")
    c1, c2, c3, c4 = st.columns(4)
    c1.metric("Avg Machine Health", f"{df_machines['health_score'].mean():.1f}%", f"{(df_machines['status']=='Running').sum()} running")
    c2.metric("Avg Efficiency", f"{df_prod['efficiency_pct'].mean():.1f}%", f"{df_prod['actual_units'].sum():,} units")
    c3.metric("Active Critical Alerts", int(((df_alerts['severity']=='Critical') & (df_alerts['status']=='Active')).sum()))
    c4.metric("AI Model Accuracy", f"{predictor.accuracy*100:.1f}%")

    st.subheader("Production Output by Shift")
    shift_df = df_prod.groupby("shift")[["target_units", "actual_units"]].sum()
    st.bar_chart(shift_df)

elif page == "Machines":
    st.title("Machine Health Monitoring")
    status_f = st.selectbox("Filter by Status", ["All", "Running", "Warning", "Critical", "Maintenance", "Offline"])
    df_view = df_machines if status_f == "All" else df_machines[df_machines["status"] == status_f]
    st.dataframe(df_view.head(100), use_container_width=True)

elif page == "Production":
    st.title("Production Monitoring")
    st.dataframe(df_prod.head(100), use_container_width=True)

elif page == "Maintenance":
    st.title("Maintenance & Technicians")
    st.dataframe(load_data("maintenance").head(100), use_container_width=True)

elif page == "Inventory":
    st.title("Inventory & Suppliers")
    st.dataframe(load_data("inventory").head(100), use_container_width=True)

elif page == "Quality":
    st.title("Quality Control")
    st.dataframe(load_data("quality").head(100), use_container_width=True)

elif page == "AI Engine":
    st.title("AI Predictive Maintenance Engine")
    col1, col2, col3 = st.columns(3)
    temp = col1.number_input("Temperature (°C)", 40.0, 130.0, 92.0)
    press = col2.number_input("Pressure (PSI)", 60.0, 180.0, 135.0)
    vib = col3.number_input("Vibration (mm/s)", 0.1, 12.0, 4.8)

    if st.button("Predict Disruption Risk", type="primary"):
        res = predictor.predict(temp, press, vib, 4200.0, 320.0)
        st.success(f"Risk Level: **{res['risk_level']}** | Failure Probability: **{res['failure_probability']*100:.1f}%** | Predicted Health: **{res['predicted_health_score']}%**")
        st.write(f"**Root Cause:** {res['root_cause']}")
        st.write(f"**Recommendation:** {res['recommendation']}")

elif page == "AP Plant Map":
    st.title("Andhra Pradesh Industrial Hubs")
    hubs = pd.DataFrame([
        {"city": "Visakhapatnam", "lat": 17.6868, "lon": 83.2185},
        {"city": "Kakinada", "lat": 16.9891, "lon": 82.2475},
        {"city": "Rajahmundry", "lat": 17.0005, "lon": 81.8040},
        {"city": "Vijayawada", "lat": 16.5062, "lon": 80.6480},
        {"city": "Amaravati", "lat": 16.5131, "lon": 80.5165},
        {"city": "Guntur", "lat": 16.3067, "lon": 80.4365},
        {"city": "Nellore", "lat": 14.4426, "lon": 79.9865},
        {"city": "Tirupati", "lat": 13.6288, "lon": 79.4192},
        {"city": "Sri City", "lat": 13.5535, "lon": 80.0268},
        {"city": "Kurnool", "lat": 15.8281, "lon": 78.0373},
        {"city": "Anantapur", "lat": 14.6819, "lon": 77.6006},
    ])
    st.map(hubs)

elif page == "Alerts":
    st.title("Early Warning Alert Center")
    st.dataframe(df_alerts.head(100), use_container_width=True)

elif page == "Reports":
    st.title("Analytics & Reports")
    df_rep = load_data("reports")
    st.dataframe(df_rep.head(50), use_container_width=True)
    st.download_button("Download Reports CSV", df_rep.to_csv(index=False), "pdews_reports.csv", "text/csv")
