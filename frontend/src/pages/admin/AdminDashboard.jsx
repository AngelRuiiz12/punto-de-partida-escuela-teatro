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
  X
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

export default AdminPanel;
