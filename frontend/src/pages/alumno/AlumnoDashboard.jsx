import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { 
  Home, 
  User, 
  CreditCard, 
  PlusCircle, 
  LogOut 
} from "lucide-react";

const AlumnoDashboard = () => {
  const [alumnoData, setAlumnoData] = useState(null);
  const [grupos, setGrupos] = useState([]);
  const [pagos, setPagos] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      document.title = "Punto de Partida - Panel de Alumno";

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
            ...styles.sidebarButton,
            ...(isActive && styles.sidebarButtonActive),
          })}
        >
          <Home size={18} style={styles.navIcon} /> Inicio
        </NavLink>
        <NavLink
          to="perfil"
          end
          style={({ isActive }) => ({
            ...styles.sidebarButton,
            ...(isActive && styles.sidebarButtonActive),
          })}
        >
          <User size={18} style={styles.navIcon} /> Ver perfil
        </NavLink>
        <NavLink
          to="realizados"
          end
          style={({ isActive }) => ({
            ...styles.sidebarButton,
            ...(isActive && styles.sidebarButtonActive),
          })}
        >
          <CreditCard size={18} style={styles.navIcon} /> Pagos realizados
        </NavLink>
        <NavLink
          to="nuevo"
          end
          style={({ isActive }) => ({
            ...styles.sidebarButton,
            ...(isActive && styles.sidebarButtonActive),
          })}
        >
          <PlusCircle size={18} style={styles.navIcon} /> Nuevo pago
        </NavLink>
        <button onClick={handleLogout} style={styles.logoutBtn}>
          <LogOut size={18} style={styles.navIcon} /> Cerrar Sesión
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
    fontFamily: "Arial, sans-serif",
    backgroundColor: "#f2f2f2",
    overflow: "hidden",
  },
  sidebar: {
    width: "250px",
    backgroundColor: "#aa2c2c",
    color: "white",
    padding: "20px",
    display: "flex",
    flexDirection: "column",
    height: "100vh",
    position: "sticky",
    top: 0,
    boxSizing: "border-box",
  },
  sidebarTitle: {
    fontSize: "1.2rem",
    marginBottom: "30px",
    textAlign: "center",
  },
  sidebarButton: {
    backgroundColor: "transparent",
    textDecoration: "none",
    color: "white",
    textAlign: "left",
    padding: "12px",
    marginTop: "10px",
    border: "1px solid rgba(255,255,255,0.2)",
    borderRadius: "6px",
    cursor: "pointer",
    transition: "0.3s",
    display: "flex",
    alignItems: "center",
  },
  sidebarButtonActive: {
    backgroundColor: "rgba(255, 255, 255, 0.25)",
    fontWeight: "700",
    boxShadow: "inset 0 2px 4px rgba(0, 0, 0, 0.1)",
  },
  content: {
    flexGrow: 1,
    padding: "40px",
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
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  navIcon: {
    marginRight: "10px",
    verticalAlign: "middle",
  },
};

export default AlumnoDashboard;
