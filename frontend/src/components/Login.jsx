import { useEffect, useState } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";
import logo from '../assets/logo.png';
import './Login.css';

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // Si ya está autenticado.
  useEffect(() => {
    if (
      localStorage.getItem("token") &&
      localStorage.getItem("user_data") &&
      localStorage.getItem("user_role")
    ) {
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
          setError("Error en el servidor.");
        }
      }
    }
  };

  return (
    <div className="loginPageWrapper">
      <div className="loginContainer">
        {/* Panel de Marca/Bienvenida */}
        <div className="leftPanel">
          <img src={logo} alt="Punto de Partida" className="logoImg" />
          <p className="loginSubtitle">Accede a tu panel personal</p>
        </div>

        {/* Panel de Formulario */}
        <div className="formPanel">
          <form onSubmit={handleSubmit} className="loginForm">
            <h2 className="formTitle">Iniciar Sesión</h2>

            {/* Selector de Rol */}
            <div className="roleSelector">
              <button
                type="button"
                onClick={() => setIsAdmin(false)}
                className={`roleTab ${!isAdmin ? 'active-alumno' : ''}`}
              >
                Alumno
              </button>
              <button
                type="button"
                onClick={() => setIsAdmin(true)}
                className={`roleTab ${isAdmin ? 'active-admin' : ''}`}
              >
                Administrador
              </button>
            </div>

            {/* Mensaje de error */}
            {error && <p className="loginError">{error}</p>}

            {/* Inputs */}
            <div className="inputGroup">
              <label className="inputLabel">Correo Electrónico</label>
              <input
                type="email"
                placeholder="ejemplo@correo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="loginInput"
                required
              />
            </div>

            <div className="inputGroup">
              <label className="inputLabel">Contraseña</label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="loginInput"
                required
              />
            </div>

            {/* Botón de Acción Dinámico */}
            <button
              type="submit"
              className={`submitBtn ${isAdmin ? 'admin' : 'alumno'}`}
            >
              Entrar como {isAdmin ? "Administrador" : "Alumno"} →
            </button>

            <p className="loginFooterText">
              Si tienes problemas con tu acceso, contacta con secretaría.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
