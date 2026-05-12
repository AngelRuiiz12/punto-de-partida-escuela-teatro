import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import api from "../../api/axios";

const AlumnoDashboard = () => {
  const [alumnoData, setAlumnoData] = useState(null);
  const [grupos, setGrupos] = useState([]);
  const [pagos, setPagos] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {

      // Usar datos locales de localstorage hasta que cargue la API para que no salga undefined.
      const cachedUserData = JSON.parse(localStorage.getItem("user_data"));
      setAlumnoData(cachedUserData);

      try {
        const token = localStorage.getItem("token");
        if (!token) {
          navigate("/login");
          return;
        }

        const alumnoResponse = await api.get("/api/alumno/datos");
        setAlumnoData(alumnoResponse.data.data);
        setGrupos(alumnoResponse.data.data.matriculaciones || []);

        const pagosResponse = await api.get("/api/pagos/mis-pagos");
        setPagos(pagosResponse.data.data || []);
      } catch (err) {
        console.error(err);
      }
    };

    fetchData();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <div style={styles.container}>
      {/* SIDEBAR */}
      <div style={styles.sidebar}>
        <h2 style={styles.sidebarTitle}>
          {alumnoData?.nombre || "Usuario sin nombre"}
        </h2>
        <NavLink
          to=""
          end
          style={({ isActive }) => ({
            ...styles.sidebarLink,
            ...(isActive && styles.sidebarLinkActive),
          })}
        >
          🏠 Inicio
        </NavLink>
        <NavLink
          to="perfil"
          end
          style={({ isActive }) => ({
            ...styles.sidebarLink,
            ...(isActive && styles.sidebarLinkActive),
          })}
        >
          👤 Ver perfil
        </NavLink>
        <NavLink
          to="realizados"
          end
          style={({ isActive }) => ({
            ...styles.sidebarLink,
            ...(isActive && styles.sidebarLinkActive),
          })}
        >
          💳 Pagos realizados
        </NavLink>
        <NavLink
          to="pendientes"
          end
          style={({ isActive }) => ({
            ...styles.sidebarLink,
            ...(isActive && styles.sidebarLinkActive),
          })}
        >
          ⏳ Pagos pendientes
        </NavLink>
        <NavLink
          to="nuevo"
          end
          style={({ isActive }) => ({
            ...styles.sidebarLink,
            ...(isActive && styles.sidebarLinkActive),
          })}
        >
          ➕ Nuevo pago
        </NavLink>
        <button onClick={handleLogout} style={styles.logoutBtn}>
          Cerrar Sesión
        </button>
      </div>

      {/* CONTENIDO */}
      <div style={styles.content}>
        <h1>
          Bienvenido{" "}
          {alumnoData?.nombre + " " + alumnoData?.apellidos ||
            "Usuario sin nombre"}
        </h1>
        <Outlet context={{ alumnoData, setAlumnoData, grupos, pagos }} />
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: "flex",
    height: "100vh",
    fontFamily: "'Segoe UI', Tahoma, sans-serif",
    backgroundColor: "#f5f7fb",
  },
  sidebar: {
    width: "240px",
    backgroundColor: "#aa2c2c",
    color: "white",
    padding: "20px",
    display: "flex",
    flexDirection: "column",
  },
  sidebarTitle: {
    marginBottom: "30px",
    fontSize: "1.5rem",
  },
  sidebarLink: {
    display: "inline-flex",
    alignItems: "center",
    gap: "10px",
    textDecoration: "none",
    color: "white",
    padding: "12px 10px",
    borderRadius: "8px",
    marginBottom: "10px",
    fontSize: "17px",
    transition: "all 0.3s ease",
    cursor: "pointer",
    backgroundColor: "transparent",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  sidebarLinkActive: {
    backgroundColor: "rgba(255, 255, 255, 0.25)",
    fontWeight: "700",
    boxShadow: "inset 0 2px 4px rgba(0, 0, 0, 0.1)",
  },
  content: {
    flex: 1,
    padding: "30px",
    overflowY: "auto",
  },
  logoutBtn: {
    background: "#e74c3c",
    color: "white",
    border: "none",
    padding: "12px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "bold",
    marginTop: "auto",
  },
};

export default AlumnoDashboard;
