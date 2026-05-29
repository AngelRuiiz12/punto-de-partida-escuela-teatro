import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { 
  Home, 
  User, 
  CreditCard, 
  PlusCircle, 
  LogOut,
  Menu,
  X
} from "lucide-react";
import "./AlumnoDashboard.css";

const AlumnoDashboard = () => {
  const [alumnoData, setAlumnoData] = useState(null);
  const [grupos, setGrupos] = useState([]);
  const [pagos, setPagos] = useState([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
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

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  return (
    <div className="alumnoContainer">
      {/* Mobile Header */}
      <div className="mobileHeader">
        <button className="menuToggle" onClick={toggleSidebar}>
          {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
        <span className="mobileHeaderTitle">Panel de Alumno</span>
      </div>

      {/* SIDEBAR */}
      <div className={`sidebar ${isSidebarOpen ? "open" : ""}`}>
        <h2 className="sidebarTitle">
          {alumnoData?.nombre || "Usuario"}
        </h2>
        <nav className="sidebarNav">
          <NavLink
            to=""
            end
            className="alumnoNavLink"
            onClick={closeSidebar}
          >
            <Home size={18} className="navIcon" /> Inicio
          </NavLink>
          <NavLink
            to="perfil"
            end
            className="alumnoNavLink"
            onClick={closeSidebar}
          >
            <User size={18} className="navIcon" /> Ver perfil
          </NavLink>
          <NavLink
            to="realizados"
            end
            className="alumnoNavLink"
            onClick={closeSidebar}
          >
            <CreditCard size={18} className="navIcon" /> Pagos realizados
          </NavLink>
          <NavLink
            to="nuevo"
            end
            className="alumnoNavLink"
            onClick={closeSidebar}
          >
            <PlusCircle size={18} className="navIcon" /> Nuevo pago
          </NavLink>
        </nav>
        <button onClick={handleLogout} className="logoutBtn">
          <LogOut size={18} className="navIcon" /> Cerrar Sesión
        </button>
      </div>

      {/* Overlay for mobile when sidebar is open */}
      {isSidebarOpen && <div className="sidebarOverlay" onClick={closeSidebar}></div>}

      {/* CONTENIDO */}
      <div className="content">
        <h1 className="mainTitle">
          Bienvenido{" "}
          {alumnoData?.nombre + " " + (alumnoData?.apellidos || "") ||
            "Usuario"}
        </h1>
        <Outlet context={{ alumnoData, setAlumnoData, grupos, pagos }} />
      </div>
    </div>
  );
};

export default AlumnoDashboard;
