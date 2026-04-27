import { useEffect, useState } from "react";
import {NavLink, Outlet, useNavigate} from "react-router-dom";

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
      <div style={styles.container}>
        {/* SIDEBAR */}
        <div style={styles.sidebar}>
          <h2 style={styles.sidebarTitle}>{alumnoData?.nombre || 'Usuario sin nombre'}</h2>
          <NavLink to="" style={styles.sidebarLink} className="alumnoNavLink">🏠 Inicio</NavLink>
          <NavLink to="perfil" style={styles.sidebarLink} className="alumnoNavLink">👤 Ver perfil</NavLink>
          <NavLink to="realizados" style={styles.sidebarLink} className="alumnoNavLink">💳 Pagos realizados</NavLink>
          <NavLink to="pendientes" style={styles.sidebarLink} className="alumnoNavLink">⏳ Pagos pendientes</NavLink>
          <NavLink to="nuevo" style={styles.sidebarLink} className="alumnoNavLink">➕ Nuevo pago</NavLink>
          <button onClick={handleLogout} style={styles.logoutBtn}>
            Cerrar Sesión
          </button>
        </div>

        {/* CONTENIDO */}
        <div style={styles.content}>
          <h1>Bienvenido {alumnoData?.nombre + ' ' + alumnoData?.apellidos || 'Usuario sin nombre'}</h1>
          <Outlet />
        </div>
      </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    height: '100vh',
    fontFamily: "'Segoe UI', Tahoma, sans-serif",
    backgroundColor: '#f5f7fb',
  },
  sidebar: {
    width: '240px',
    backgroundColor: '#aa2c2c',
    color: 'white',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
  },
  sidebarTitle: {
    marginBottom: '30px',
    fontSize: '1.5rem',
  },
  sidebarLink: {
    display: 'block',
    textDecoration: 'none',
    color: 'white',
    padding: '12px',
    borderRadius: '8px',
    marginBottom: '10px',
    fontSize: '18px',
    transition: 'background-color 0.2s',
  },
  content: {
    flex: 1,
    padding: '30px',
    overflowY: 'auto',
  },
  card: {
    background: 'white',
    padding: '20px',
    borderRadius: '12px',
    boxShadow: '0 4px 10px rgba(0,0,0,0.08)',
    marginTop: '20px',
  },
  label: {
    display: 'block',
    marginTop: '15px',
    fontWeight: 'bold',
  },
  input: {
    width: '100%',
    padding: '10px',
    marginTop: '5px',
    borderRadius: '8px',
    border: '1px solid #ccc',
    boxSizing: 'border-box',
  },
  saveButton: {
    marginTop: '20px',
    padding: '12px 20px',
    backgroundColor: '#aa2c2c',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
  }, logoutBtn: {
    background: "#e74c3c",
    color: "white",
    border: "none",
    padding: "12px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "bold",
    marginTop: 'auto',
  }
};

export default AlumnoDashboard;