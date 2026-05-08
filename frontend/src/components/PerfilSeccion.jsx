import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import api from "../api/axios";

const emptyForm = {
  nombre: "",
  apellidos: "",
  email: "",
  telefono: "",
};

const getAlumnoFromResponse = (response) => response.data?.data || response.data;

const PerfilSeccion = () => {
  const { alumnoData, setAlumnoData } = useOutletContext();
  const [formData, setFormData] = useState(emptyForm);
  const [matriculaciones, setMatriculaciones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fillForm = (alumno) => {
    setFormData({
      nombre: alumno?.nombre || "",
      apellidos: alumno?.apellidos || "",
      email: alumno?.email || "",
      telefono: alumno?.telefono || "",
    });
    setMatriculaciones(alumno?.matriculaciones || []);
  };

  useEffect(() => {
    const loadAlumno = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await api.get("/api/alumno/datos");
        const alumno = getAlumnoFromResponse(response);

        fillForm(alumno);
        setAlumnoData?.(alumno);
        localStorage.setItem("user_data", JSON.stringify(alumno));
      } catch (err) {
        console.error("Error cargando perfil:", err);
        const cachedAlumno =
          alumnoData || JSON.parse(localStorage.getItem("user_data") || "null");

        if (cachedAlumno) {
          fillForm(cachedAlumno);
          setError(
            "No se pudo actualizar el perfil desde la API. Mostrando los datos guardados.",
          );
        } else {
          setError("No se pudieron cargar tus datos de perfil.");
        }
      } finally {
        setLoading(false);
      }
    };

    loadAlumno();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));
  };

  const getValidationMessage = (err) => {
    const errors = err.response?.data?.errors;

    if (!errors) {
      return err.response?.data?.message || "No se pudieron guardar los cambios.";
    }

    return Object.values(errors).flat().join(" ");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await api.put("/api/alumno/datos", formData);
      const alumnoActualizado = getAlumnoFromResponse(response);

      fillForm(alumnoActualizado);
      setAlumnoData?.(alumnoActualizado);
      localStorage.setItem("user_data", JSON.stringify(alumnoActualizado));
      setSuccess("Perfil actualizado correctamente.");
    } catch (err) {
      console.error("Error actualizando perfil:", err);
      setError(getValidationMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={styles.card}>
        <h2 style={styles.title}>Perfil</h2>
        <p style={styles.mutedText}>Cargando tus datos...</p>
      </div>
    );
  }

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <div>
          <p style={styles.sectionLabel}>Datos personales</p>
          <h2 style={styles.title}>Mi perfil</h2>
        </div>
      </div>

      {error && <p style={styles.error}>{error}</p>}
      {success && <p style={styles.success}>{success}</p>}

      <form onSubmit={handleSubmit} style={styles.form}>
        <div style={styles.formGrid}>
          <div style={styles.inputGroup}>
            <label htmlFor="nombre" style={styles.label}>
              Nombre
            </label>
            <input
              id="nombre"
              name="nombre"
              type="text"
              style={styles.input}
              value={formData.nombre}
              onChange={handleChange}
              required
            />
          </div>

          <div style={styles.inputGroup}>
            <label htmlFor="apellidos" style={styles.label}>
              Apellidos
            </label>
            <input
              id="apellidos"
              name="apellidos"
              type="text"
              style={styles.input}
              value={formData.apellidos}
              onChange={handleChange}
              required
            />
          </div>

          <div style={styles.inputGroup}>
            <label htmlFor="email" style={styles.label}>
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              style={styles.input}
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div style={styles.inputGroup}>
            <label htmlFor="telefono" style={styles.label}>
              Telefono
            </label>
            <input
              id="telefono"
              name="telefono"
              type="tel"
              style={styles.input}
              value={formData.telefono}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        {matriculaciones.length > 0 && (
          <div style={styles.readOnlySection}>
            <p style={styles.readOnlyTitle}>Matriculaciones</p>
            <div style={styles.badgeList}>
              {matriculaciones.map((matriculacion) => (
                <span
                  key={matriculacion.id_alumno_grupo}
                  style={styles.badge}
                >
                  {matriculacion.curso} - {matriculacion.nombre_grupo}
                </span>
              ))}
            </div>
          </div>
        )}

        <button type="submit" style={styles.saveButton} disabled={saving}>
          {saving ? "Guardando..." : "Guardar cambios"}
        </button>
      </form>
    </div>
  );
};

export default PerfilSeccion;

const styles = {
  card: {
    background: "white",
    padding: "28px",
    borderRadius: "12px",
    boxShadow: "0 4px 10px rgba(0,0,0,0.08)",
    marginTop: "20px",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "22px",
    gap: "16px",
  },
  sectionLabel: {
    margin: 0,
    color: "#aa2c2c",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    fontSize: "0.78rem",
    fontWeight: "700",
  },
  title: {
    margin: "6px 0 0",
    color: "#2b2b2b",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "18px",
  },
  inputGroup: {
    display: "flex",
    flexDirection: "column",
  },
  label: {
    marginBottom: "8px",
    fontWeight: "bold",
    color: "#333",
  },
  input: {
    width: "100%",
    padding: "12px",
    borderRadius: "8px",
    border: "1px solid #ccc",
    boxSizing: "border-box",
    fontSize: "1rem",
    outline: "none",
  },
  readOnlySection: {
    border: "1px solid #eceff4",
    backgroundColor: "#f8f8fb",
    borderRadius: "10px",
    padding: "16px",
  },
  readOnlyTitle: {
    margin: "0 0 12px",
    fontWeight: "700",
    color: "#333",
  },
  badgeList: {
    display: "flex",
    flexWrap: "wrap",
    gap: "10px",
  },
  badge: {
    display: "inline-flex",
    padding: "8px 12px",
    borderRadius: "999px",
    backgroundColor: "#fdecea",
    color: "#aa2c2c",
    fontWeight: "700",
    fontSize: "0.85rem",
  },
  saveButton: {
    alignSelf: "flex-start",
    padding: "12px 20px",
    backgroundColor: "#aa2c2c",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "700",
  },
  error: {
    margin: "0 0 16px",
    padding: "12px",
    borderRadius: "8px",
    backgroundColor: "#fff5f5",
    color: "#c53030",
    fontWeight: "600",
  },
  success: {
    margin: "0 0 16px",
    padding: "12px",
    borderRadius: "8px",
    backgroundColor: "#e6fffa",
    color: "#2c7a7b",
    fontWeight: "600",
  },
  mutedText: {
    color: "#777",
  },
};
