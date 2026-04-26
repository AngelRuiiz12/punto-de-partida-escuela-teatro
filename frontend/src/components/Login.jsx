import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      // 1. Necesario para Sanctum (Back-end Laravel)
      await api.get("/sanctum/csrf-cookie");

      // 2. Intento de login
      const response = await api.post("/api/login", { email, password });
      const { role, user } = response.data;

      console.log("Login exitoso:", user);

      // 3. Redirección por lógica de rol
      if (role === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/alumno/dashboard");
      }
    } catch (err) {
      console.error(err);
      setError("Credenciales incorrectas o error de servidor.");
    }
  };

  return (
    <div style={{ padding: "20px", maxWidth: "400px", margin: "0 auto" }}>
      <h2>Acceso Academia de Teatro</h2>

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: "10px" }}>
          <label>Correo Electrónico:</label>
          <br />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div style={{ marginBottom: "10px" }}>
          <label>Contraseña:</label>
          <br />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        {error && <p style={{ color: "red" }}>{error}</p>}

        <button type="submit">Entrar</button>
      </form>
    </div>
  );
};

export default Login;
