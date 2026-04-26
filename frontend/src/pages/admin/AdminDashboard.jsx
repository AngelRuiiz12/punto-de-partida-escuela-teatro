import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const AdminDashboard = () => {
  const [adminData, setAdminData] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const savedUser = localStorage.getItem("user_data");
    if (savedUser) setAdminData(JSON.parse(savedUser));
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <div style={styles.container}>
      {/* Sidebar */}
      <aside style={styles.sidebar}>
        <div style={styles.logoSection}>
          <h2 style={styles.logoText}>
            Teatro<span>Admin</span>
          </h2>
        </div>
        <nav style={styles.nav}>
          <button style={styles.navItemActive}>📊 Resumen General</button>
          <button style={styles.navItem}>👥 Gestión de Alumnos</button>
          <button style={styles.navItem}>💰 Control de Pagos</button>
          <button style={styles.navItem}>🎭 Grupos de Teatro</button>
        </nav>
        <button onClick={handleLogout} style={styles.logoutBtn}>
          Cerrar Sesión
        </button>
      </aside>

      {/* Main Content */}
      <main style={styles.main}>
        <header style={styles.header}>
          <h1>Resumen de Gestión</h1>
          <div style={styles.userBadge}>
            <span>
              Admin: <strong>{adminData?.nombre_usuario}</strong>
            </span>
          </div>
        </header>

        <div style={styles.statsGrid}>
          <div style={styles.card}>
            <span style={styles.cardLabel}>Alumnos Activos</span>
            <h2 style={styles.cardValue}>124</h2>
            <span style={styles.cardTrend}>+4 este mes</span>
          </div>
          <div style={styles.card}>
            <span style={styles.cardLabel}>Pagos Pendientes</span>
            <h2 style={{ ...styles.cardValue, color: "#e74c3c" }}>12</h2>
            <span style={styles.cardTrend}>Requieren atención</span>
          </div>
          <div style={styles.card}>
            <span style={styles.cardLabel}>Ingresos Abril</span>
            <h2 style={styles.cardValue}>2.480€</h2>
            <span style={styles.cardTrend}>85% recaudado</span>
          </div>
        </div>

        <section style={styles.tableSection}>
          <h3>Actividad Reciente</h3>
          <div style={styles.placeholderTable}>
            <p>
              Los datos en tiempo real de Supabase aparecerán aquí
              próximamente...
            </p>
          </div>
        </section>
      </main>
    </div>
  );
};

const styles = {
  container: {
    display: "flex",
    minHeight: "100vh",
    fontFamily: "'Segoe UI', Roboto, sans-serif",
    backgroundColor: "#f8f9fa",
  },
  sidebar: {
    width: "260px",
    backgroundColor: "#2c3e50",
    color: "white",
    display: "flex",
    flexDirection: "column",
    padding: "20px",
  },
  logoSection: {
    paddingBottom: "30px",
    borderBottom: "1px solid #34495e",
    marginBottom: "20px",
  },
  logoText: { margin: 0, fontSize: "1.5rem" },
  nav: { flex: 1, display: "flex", flexDirection: "column", gap: "10px" },
  navItem: {
    background: "none",
    border: "none",
    color: "#ecf0f1", 
    textAlign: "left",
    padding: "12px",
    cursor: "pointer",
    borderRadius: "8px",
    transition: "0.3s",
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  navItemActive: {
    background: "#3498db",
    border: "none",
    color: "white",
    textAlign: "left",
    padding: "12px",
    cursor: "pointer",
    borderRadius: "8px",
    fontWeight: "bold",
  },
  logoutBtn: {
    background: "#e74c3c",
    color: "white",
    border: "none",
    padding: "12px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "bold",
  },
  main: {
    flex: 1,
    padding: "40px",
    backgroundColor: "#f8f9fa",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "30px",
    color: "#2d3436",
  },
  userBadge: {
    background: "white",
    padding: "10px 20px",
    borderRadius: "30px",
    boxShadow: "0 2px 5px rgba(0,0,0,0.05)",
    color: "#2d3436",
    border: "1px solid #dfe6e9",
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "20px",
    marginBottom: "40px",
  },
  card: {
    background: "white",
    padding: "25px",
    borderRadius: "12px",
    boxShadow: "0 4px 6px rgba(0,0,0,0.05)",
  },
  cardLabel: {
    color: "#7f8c8d",
    fontSize: "0.9rem",
    textTransform: "uppercase",
  },
  cardValue: { margin: "10px 0", fontSize: "2rem", color: "#2c3e50" },
  cardTrend: { fontSize: "0.8rem", color: "#27ae60" },
  tableSection: {
    background: "white",
    padding: "20px",
    borderRadius: "12px",
    boxShadow: "0 4px 6px rgba(0,0,0,0.05)",
  },
  placeholderTable: {
    height: "200px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: "2px dashed #ecf0f1",
    color: "#95a5a6",
  },
};

export default AdminDashboard;
