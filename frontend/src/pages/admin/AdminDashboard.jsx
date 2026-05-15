import { useState, useEffect } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { 
  Home, 
  Users, 
  BookOpen, 
  CreditCard, 
  Calendar, 
  FileText, 
  LogOut 
} from "lucide-react";
import "./AdminDashboard.css";

const AdminPanel = () => {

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

  return (
      <div className="adminContainer">

        <div className="sidebar">
          <h1 className="sidebarTitle">{ adminData?.nombre_usuario || 'Admin sin nombre' }</h1>
          <NavLink
            className="adminNavLink"
            to={''}
            end
          >
            <Home size={18} className="navIcon" /> Inicio
          </NavLink>
          <NavLink
            className="adminNavLink"
            to={'alumnos'}
          >
            <Users size={18} className="navIcon" /> Alumnos
          </NavLink>
          <NavLink
            className="adminNavLink"
            to={'grupos'}
          >
            <BookOpen size={18} className="navIcon" /> Grupos
          </NavLink>
          <NavLink
            className="adminNavLink"
            to={'pagos'}
          >
            <CreditCard size={18} className="navIcon" /> Pagos
          </NavLink>
          <NavLink
              className="adminNavLink"
              to={'periodos-pago'}
          >
            <Calendar size={18} className="navIcon" /> Periodos pago
          </NavLink>
          <NavLink
            className="adminNavLink"
            to={'facturacion'}
          >
            <FileText size={18} className="navIcon" /> Facturación
          </NavLink>
          <button onClick={handleLogout} className="logoutBtn">
            <LogOut size={18} className="navIcon" /> Cerrar Sesión
          </button>
        </div>

        <div className="content">
          <h1 className="mainTitle">Panel de Administrador</h1>

          <Outlet />

        </div>
      </div>
  );
};

export default AdminPanel;
