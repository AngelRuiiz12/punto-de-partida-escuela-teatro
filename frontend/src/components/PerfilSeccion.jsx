import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import api from "../api/axios";
import "./PerfilSeccion.css";

const initialForm = {
  nombre: "",
  apellidos: "",
  email: "",
  telefono: "",
};

const initialPasswordForm = {
  password_actual: "",
  password_nueva: "",
  password_nueva_confirmation: "",
};

const initialPaymentForm = {
  titular_cuenta: "",
  iban: "",
  entidad_bancaria: "",
  certificado_bancario: null,
};

const buildFormData = (alumno) => ({
  nombre: alumno?.nombre || "",
  apellidos: alumno?.apellidos || "",
  email: alumno?.email || "",
  telefono: alumno?.telefono || "",
});

const buildPaymentData = (alumno) => ({
  titular_cuenta: alumno?.titular_cuenta || "",
  iban: alumno?.iban || "",
  entidad_bancaria: alumno?.entidad_bancaria || "",
  certificado_bancario: null,
});

const formatCurrency = (value) => {
  const numberValue = Number(value || 0);
  return `${numberValue.toFixed(2)} EUR`;
};

const formatDate = (value) => {
  if (!value) return "No disponible";
  return new Date(value).toLocaleDateString("es-ES");
};

