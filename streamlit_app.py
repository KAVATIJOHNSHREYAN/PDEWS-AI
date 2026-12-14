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

if "theme_mode" not in st.session_state:
    st.session_state.theme_mode = "dark"

is_dark = st.session_state.theme_mode == "dark"

if is_dark:
    bg_css = "radial-gradient(circle at 85% 10%, rgba(37, 99, 235, 0.16), transparent 40%), #07111F"
    sidebar_bg = "#081321"
    card_bg = "linear-gradient(145deg, #111C31 0%, #0E1729 100%)"
    text_col = "#FFFFFF"
    accent_col = "#2563EB"
    border_col = "rgba(255, 255, 255, 0.08)"
else:
    bg_css = "radial-gradient(circle at 85% 10%, rgba(14, 165, 233, 0.14), transparent 45%), radial-gradient(circle at 10% 90%, rgba(251, 113, 133, 0.10), transparent 45%), #F8FAFC"
    sidebar_bg = "#FFFFFF"
    card_bg = "linear-gradient(145deg, #FFFFFF 0%, #F0F9FF 100%)"
    text_col = "#0F172A"
    accent_col = "#0EA5E9"
    border_col = "rgba(14, 165, 233, 0.22)"

st.markdown(
    f"""
    <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

    html, body, [class*="css"] {{
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif !important;
    }}

    .stApp {{
        background: {bg_css} !important;
        color: {text_col} !important;
    }}

    section[data-testid="stSidebar"] {{
        background-color: {sidebar_bg} !important;
        border-right: 1px solid {border_col} !important;
        width: 280px !important;
    }}

    h1 {{
        font-size: 34px !important;
        font-weight: 700 !important;
        letter-spacing: -0.02em !important;
        color: {text_col} !important;
    }}

    h2, h3 {{
        font-size: 22px !important;
        font-weight: 600 !important;
        color: {text_col} !important;
    }}

    div[data-testid="stMetric"] {{
        background: {card_bg} !important;
        border: 1px solid {border_col} !important;
        border-top: 2px solid {accent_col} !important;
        border-radius: 16px !important;
        padding: 24px !important;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15) !important;
    }}
    </style>
    """
    + """
    <style>
    div[data-testid="stMetric"]:hover {
        transform: translateY(-2px);
        border-color: rgba(96, 165, 250, 0.45) !important;
    }

    div[data-testid="stForm"] {
        background: linear-gradient(145deg, #111C31 0%, #0E1729 100%) !important;
        border: 1px solid rgba(255, 255, 255, 0.08) !important;
        border-radius: 16px !important;
        padding: 24px !important;
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.55) !important;
    }

    .stButton > button, div[data-testid="stFormSubmitButton"] > button {
        background: linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%) !important;
        color: #FFFFFF !important;
        border: 1px solid rgba(96, 165, 250, 0.3) !important;
        border-radius: 12px !important;
        height: 46px !important;
        font-weight: 600 !important;
        box-shadow: 0 4px 16px rgba(37, 99, 235, 0.35) !important;
        transition: all 0.2s ease !important;
    }

    .stButton > button:hover, div[data-testid="stFormSubmitButton"] > button:hover {
        transform: translateY(-1px);
        box-shadow: 0 8px 24px rgba(37, 99, 235, 0.5) !important;
    }

    div[data-testid="stDataFrame"] {
        border: 1px solid rgba(255, 255, 255, 0.08) !important;
        border-radius: 16px !important;
        overflow: hidden !important;
    }

    section[data-testid="stSidebar"] .stButton > button {
        background: transparent !important;
        border: 1px solid transparent !important;
        box-shadow: none !important;
        justify-content: flex-start !important;
        padding-left: 14px !important;
        height: 40px !important;
        border-radius: 12px !important;
    }

    section[data-testid="stSidebar"] .stButton > button:hover {
        background: rgba(37, 99, 235, 0.14) !important;
        border: 1px solid rgba(96, 165, 250, 0.25) !important;
        box-shadow: 0 4px 14px rgba(0, 0, 0, 0.25) !important;
    }

    /* Hide radio circles and style as enterprise nav pills */
    section[data-testid="stSidebar"] div[role="radiogroup"] > label > div:first-child {
        display: none !important;
    }
    section[data-testid="stSidebar"] div[role="radiogroup"] > label {
        padding: 10px 14px !important;
        border-radius: 10px !important;
        margin-bottom: 4px !important;
        transition: background 0.15s ease !important;
    }
    section[data-testid="stSidebar"] div[role="radiogroup"] > label:hover {
        background: rgba(37, 99, 235, 0.15) !important;
    }
    section[data-testid="stSidebar"] div[role="radiogroup"] > label[data-checked="true"] {
        background: linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%) !important;
        color: #FFFFFF !important;
        font-weight: 600 !important;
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
if "users_db" not in st.session_state:
    st.session_state.users_db = dict(DEMO_USERS)

# Login Screen
if st.session_state.user is None:
    _, center, _ = st.columns([1, 1.35, 1])
    with center:
        with st.container(border=True):
            st.markdown(
                """
                <div style="display:flex;align-items:center;gap:12px;margin-bottom:18px;">
                  <div style="width:42px;height:42px;border-radius:10px;background:rgba(37,99,235,0.2);border:1px solid rgba(59,130,246,0.45);display:flex;align-items:center;justify-content:center;color:#60a5fa;font-size:20px;">⚡</div>
                  <div>
                    <div style="font-size:18px;font-weight:700;color:#ffffff;line-height:1.2;">PDEWS Industrial AI</div>
                    <div style="font-size:12px;color:#94a3b8;">Production Disruption Early Warning System</div>
                  </div>
                </div>
                """,
                unsafe_allow_html=True,
            )
            username = st.text_input("Username", value="admin")
            password = st.text_input("Password", value="admin123", type="password")
            if st.button("Sign In to Plant Console", type="primary", use_container_width=True):
                creds = st.session_state.users_db.get(username.strip())
                if creds and creds[0] == password:
                    st.session_state.user = {
                        "username": username.strip(),
                        "role": creds[1],
                        "full_name": creds[2],
                    }
                    st.rerun()
                else:
                    st.error("Invalid credentials. Please try again.")

            with st.expander("New operator? Register New User"):
                reg_name = st.text_input("Full Name", key="reg_name")
                reg_user = st.text_input("New Username", key="reg_user")
                reg_role = st.selectbox("Role", ["Supervisor", "Engineer", "Manager", "Admin"], key="reg_role")
                reg_pass = st.text_input("New Password", type="password", key="reg_pass")
                if st.button("Create Account", use_container_width=True):
                    if reg_user.strip() and reg_pass and reg_name.strip():
                        st.session_state.users_db[reg_user.strip()] = (reg_pass, reg_role, reg_name.strip())
                        st.success(f"Account '{reg_user.strip()}' created! You can now sign in above.")
                    else:
                        st.warning("Please fill in all registration fields.")

            st.markdown("<hr style='border-color:rgba(255,255,255,0.08);margin:16px 0;'>", unsafe_allow_html=True)
            st.caption("🛡️ Quick Role-Based Demo Accounts:")
            r1c1, r1c2 = st.columns(2)
            r2c1, r2c2 = st.columns(2)
            if r1c1.button("Admin\nadmin", use_container_width=True):
                st.session_state.user = {"username": "admin", "role": "Admin", "full_name": "Alex Mercer"}
                st.rerun()
            if r1c2.button("Manager\nmanager", use_container_width=True):
                st.session_state.user = {"username": "manager", "role": "Manager", "full_name": "Priya Nair"}
                st.rerun()
            if r2c1.button("Engineer\nengineer", use_container_width=True):
                st.session_state.user = {"username": "engineer", "role": "Engineer", "full_name": "Marcus Vance"}
                st.rerun()
            if r2c2.button("Supervisor\nsupervisor", use_container_width=True):
                st.session_state.user = {"username": "supervisor", "role": "Supervisor", "full_name": "Elena Rostova"}
                st.rerun()
    st.stop()

user = st.session_state.user

# Top Sun / Moon Theme Toggle
_, t_sun, t_moon = st.columns([8, 0.6, 0.6])
if t_sun.button("☀️", help="Light Theme (White, Sky Blue & Light Red)"):
    st.session_state.theme_mode = "light"
    st.rerun()
if t_moon.button("🌙", help="Dark Theme (Full Blue)"):
    st.session_state.theme_mode = "dark"
    st.rerun()

header_bg = "linear-gradient(135deg, #2563EB, #1D4ED8)" if is_dark else "linear-gradient(135deg, #0EA5E9, #FB7185)"
st.sidebar.markdown(
    f"""
    <div style="background:{header_bg};border-radius:0 0 28px 28px;padding:18px 14px;margin:-16px -16px 16px -16px;text-align:center;color:#fff;">
      <div style="font-size:15px;font-weight:800;letter-spacing:0.04em;">⚡ pdews-ai</div>
      <div style="width:46px;height:46px;border-radius:50%;background:rgba(255,255,255,0.2);margin:10px auto 6px auto;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:18px;">{user['full_name'][0]}</div>
      <div style="font-size:14px;font-weight:700;">{user['full_name']}</div>
      <div style="font-size:11px;opacity:0.9;">{user['role']} · Plant Control</div>
    </div>
    """,
    unsafe_allow_html=True,
)

nav_items = [
    ("Dashboard", "📊 Dashboard"),
    ("Machines", "⚙️ Machines"),
    ("Production", "🏭 Production"),
    ("Maintenance", "🔧 Maintenance"),
    ("Inventory", "📦 Inventory"),
    ("Quality", "✅ Quality"),
    ("AI Engine", "🧠 AI Engine"),
    ("Digital Twin", "🏭 Digital Twin"),
    ("Analytics", "📈 Analytics"),
    ("AP Plant Map", "📍 AP Plant Map"),
    ("Alerts", "🚨 Alerts"),
    ("Reports", "📄 Reports"),
]

if "page" not in st.session_state:
    st.session_state.page = "Dashboard"

for key, label in nav_items:
    is_active = st.session_state.page == key
    if st.sidebar.button(
        label,
        key=f"nav_{key}",
        type="primary" if is_active else "secondary",
        use_container_width=True,
    ):
        st.session_state.page = key
        st.rerun()

page = st.session_state.page

st.sidebar.markdown("---")
st.sidebar.markdown(f"**{user['full_name']}**  \n`{user['role']}`")
if st.sidebar.button("Logout", use_container_width=True):
    st.session_state.user = None
    st.rerun()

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

    col_left, col_right = st.columns([2, 1])
    with col_left:
        st.subheader("Production Output by Shift")
        shift_df = df_prod.groupby("shift")[["target_units", "actual_units"]].sum()
        st.bar_chart(shift_df)
    with col_right:
        st.subheader("Machine Status Breakdown")
        status_df = df_machines["status"].value_counts()
        st.bar_chart(status_df)

    st.subheader("Recent Active Alerts")
    st.dataframe(df_alerts[df_alerts["status"] == "Active"].head(8), use_container_width=True)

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

elif page == "Digital Twin":
    st.title("🏭 Digital Twin Factory Floor")
    st.caption("Live synchronized factory simulation · Conveyors, robotic cells & thermal zones")
    estop = st.toggle("🚨 Emergency Shutdown Simulation", value=False)
    cols = st.columns(3)
    for idx, (_, row) in enumerate(df_machines.head(6).iterrows()):
        with cols[idx % 3]:
            st.metric(
                label=f"{row['machine_code']} · {row['name'][:18]}",
                value="0% (HALTED)" if estop else f"{row['health_score']}%",
                delta=f"{row['temperature']}°C · {row['status']}",
            )

elif page == "Analytics":
    st.title("📈 Executive Analytics & Sustainability")
    a1, a2, a3, a4 = st.columns(4)
    a1.metric("Plant OEE", f"{df_prod['efficiency_pct'].mean():.1f}%", "+2.4% vs target")
    a2.metric("MTBF / MTTR", "184h / 1.8h", "Reliability")
    a3.metric("CO₂ Emissions", "33.9 t", "-19.5% vs baseline")
    a4.metric("Monthly Output", "₹14.6 Cr", "412 MWh")
    st.bar_chart(df_prod.groupby("shift")[["target_units", "actual_units"]].sum())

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
