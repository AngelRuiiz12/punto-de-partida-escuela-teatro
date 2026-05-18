import { useState, useEffect } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { 
  Home, 
  Users, 
  BookOpen, 
  CreditCard, 
  Calendar, 
  FileText, 
  LogOut,
  Menu,
  X,
  Settings
} from "lucide-react";
import "./AdminDashboard.css";

const AdminPanel = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    document.title = "Punto de Partida - Panel de Administrador";
  }, []);

  const [adminData] = useState(() => {
    const savedUser = localStorage.getItem("user_data");
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const navigate = useNavigate();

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
      <div className="adminContainer">
        {/* Mobile Header */}
        <div className="mobileHeader">
          <button className="menuToggle" onClick={toggleSidebar}>
            {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
          <span className="mobileHeaderTitle">Admin Panel</span>
        </div>

        {/* Sidebar */}
        <div className={`sidebar ${isSidebarOpen ? "open" : ""}`}>
          <h1 className="sidebarTitle">{ adminData?.nombre_usuario || 'Admin sin nombre' }</h1>
          <nav className="sidebarNav">
            <NavLink
              className="adminNavLink"
              to={''}
              end
              onClick={closeSidebar}
            >
              <Home size={18} className="navIcon" /> Inicio
            </NavLink>
            <NavLink
              className="adminNavLink"
              to={'alumnos'}
              onClick={closeSidebar}
            >
              <Users size={18} className="navIcon" /> Alumnos
            </NavLink>
            <NavLink
              className="adminNavLink"
              to={'grupos'}
              onClick={closeSidebar}
            >
              <BookOpen size={18} className="navIcon" /> Grupos
            </NavLink>
            <NavLink
              className="adminNavLink"
              to={'pagos'}
              onClick={closeSidebar}
            >
              <CreditCard size={18} className="navIcon" /> Pagos
            </NavLink>
            <NavLink
                className="adminNavLink"
                to={'periodos-pago'}
                onClick={closeSidebar}
            >
              <Calendar size={18} className="navIcon" /> Periodos pago
            </NavLink>
            <NavLink
              className="adminNavLink"
              to={'facturacion'}
              onClick={closeSidebar}
            >
              <FileText size={18} className="navIcon" /> Facturación
            </NavLink>
              <NavLink
                className="adminNavLink"
                to={'configuracion'}
                onClick={closeSidebar}
              >
                  <Settings size={18} className="navIcon" /> Configuracion
              </NavLink>
          </nav>

          <button onClick={handleLogout} className="logoutBtn">
            <LogOut size={18} className="navIcon" /> Cerrar Sesión
          </button>
        </div>

        {/* Overlay for mobile when sidebar is open */}
        {isSidebarOpen && <div className="sidebarOverlay" onClick={closeSidebar}></div>}

        <div className="content">
          <h1 className="mainTitle">Panel de Administrador</h1>

          <Outlet />

        </div>
      </div>
  );
};

// STYLES OBJECT
const styles = {
  adminContainer: {
    display: 'flex',
    height: '100vh',
    fontFamily: 'Arial, sans-serif',
    backgroundColor: '#f2f2f2',
    overflow: 'hidden',
  },
  sidebar: {
    width: '250px',
    backgroundColor: '#aa2c2c',
    color: 'white',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    position: 'sticky',
    top: 0,
    boxSizing: 'border-box',
  },
  sidebarTitle: {
    fontSize: '1.2rem',
    marginBottom: '30px',
    textAlign: 'center',
  },
  sidebarButton: {
    backgroundColor: 'transparent',
    textDecoration: 'none',
    color: 'white',
    textAlign: 'left',
    padding: '12px',
    marginTop: '10px',
    border: '1px solid rgba(255,255,255,0.2)',
    borderRadius: '6px',
    cursor: 'pointer',
    transition: '0.3s',
    display: 'flex',
    alignItems: 'center',
  },
  sidebarButtonActive: {
    backgroundColor: "rgba(255, 255, 255, 0.25)",
    fontWeight: "700",
    boxShadow: "inset 0 2px 4px rgba(0, 0, 0, 0.1)",
  },
  content: {
    flexGrow: 1,
    padding: '40px',
    overflowY: 'auto',
  },
  mainTitle: {
    marginTop: 0,
    color: '#333',
  },
  card: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '12px',
    boxShadow: '0 0 10px rgba(0,0,0,0.1)',
  },
  input: {
    width: '100%',
    padding: '10px',
    margin: '10px 0',
    borderRadius: '6px',
    border: '1px solid #ccc',
    boxSizing: 'border-box', // Crucial for layout
  },
  buttonGroup: {
    display: 'flex',
    gap: '10px',
  },
  actionButton: {
    padding: '10px 15px',
    backgroundColor: '#aa2c2c',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
  },
  logoutBtn: {
    background: "#e74c3c",
    color: "white",
    border: "none",
    padding: "12px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "bold",
    marginTop: 'auto',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navIcon: {
    marginRight: '10px',
    verticalAlign: 'middle',
  }
};

export default AdminPanel;