const PerfilSeccion = () => {
  const {
    alumnoData,
    setAlumnoData,
    grupos = [],
    pagos = [],
  } = useOutletContext();
  const [formData, setFormData] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [savingPaymentData, setSavingPaymentData] = useState(false);
  const [showPaymentPanel, setShowPaymentPanel] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [passwordForm, setPasswordForm] = useState(initialPasswordForm);
  const [paymentForm, setPaymentForm] = useState(initialPaymentForm);
  const [activeTab, setActiveTab] = useState("datos");

  useEffect(() => {
    const loadPerfil = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await api.get("/api/alumno/datos");
        const alumno = response.data.data;
        setFormData(buildFormData(alumno));
        setPaymentForm(buildPaymentData(alumno));
        setAlumnoData(alumno);
      } catch {
        const cachedUser = JSON.parse(localStorage.getItem("user_data"));

        if (cachedUser) {
          setFormData(buildFormData(cachedUser));
          setPaymentForm(buildPaymentData(cachedUser));
        }

        setError("No se han podido cargar los datos del perfil.");
      } finally {
        setLoading(false);
      }
    };

    loadPerfil();
  }, [setAlumnoData]);

  const fullName = `${formData.nombre || alumnoData?.nombre || "Alumno"} ${
    formData.apellidos || alumnoData?.apellidos || ""
  }`.trim();
  const initials = `${formData.nombre?.[0] || alumnoData?.nombre?.[0] || "A"}${
    formData.apellidos?.[0] || alumnoData?.apellidos?.[0] || ""
  }`.toUpperCase();
  const sortedPayments = [...pagos].sort(
    (a, b) => new Date(b.fecha || 0) - new Date(a.fecha || 0),
  );
  const paidPayments = pagos.filter((pago) =>
    ["VALIDADO", "PAGADO"].includes((pago.estado || "").toUpperCase()),
  );
  const pendingPayments = pagos.filter((pago) =>
    ["PENDIENTE", "ATRASADO"].includes((pago.estado || "").toUpperCase()),
  );
  const rejectedPayments = pagos.filter(
    (pago) => (pago.estado || "").toUpperCase() === "RECHAZADO",
  );
  const totalPaid = paidPayments.reduce(
    (total, pago) => total + Number(pago.importe || 0),
    0,
  );
  const totalPending = pendingPayments.reduce(
    (total, pago) => total + Number(pago.importe || 0),
    0,
  );
  const nextPayment = pendingPayments.sort(
    (a, b) => new Date(a.fecha || 0) - new Date(b.fecha || 0),
  )[0];
  const primaryGroup = grupos[0];
  const paymentState =
    pendingPayments.length === 0 && rejectedPayments.length === 0
      ? "Al dia"
      : pendingPayments.length > 0
        ? "Pendiente"
        : "Revisar";
  const hasPaymentData = Boolean(alumnoData?.iban && alumnoData?.titular_cuenta);
  const hasBankCertificate = Boolean(alumnoData?.certificado_bancario);
  const paymentDataStatus =
    hasPaymentData && hasBankCertificate
      ? "Completa"
      : hasPaymentData
        ? "Falta certificado"
        : "Pendiente";
  const tabItems = [
    { id: "datos", label: "Datos personales" },
    { id: "pagos", label: "Historial de pagos" },
    { id: "academica", label: "Informacion academica" },
    { id: "documentacion", label: "Documentacion" },
  ];

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handlePasswordChange = (event) => {
    const { name, value } = event.target;
    setPasswordForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handlePaymentChange = (event) => {
    const { name, value, files } = event.target;
    setPaymentForm((current) => ({
      ...current,
      [name]: files ? files[0] || null : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const payload = {
        nombre: formData.nombre.trim(),
        apellidos: formData.apellidos.trim(),
        telefono: formData.telefono.trim(),
      };

      const response = await api.put("/api/alumno/datos", payload);
      const updatedAlumno = response.data.data;

      setFormData(buildFormData(updatedAlumno));
      setAlumnoData(updatedAlumno);
      localStorage.setItem("user_data", JSON.stringify(updatedAlumno));
      setSuccess("Datos actualizados correctamente.");
    } catch (err) {
      setError(err.response?.data?.message || "No se han podido guardar los cambios.");
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();
    setSavingPassword(true);
    setError("");
    setSuccess("");

    try {
      await api.put("/api/alumno/password", passwordForm);
      setPasswordForm(initialPasswordForm);
      setSuccess("Contraseña actualizada correctamente.");
    } catch (err) {
      setError(err.response?.data?.message || "No se ha podido cambiar la contraseña.");
    } finally {
      setSavingPassword(false);
    }
  };

  const handlePaymentSubmit = async (event) => {
    event.preventDefault();
    setSavingPaymentData(true);
    setError("");
    setSuccess("");

    try {
      const payload = new FormData();
      payload.append("titular_cuenta", paymentForm.titular_cuenta.trim());
      payload.append("iban", paymentForm.iban.trim());
      payload.append("entidad_bancaria", paymentForm.entidad_bancaria.trim());

      if (paymentForm.certificado_bancario) {
        payload.append("certificado_bancario", paymentForm.certificado_bancario);
      }

      const response = await api.post("/api/alumno/datos-pago", payload, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      const updatedAlumno = response.data.data;

      setAlumnoData(updatedAlumno);
      setPaymentForm(buildPaymentData(updatedAlumno));
      localStorage.setItem("user_data", JSON.stringify(updatedAlumno));
      setSuccess("Datos de pago actualizados correctamente.");
      setShowPaymentPanel(false);
    } catch (err) {
      setError(err.response?.data?.message || "No se han podido guardar los datos de pago.");
    } finally {
      setSavingPaymentData(false);
    }
  };

  if (loading) {
    return <div className="heroCard">Cargando perfil...</div>;
  }

  return (
    <div className="perfilPage">
      <section className="heroCard">
        <div className="profileHeader">
          <div className="avatarCircle" aria-hidden="true">
            {initials}
          </div>
          <div className="profileInfo">
            <p className="sectionLabel">Ficha del alumno</p>
            <h2 className="perfilTitle">{fullName}</h2>
            <div className="profileMeta">
              <span className="metaPill">ID #{alumnoData?.id_alumno || "N/A"}</span>
              <span className="metaPill">
                {primaryGroup?.curso || primaryGroup?.nivel || "Sin curso asignado"}
              </span>
              <span
                className="metaPill"
                style={{
                  color: paymentState === "Al dia" ? "#176b36" : paymentState === "Pendiente" ? "#8a5b00" : "#a92323",
                  backgroundColor: paymentState === "Al dia" ? "#e8f6ee" : paymentState === "Pendiente" ? "#fff4d6" : "#fdecea"
                }}
              >
                {paymentState}
              </span>
            </div>
          </div>
          <div className="quickActions">
            <Link to="/alumno/dashboard/nuevo" className="primaryAction">
              Registrar pago
            </Link>
            <Link to="/alumno/dashboard/realizados" className="secondaryAction">
              Ver pagos
            </Link>
          </div>
        </div>

        <div className="summaryGrid">
          <article className="summaryCard">
            <span className="summaryLabel">Total pagado</span>
            <strong className="summaryValue">{formatCurrency(totalPaid)}</strong>
            <small className="summaryHint">{paidPayments.length} pagos validados</small>
          </article>
          <article className="summaryCard">
            <span className="summaryLabel">Pendiente</span>
            <strong className="summaryValue">{formatCurrency(totalPending)}</strong>
            <small className="summaryHint">{pendingPayments.length} pagos por revisar</small>
          </article>
          <article className="summaryCard">
            <span className="summaryLabel">Proximo vencimiento</span>
            <strong className="summaryValue">
              {nextPayment ? formatDate(nextPayment.fecha) : "Sin pendientes"}
            </strong>
            <small className="summaryHint">
              {nextPayment ? nextPayment.tipo_pago || "Pago pendiente" : "Todo revisado"}
            </small>
          </article>
          <article className="summaryCard">
            <span className="summaryLabel">Documentación</span>
            <strong className="summaryValue">{paymentDataStatus}</strong>
            <small className="summaryHint">Datos de pago y certificado</small>
          </article>
        </div>
      </section>

      {error && <p className="msgError">{error}</p>}
      {success && <p className="msgSuccess">{success}</p>}

      <section className="tabsContainer">
        <div className="tabsNav" role="tablist" aria-label="Ficha del alumno">
          {tabItems.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`tabBtn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="tabPanel">
        {activeTab === "datos" && (
        <section>
          <div>
            <h3 style={{ margin: 0, fontSize: "1.2rem" }}>Datos personales</h3>
            <p style={{ color: "#666", fontSize: "0.9rem", margin: "5px 0 20px" }}>Consulta y actualiza tus datos de contacto.</p>
          </div>

          <form onSubmit={handleSubmit} className="perfilForm">
            <div className="formGrid">
              <div>
                <label htmlFor="nombre" className="perfilLabel">Nombre</label>
                <input
                  id="nombre"
                  name="nombre"
                  type="text"
                  className="perfilInput"
                  value={formData.nombre}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label htmlFor="apellidos" className="perfilLabel">Apellidos</label>
                <input
                  id="apellidos"
                  name="apellidos"
                  type="text"
                  className="perfilInput"
                  value={formData.apellidos}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label htmlFor="email" className="perfilLabel">Email</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  className="perfilInput"
                  style={{ backgroundColor: "#f2f2f2", cursor: "not-allowed" }}
                  value={formData.email}
                  readOnly
                />
              </div>

              <div>
                <label htmlFor="telefono" className="perfilLabel">Telefono</label>
                <input
                  id="telefono"
                  name="telefono"
                  type="tel"
                  className="perfilInput"
                  value={formData.telefono}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <button type="submit" className="saveBtn" disabled={saving}>
              {saving ? "Guardando..." : "Guardar cambios"}
            </button>
          </form>

          <div style={{ height: "1px", backgroundColor: "#edf0f5", margin: "30px 0" }} />

          <form onSubmit={handlePasswordSubmit} className="perfilForm">
            <div>
              <h4 style={{ margin: 0, fontSize: "1.1rem" }}>Cambiar contraseña</h4>
              <p style={{ color: "#666", fontSize: "0.9rem", margin: "5px 0 20px" }}>Introduce tu contraseña actual y la nueva para actualizar el acceso.</p>
            </div>

            <div className="formGrid">
              <div>
                <label htmlFor="password_actual" className="perfilLabel">Contraseña actual</label>
                <input
                  id="password_actual"
                  name="password_actual"
                  type="password"
                  className="perfilInput"
                  value={passwordForm.password_actual}
                  onChange={handlePasswordChange}
                  required
                />
              </div>

              <div>
                <label htmlFor="password_nueva" className="perfilLabel">Nueva contraseña</label>
                <input
                  id="password_nueva"
                  name="password_nueva"
                  type="password"
                  className="perfilInput"
                  value={passwordForm.password_nueva}
                  onChange={handlePasswordChange}
                  minLength="6"
                  required
                />
              </div>

              <div>
                <label htmlFor="password_nueva_confirmation" className="perfilLabel">Repetir contraseña</label>
                <input
                  id="password_nueva_confirmation"
                  name="password_nueva_confirmation"
                  type="password"
                  className="perfilInput"
                  value={passwordForm.password_nueva_confirmation}
                  onChange={handlePasswordChange}
                  minLength="6"
                  required
                />
              </div>
            </div>

            <button type="submit" className="saveBtn secondarySaveBtn" disabled={savingPassword}>
              {savingPassword ? "Actualizando..." : "Cambiar contraseña"}
            </button>
          </form>
        </section>
        )}

        {activeTab === "pagos" && (
        <section>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
            <h3 style={{ margin: 0, fontSize: "1.2rem" }}>Historial de pagos</h3>
            <Link to="/alumno/dashboard/realizados" style={{ color: "#aa2c2c", fontWeight: "bold", textDecoration: "none", fontSize: "0.9rem" }}>
              Ver todos
            </Link>
          </div>

          <div className="tableWrapper">
            <table className="perfilTable">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Concepto</th>
                  <th>Importe</th>
                  <th>Metodo</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {sortedPayments.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ textAlign: "center", padding: "20px" }}>Todavia no hay pagos registrados.</td>
                  </tr>
                ) : (
                  sortedPayments.slice(0, 5).map((pago) => (
                    <tr key={pago.id_pago}>
                      <td>{formatDate(pago.fecha)}</td>
                      <td>{pago.tipo_pago || "Pago"}</td>
                      <td>{formatCurrency(pago.importe)}</td>
                      <td>{pago.metodo_pago || "No indicado"}</td>
                      <td>
                        <span style={{
                           padding: "4px 8px",
                           borderRadius: "6px",
                           fontSize: "0.75rem",
                           fontWeight: "bold",
                           color: (pago.estado || "").toUpperCase() === "VALIDADO" ? "#176b36" : "#8a5b00",
                           backgroundColor: (pago.estado || "").toUpperCase() === "VALIDADO" ? "#e8f6ee" : "#fff4d6"
                        }}>
                          {pago.estado || "PENDIENTE"}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
        )}

        {activeTab === "academica" && (
        <section>
          <h3 style={{ margin: 0, fontSize: "1.2rem", marginBottom: "20px" }}>Información académica</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 0", borderBottom: "1px solid #f0f2f5" }}>
              <span style={{ color: "#666" }}>Curso principal</span>
              <strong>{primaryGroup?.curso || primaryGroup?.nivel || "No asignado"}</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 0", borderBottom: "1px solid #f0f2f5" }}>
              <span style={{ color: "#666" }}>Grupo</span>
              <strong>{primaryGroup?.nombre_grupo || "Pendiente"}</strong>
            </div>
          </div>
        </section>
        )}

        {activeTab === "documentacion" && (
        <section>
          <h3 style={{ margin: 0, fontSize: "1.2rem", marginBottom: "20px" }}>Documentación</h3>
          <button
            type="button"
            className="saveBtn"
            onClick={() => setShowPaymentPanel((current) => !current)}
          >
            {showPaymentPanel ? "Cerrar datos de pago" : "Gestionar datos de pago"}
          </button>

          {showPaymentPanel && (
            <form onSubmit={handlePaymentSubmit} className="perfilForm" style={{ marginTop: "20px", padding: "15px", backgroundColor: "#f8f9fc", borderRadius: "10px" }}>
              <div className="formGrid">
                <div>
                  <label htmlFor="titular_cuenta" className="perfilLabel">Titular</label>
                  <input id="titular_cuenta" name="titular_cuenta" type="text" className="perfilInput" value={paymentForm.titular_cuenta} onChange={handlePaymentChange} required />
                </div>
                <div>
                  <label htmlFor="iban" className="perfilLabel">IBAN</label>
                  <input id="iban" name="iban" type="text" className="perfilInput" value={paymentForm.iban} onChange={handlePaymentChange} required />
                </div>
              </div>
              <button type="submit" className="saveBtn" disabled={savingPaymentData}>
                {savingPaymentData ? "Guardando..." : "Guardar datos"}
              </button>
            </form>
          )}
        </section>
        )}
        </div>
      </section>
    </div>
  );
};

export default PerfilSeccion;
