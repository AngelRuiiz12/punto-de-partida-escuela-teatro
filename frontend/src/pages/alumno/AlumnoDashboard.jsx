import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const AlumnoDashboard = () => {
  const [alumnoData, setAlumnoData] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const savedUser = localStorage.getItem("user_data");
    if (savedUser) setAlumnoData(JSON.parse(savedUser));
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <div style={styles.wrapper}>
      <header style={styles.topBar}>
        <div style={styles.brand}>🎭 Escuela de Teatro</div>
        <button onClick={handleLogout} style={styles.logoutLink}>
          Cerrar Sesión
        </button>
      </header>

      <main style={styles.container}>
        <section style={styles.welcome}>
          <h1>¡Hola, {alumnoData?.nombre}! 👋</h1>
          <p>Aquí tienes el estado de tus clases y pagos.</p>
        </section>

        <div style={styles.grid}>
          <div style={styles.infoCard}>
            <div style={styles.iconBox}>💰</div>
            <h3>Mi Estado de Pago</h3>
            <div style={styles.statusBadge}>PAGADO - ABRIL</div>
            <p style={styles.smallText}>Próximo recibo: 1 de Mayo</p>
          </div>

          <div style={styles.infoCard}>
            <div style={styles.iconBox}>🎭</div>
            <h3>Mi Grupo</h3>
            <p style={styles.groupName}>Grupo Adultos - Avanzado</p>
            <p style={styles.smallText}>Lunes y Miércoles de 19:00 a 21:00</p>
          </div>

          <div style={styles.wideCard}>
            <h3>Información de Perfil</h3>
            <div style={styles.profileDetails}>
              <div style={styles.field}>
                <span>Email:</span> <strong>{alumnoData?.email}</strong>
              </div>
              <div style={styles.field}>
                <span>Teléfono:</span>{" "}
                <strong>{alumnoData?.telefono || "No registrado"}</strong>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

const styles = {
  wrapper: {
    minHeight: "100vh",
    backgroundColor: "#f0f2f5",
    fontFamily: "'Segoe UI', sans-serif",
    color: "#2d3436", 
  },
  topBar: {
    background: "#1abc9c",
    color: "white",
    padding: "15px 50px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  brand: { fontSize: "1.3rem", fontWeight: "bold" },
  logoutLink: {
    background: "none",
    border: "1px solid white",
    color: "white",
    padding: "5px 15px",
    borderRadius: "5px",
    cursor: "pointer",
  },
  container: { maxWidth: "1000px", margin: "0 auto", padding: "40px 20px" },
  welcome: {
    marginBottom: "30px",
    textAlign: "center", 
    padding: "20px 0", 
    color: "#2d3436", 
    backgroundColor: "transparent", 
  },
  grid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "25px" },
  infoCard: {
    background: "white",
    padding: "25px",
    borderRadius: "15px",
    boxShadow: "0 10px 20px rgba(0,0,0,0.05)",
    textAlign: "center",
    color: "#2d3436", 
  },
  iconBox: { fontSize: "2.5rem", marginBottom: "15px" },
  statusBadge: {
    background: "#d5f5e3",
    color: "#27ae60",
    padding: "8px 20px",
    borderRadius: "20px",
    display: "inline-block",
    fontWeight: "bold",
    margin: "10px 0",
  },
  smallText: { color: "#636e72", fontSize: "0.85rem" },
  groupName: {
    fontSize: "1.2rem",
    fontWeight: "bold",
    margin: "10px 0",
    color: "#2c3e50",
  },
  wideCard: {
    gridColumn: "span 2",
    background: "white",
    padding: "25px",
    borderRadius: "15px",
    boxShadow: "0 10px 20px rgba(0,0,0,0.05)",
    color: "#2d3436",
  },
  profileDetails: { display: "flex", gap: "40px", marginTop: "15px" },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: "5px",
    color: "#2d3436",
  },
};

export default AlumnoDashboard;
