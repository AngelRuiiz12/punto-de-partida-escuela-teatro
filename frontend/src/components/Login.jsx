import {useEffect, useState} from "react";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // Si ya está autenticado.
  useEffect(() => {
    if (localStorage.getItem("token") &&
        localStorage.getItem("user_data") &&
        localStorage.getItem("user_role")) {

      navigate("/" + localStorage.getItem("user_role") + "/dashboard");
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const url = isAdmin ? "/api/admin/login" : "/api/login";

    try {
      const response = await api.post(url, { email, password });

      const { token, admin, alumno } = response.data;
      const userData = admin || alumno;
      const role = admin ? "admin" : "alumno";

      localStorage.setItem("token", token);
      localStorage.setItem("user_data", JSON.stringify(userData));
      localStorage.setItem("user_role", role);

      navigate(`/${role}/dashboard`);
    } catch (error) {

      if (error.response) {

        if (error.response.status !== 500) {

          setError(error.response.data.message);

        } else {

          setError('Error en el servidor.');

        }

      }

    }
  };

  return (
    <div style={styles.pageWrapper}>
      <div style={styles.loginContainer}>
        {/* Panel de Marca/Bienvenida */}
        <div style={styles.brandPanel}>
          <div style={styles.logoCircle}>🎭</div>
          <h1 style={styles.brandTitle}>
            Escuela <br /> de Teatro
          </h1>
          <p style={styles.brandSubtitle}>Accede a tu panel personal</p>
        </div>

        {/* Panel de Formulario */}
        <div style={styles.formPanel}>
          <form onSubmit={handleSubmit} style={styles.form}>
            <h2 style={styles.formTitle}>Iniciar Sesión</h2>

            {/* Selector de Rol (Estilo Pestañas Modernas) */}
            <div style={styles.roleSelector}>
              <button
                type="button"
                onClick={() => setIsAdmin(false)}
                style={!isAdmin ? styles.roleTabActiveAlumno : styles.roleTab}
              >
                Alumno
              </button>
              <button
                type="button"
                onClick={() => setIsAdmin(true)}
                style={isAdmin ? styles.roleTabActiveAdmin : styles.roleTab}
              >
                Administrador
              </button>
            </div>

            {/* Mensaje de error en la página en vez de un alert. */}
            { error && (
                <p style={styles.error}>
                  {error}
                </p>
            )}

            {/* Inputs con Iconos (Simulados) */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>Correo Electrónico</label>
              <input
                type="email"
                placeholder="ejemplo@correo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={styles.input}
                required
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Contraseña</label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={styles.input}
                required
              />
            </div>

            {/* Botón de Acción Dinámico */}
            <button
              type="submit"
              style={isAdmin ? styles.submitBtnAdmin : styles.submitBtnAlumno}
            >
              Entrar como {isAdmin ? "Administrador" : "Alumno"} →
            </button>

            <p style={styles.footerText}>
              Si tienes problemas con tu acceso, contacta con secretaría.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

// --- PALETA DE COLORES ---
const colors = {
  bg: "#f4f7f6",
  white: "#ffffff",
  textDark: "#2d3436",
  textLight: "#636e72",
  adminAction: "#3498db", // Azul para Admin
  adminActionHover: "#2980b9",
  alumnoAction: "#1abc9c", // Verde para Alumno
  alumnoActionHover: "#16a085",
  border: "#dfe6e9",
};

// --- ESTILOS MODERNOS ---
const styles = {
  pageWrapper: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "100vh",
    backgroundColor: colors.bg,
    fontFamily: "system-ui, -apple-system, sans-serif",
    padding: "20px",
  },
  loginContainer: {
    display: "flex",
    width: "850px",
    backgroundColor: colors.white,
    borderRadius: "20px",
    boxShadow: "0 15px 35px rgba(0,0,0,0.1)",
    overflow: "hidden", // Para que el redondeo corte el panel lateral
  },
  // Panel Izquierdo (Marca)
  brandPanel: {
    flex: 1,
    background: `linear-gradient(135deg, #2c3e50 0%, #4a69bd 100%)`,
    color: "white",
    padding: "60px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "flex-start",
  },
  logoCircle: {
    fontSize: "3rem",
    background: "rgba(255,255,255,0.1)",
    padding: "15px",
    borderRadius: "50%",
    marginBottom: "30px",
  },
  brandTitle: {
    margin: 0,
    fontSize: "2.5rem",
    fontWeight: "bold",
    lineHeight: "1.2",
  },
  brandSubtitle: {
    color: "rgba(255,255,255,0.7)",
    marginTop: "10px",
    fontSize: "1rem",
  },

  // Panel Derecho (Formulario)
  formPanel: {
    flex: 1.2,
    padding: "60px",
    display: "flex",
    alignItems: "center",
  },
  form: {
    width: "100%",
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },
  formTitle: {
    margin: 0,
    color: colors.textDark,
    fontSize: "1.8rem",
    fontWeight: "bold",
    marginBottom: "10px",
  },

  // Selector de Rol
  roleSelector: {
    display: "flex",
    background: "#eee",
    padding: "5px",
    borderRadius: "10px",
    marginBottom: "10px",
  },
  roleTab: {
    flex: 1,
    padding: "10px",
    cursor: "pointer",
    border: "none",
    background: "none",
    borderRadius: "8px",
    color: colors.textLight,
    fontWeight: "500",
    transition: "0.3s",
  },
  roleTabActiveAdmin: {
    flex: 1,
    padding: "10px",
    cursor: "pointer",
    border: "none",
    borderRadius: "8px",
    background: colors.white,
    color: colors.adminAction,
    fontWeight: "bold",
    boxShadow: "0 2px 5px rgba(0,0,0,0.05)",
  },
  roleTabActiveAlumno: {
    flex: 1,
    padding: "10px",
    cursor: "pointer",
    border: "none",
    borderRadius: "8px",
    background: colors.white,
    color: colors.alumnoAction,
    fontWeight: "bold",
    boxShadow: "0 2px 5px rgba(0,0,0,0.05)",
  },

  // Inputs
  inputGroup: { display: "flex", flexDirection: "column", gap: "5px" },
  label: { fontSize: "0.9rem", color: colors.textDark, fontWeight: "500" },
  input: {
    padding: "15px",
    borderRadius: "10px",
    border: `1px solid ${colors.border}`,
    backgroundColor: colors.white,
    fontSize: "1rem",
    color: "#2d3436", 
    transition: "border-color 0.3s",
    outline: "none",
  },

  // Botones de Enviar
  submitBtnAdmin: {
    padding: "15px",
    borderRadius: "10px",
    border: "none",
    backgroundColor: colors.adminAction,
    color: "white",
    fontSize: "1rem",
    fontWeight: "bold",
    cursor: "pointer",
    transition: "0.3s",
    marginTop: "10px",
    boxShadow: "0 5px 10px rgba(52, 152, 219, 0.2)",
  },
  submitBtnAlumno: {
    padding: "15px",
    borderRadius: "10px",
    border: "none",
    backgroundColor: colors.alumnoAction,
    color: "white",
    fontSize: "1rem",
    fontWeight: "bold",
    cursor: "pointer",
    transition: "0.3s",
    marginTop: "10px",
    boxShadow: "0 5px 10px rgba(26, 188, 156, 0.2)",
  },

  footerText: {
    color: colors.textLight,
    fontSize: "0.8rem",
    textAlign: "center",
    marginTop: "20px",
  },

  error: {
    color: "red",
    fontSize: "1.2rem",
    textAlign: "center",
  }
};

export default Login;
