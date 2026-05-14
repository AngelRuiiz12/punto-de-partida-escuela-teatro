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
  Settings
} from "lucide-react";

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
      <div style={styles.adminContainer}>

        <div style={styles.sidebar}>
          <h1 style={styles.sidebarTitle}>{ adminData?.nombre_usuario || 'Admin sin nombre' }</h1>
          <NavLink
            style={({ isActive }) => ({
              ...styles.sidebarButton,
              ...(isActive && styles.sidebarButtonActive),
            })}
            className={'adminNavLink'}
            to={''}
            end
          >
            <Home size={18} style={styles.navIcon} /> Inicio
          </NavLink>
          <NavLink
            style={({ isActive }) => ({
              ...styles.sidebarButton,
              ...(isActive && styles.sidebarButtonActive),
            })}
            className={'adminNavLink'}
            to={'alumnos'}
          >
            <Users size={18} style={styles.navIcon} /> Alumnos
          </NavLink>
          <NavLink
            style={({ isActive }) => ({
              ...styles.sidebarButton,
              ...(isActive && styles.sidebarButtonActive),
            })}
            className={'adminNavLink'}
            to={'grupos'}
          >
            <BookOpen size={18} style={styles.navIcon} /> Grupos
          </NavLink>
          <NavLink
            style={({ isActive }) => ({
              ...styles.sidebarButton,
              ...(isActive && styles.sidebarButtonActive),
            })}
            className={'adminNavLink'}
            to={'pagos'}
          >
            <CreditCard size={18} style={styles.navIcon} /> Pagos
          </NavLink>
          <NavLink
              style={({ isActive }) => ({
                ...styles.sidebarButton,
                ...(isActive && styles.sidebarButtonActive),
              })}
              className={'adminNavLink'}
              to={'periodos-pago'}
          >
            <Calendar size={18} style={styles.navIcon} /> Periodos pago
          </NavLink>
          <NavLink
            style={({ isActive }) => ({
              ...styles.sidebarButton,
              ...(isActive && styles.sidebarButtonActive),
            })}
            className={'adminNavLink'}
            to={'facturacion'}
          >
            <FileText size={18} style={styles.navIcon} /> Facturación
          </NavLink>
          <NavLink
              style={({ isActive }) => ({
                ...styles.sidebarButton,
                ...(isActive && styles.sidebarButtonActive),
              })}
              className={'adminNavLink'}
              to={'configuracion'}
          >
            <Settings size={18} style={styles.navIcon} /> Configuración
          </NavLink>
          <button onClick={handleLogout} style={styles.logoutBtn}>
            <LogOut size={18} style={styles.navIcon} /> Cerrar Sesión
          </button>
        </div>

        <div style={styles.content}>
          <h1 style={styles.mainTitle}>Panel de Administrador</h1>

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
