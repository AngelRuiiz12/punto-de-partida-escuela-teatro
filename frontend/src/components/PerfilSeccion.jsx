import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import api from "../api/axios";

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

const getPaymentStatusStyle = (estado) => {
  const normalized = (estado || "").toUpperCase();

  if (normalized === "VALIDADO" || normalized === "PAGADO") {
    return styles.statusSuccess;
  }

  if (normalized === "RECHAZADO" || normalized === "ATRASADO") {
    return styles.statusDanger;
  }

  return styles.statusWarning;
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
      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError("No se han podido guardar los cambios.");
      }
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
    return <div style={styles.card}>Cargando perfil...</div>;
  }

  return (
    <div style={styles.page}>
      <section style={styles.heroCard}>
        <div style={styles.profileHeader}>
          <div style={styles.avatar} aria-hidden="true">
            {initials}
          </div>
          <div style={styles.profileInfo}>
            <p style={styles.sectionLabel}>Ficha del alumno</p>
            <h2 style={styles.title}>{fullName}</h2>
            <div style={styles.profileMeta}>
              <span style={styles.metaPill}>ID #{alumnoData?.id_alumno || "N/A"}</span>
              <span style={styles.metaPill}>
                {primaryGroup?.curso || primaryGroup?.nivel || "Sin curso asignado"}
              </span>
              <span
                style={{
                  ...styles.metaPill,
                  ...(paymentState === "Al dia"
                    ? styles.statusSuccess
                    : paymentState === "Pendiente"
                      ? styles.statusWarning
                      : styles.statusDanger),
                }}
              >
                {paymentState}
              </span>
            </div>
          </div>
          <div style={styles.quickActions}>
            <Link to="/alumno/dashboard/nuevo" style={styles.primaryAction}>
              Registrar pago
            </Link>
            <Link to="/alumno/dashboard/realizados" style={styles.secondaryAction}>
              Ver pagos
            </Link>
          </div>
        </div>

        <div style={styles.summaryGrid}>
          <article style={styles.summaryCard}>
            <span style={styles.summaryLabel}>Total pagado</span>
            <strong style={styles.summaryValue}>{formatCurrency(totalPaid)}</strong>
            <small style={styles.summaryHint}>{paidPayments.length} pagos validados</small>
          </article>
          <article style={styles.summaryCard}>
            <span style={styles.summaryLabel}>Pendiente</span>
            <strong style={styles.summaryValue}>{formatCurrency(totalPending)}</strong>
            <small style={styles.summaryHint}>{pendingPayments.length} pagos por revisar</small>
          </article>
          <article style={styles.summaryCard}>
            <span style={styles.summaryLabel}>Proximo vencimiento</span>
            <strong style={styles.summaryValue}>
              {nextPayment ? formatDate(nextPayment.fecha) : "Sin pendientes"}
            </strong>
            <small style={styles.summaryHint}>
              {nextPayment ? nextPayment.tipo_pago || "Pago pendiente" : "Todo revisado"}
            </small>
          </article>
          <article style={styles.summaryCard}>
            <span style={styles.summaryLabel}>Documentación</span>
            <strong style={styles.summaryValue}>{paymentDataStatus}</strong>
            <small style={styles.summaryHint}>Datos de pago y certificado</small>
          </article>
        </div>
      </section>

      {error && <p style={styles.error}>{error}</p>}
      {success && <p style={styles.success}>{success}</p>}

      {pendingPayments.length > 0 && (
        <section style={styles.alertCard}>
          <strong>Atencion: tienes {pendingPayments.length} pago(s) pendiente(s).</strong>
          <span>
            Revisa el importe pendiente y accede a la seccion de pagos para completar o
            comprobar el estado.
          </span>
        </section>
      )}

      <section style={styles.tabsShell}>
        <div style={styles.tabsNav} role="tablist" aria-label="Ficha del alumno">
          {tabItems.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              style={{
                ...styles.tabButton,
                ...(activeTab === tab.id ? styles.tabButtonActive : {}),
              }}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div style={styles.tabPanel}>
        {activeTab === "datos" && (
        <section style={styles.tabCard}>
          <div style={styles.header}>
            <div>
              <h3 style={styles.cardTitle}>Datos personales</h3>
              <p style={styles.subtitle}>Consulta y actualiza tus datos de contacto.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.formGrid}>
              <div>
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

              <div>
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

              <div>
                <label htmlFor="email" style={styles.label}>
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  style={{ ...styles.input, ...styles.readOnlyInput }}
                  value={formData.email}
                  readOnly
                />
              </div>

              <div>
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

            <button type="submit" style={styles.saveButton} disabled={saving}>
              {saving ? "Guardando..." : "Guardar cambios"}
            </button>
          </form>

          <div style={styles.divider} />

          <form onSubmit={handlePasswordSubmit} style={styles.form}>
            <div>
              <h4 style={styles.subsectionTitle}>Cambiar contraseña</h4>
              <p style={styles.subtitle}>
                Introduce tu contraseña actual y la nueva para actualizar el acceso.
              </p>
            </div>

            <div style={styles.formGrid}>
              <div>
                <label htmlFor="password_actual" style={styles.label}>
                  Contraseña actual
                </label>
                <input
                  id="password_actual"
                  name="password_actual"
                  type="password"
                  style={styles.input}
                  value={passwordForm.password_actual}
                  onChange={handlePasswordChange}
                  required
                />
              </div>

              <div>
                <label htmlFor="password_nueva" style={styles.label}>
                  Nueva contraseña
                </label>
                <input
                  id="password_nueva"
                  name="password_nueva"
                  type="password"
                  style={styles.input}
                  value={passwordForm.password_nueva}
                  onChange={handlePasswordChange}
                  minLength="6"
                  required
                />
              </div>

              <div>
                <label htmlFor="password_nueva_confirmation" style={styles.label}>
                  Repetir contraseña
                </label>
                <input
                  id="password_nueva_confirmation"
                  name="password_nueva_confirmation"
                  type="password"
                  style={styles.input}
                  value={passwordForm.password_nueva_confirmation}
                  onChange={handlePasswordChange}
                  minLength="6"
                  required
                />
              </div>
            </div>

            <button type="submit" style={styles.secondarySaveButton} disabled={savingPassword}>
              {savingPassword ? "Actualizando..." : "Cambiar contraseña"}
            </button>
          </form>
        </section>
        )}

        {activeTab === "pagos" && (
        <section style={styles.tabCard}>
          <div style={styles.header}>
            <div>
              <h3 style={styles.cardTitle}>Historial de pagos</h3>
              <p style={styles.subtitle}>Ultimos movimientos registrados.</p>
            </div>
            <Link to="/alumno/dashboard/realizados" style={styles.textLink}>
              Ver todos
            </Link>
          </div>

          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Fecha</th>
                  <th style={styles.th}>Concepto</th>
                  <th style={styles.th}>Importe</th>
                  <th style={styles.th}>Metodo</th>
                  <th style={styles.th}>Estado</th>
                </tr>
              </thead>
              <tbody>
                {sortedPayments.length === 0 ? (
                  <tr>
                    <td style={styles.emptyCell} colSpan="5">
                      Todavia no hay pagos registrados.
                    </td>
                  </tr>
                ) : (
                  sortedPayments.slice(0, 5).map((pago) => (
                    <tr key={pago.id_pago}>
                      <td style={styles.td}>{formatDate(pago.fecha)}</td>
                      <td style={styles.td}>{pago.tipo_pago || "Pago"}</td>
                      <td style={styles.td}>{formatCurrency(pago.importe)}</td>
                      <td style={styles.td}>{pago.metodo_pago || "No indicado"}</td>
                      <td style={styles.td}>
                        <span
                          style={{
                            ...styles.paymentBadge,
                            ...getPaymentStatusStyle(pago.estado),
                          }}
                        >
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
        <section style={styles.tabCard}>
          <div style={styles.header}>
            <div>
              <h3 style={styles.cardTitle}>Información académica</h3>
              <p style={styles.subtitle}>Grupo, curso y datos de matricula.</p>
            </div>
          </div>

          <div style={styles.infoList}>
            <div style={styles.infoRow}>
              <span>Curso principal</span>
              <strong>{primaryGroup?.curso || primaryGroup?.nivel || "No asignado"}</strong>
            </div>
            <div style={styles.infoRow}>
              <span>Grupo</span>
              <strong>
                {primaryGroup?.nombre_grupo ||
                  primaryGroup?.id_grupo ||
                  "Pendiente de asignacion"}
              </strong>
            </div>
            <div style={styles.infoRow}>
              <span>Matriculaciones</span>
              <strong>{grupos.length}</strong>
            </div>
            <div style={styles.infoRow}>
              <span>Estado de matricula</span>
              <strong>{grupos.length > 0 ? "Activa" : "Sin matricula"}</strong>
            </div>
          </div>

          {grupos.length > 0 && (
            <div style={styles.groupList}>
              {grupos.map((grupo, index) => (
                <div
                  key={grupo.id_alumno_grupo || grupo.id_grupo || index}
                  style={styles.groupItem}
                >
                  <strong>{grupo.nombre_grupo || `Grupo ${grupo.id_grupo || index + 1}`}</strong>
                  <span>{grupo.curso || grupo.nivel || "Curso no indicado"}</span>
                </div>
              ))}
            </div>
          )}
        </section>
        )}

        {activeTab === "documentacion" && (
        <section style={styles.tabCard}>
          <div style={styles.header}>
            <div>
              <h3 style={styles.cardTitle}>Documentación</h3>
              <p style={styles.subtitle}>
                Gestiona tus datos de pago y sube el certificado bancario.
              </p>
            </div>
          </div>

          <div style={styles.paymentDataSummary}>
            <div style={styles.infoRow}>
              <span>Datos de pago</span>
              <strong>{hasPaymentData ? "Guardados" : "Pendientes"}</strong>
            </div>
            <div style={styles.infoRow}>
              <span>Certificado bancario</span>
              <strong>{hasBankCertificate ? "Subido" : "No subido"}</strong>
            </div>
          </div>

          <button
            type="button"
            style={styles.primaryFullButton}
            onClick={() => setShowPaymentPanel((current) => !current)}
          >
            {showPaymentPanel ? "Cerrar datos de pago" : "Entrar a datos de pago"}
          </button>

          {showPaymentPanel && (
            <form onSubmit={handlePaymentSubmit} style={styles.paymentPanel}>
              <div>
                <label htmlFor="titular_cuenta" style={styles.label}>
                  Titular de la cuenta
                </label>
                <input
                  id="titular_cuenta"
                  name="titular_cuenta"
                  type="text"
                  style={styles.input}
                  value={paymentForm.titular_cuenta}
                  onChange={handlePaymentChange}
                  required
                />
              </div>

              <div>
                <label htmlFor="iban" style={styles.label}>
                  IBAN
                </label>
                <input
                  id="iban"
                  name="iban"
                  type="text"
                  style={styles.input}
                  value={paymentForm.iban}
                  onChange={handlePaymentChange}
                  placeholder="ES00 0000 0000 0000 0000 0000"
                  required
                />
              </div>

              <div>
                <label htmlFor="entidad_bancaria" style={styles.label}>
                  Entidad bancaria
                </label>
                <input
                  id="entidad_bancaria"
                  name="entidad_bancaria"
                  type="text"
                  style={styles.input}
                  value={paymentForm.entidad_bancaria}
                  onChange={handlePaymentChange}
                />
              </div>

              <div>
                <label htmlFor="certificado_bancario" style={styles.label}>
                  Certificado bancario
                </label>
                <input
                  id="certificado_bancario"
                  name="certificado_bancario"
                  type="file"
                  style={styles.input}
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handlePaymentChange}
                />
                <small style={styles.fieldHint}>
                  Formatos permitidos: PDF, JPG o PNG. Maximo 4 MB.
                </small>
              </div>

              <button
                type="submit"
                style={styles.saveButton}
                disabled={savingPaymentData}
              >
                {savingPaymentData ? "Guardando..." : "Guardar datos de pago"}
              </button>
            </form>
          )}

          <div style={styles.observationBox}>
            <strong>Observaciones</strong>
            <p>
              {hasPaymentData
                ? `La cuenta registrada termina en ${alumnoData?.iban?.slice(-4) || "----"}.`
                : "Todavia no hay datos de pago guardados para este alumno."}
            </p>
          </div>
        </section>
        )}
        </div>
      </section>
    </div>
  );
};

export default PerfilSeccion;

const styles = {
  page: {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
    marginTop: "20px",
  },
  heroCard: {
    background: "white",
    padding: "24px",
    borderRadius: "12px",
    boxShadow: "0 4px 10px rgba(0,0,0,0.08)",
    border: "1px solid #edf0f5",
  },
  profileHeader: {
    display: "flex",
    alignItems: "center",
    gap: "18px",
    flexWrap: "wrap",
    marginBottom: "22px",
  },
  avatar: {
    width: "76px",
    height: "76px",
    borderRadius: "12px",
    display: "grid",
    placeItems: "center",
    backgroundColor: "#aa2c2c",
    color: "white",
    fontSize: "1.45rem",
    fontWeight: "800",
    flex: "0 0 auto",
  },
  profileInfo: {
    flex: "1 1 280px",
    minWidth: 0,
  },
  sectionLabel: {
    margin: 0,
    color: "#aa2c2c",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    fontSize: "0.78rem",
    fontWeight: "800",
  },
  profileMeta: {
    display: "flex",
    gap: "8px",
    flexWrap: "wrap",
    marginTop: "12px",
  },
  metaPill: {
    display: "inline-flex",
    alignItems: "center",
    minHeight: "30px",
    padding: "6px 10px",
    borderRadius: "8px",
    backgroundColor: "#f5f7fb",
    color: "#373737",
    fontSize: "0.86rem",
    fontWeight: "700",
  },
  quickActions: {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
  },
  primaryAction: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "42px",
    padding: "10px 14px",
    borderRadius: "8px",
    backgroundColor: "#aa2c2c",
    color: "white",
    textDecoration: "none",
    fontWeight: "800",
  },
  secondaryAction: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "42px",
    padding: "10px 14px",
    borderRadius: "8px",
    backgroundColor: "#f5f7fb",
    color: "#333",
    textDecoration: "none",
    fontWeight: "800",
    border: "1px solid #e2e6ee",
  },
  summaryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "14px",
  },
  summaryCard: {
    backgroundColor: "#f8f9fc",
    border: "1px solid #eceff4",
    borderRadius: "10px",
    padding: "16px",
    minHeight: "122px",
  },
  summaryLabel: {
    display: "block",
    color: "#6b7280",
    fontWeight: "700",
    fontSize: "0.86rem",
    marginBottom: "10px",
  },
  summaryValue: {
    display: "block",
    color: "#222",
    fontSize: "1.35rem",
    lineHeight: "1.2",
  },
  summaryHint: {
    display: "block",
    color: "#707783",
    marginTop: "10px",
    lineHeight: "1.35",
  },
  tabsShell: {
    background: "white",
    borderRadius: "12px",
    boxShadow: "0 4px 10px rgba(0,0,0,0.08)",
    border: "1px solid #edf0f5",
    overflow: "hidden",
    marginTop: "-4px",
  },
  tabsNav: {
    display: "flex",
    gap: "6px",
    padding: "12px 12px 0",
    backgroundColor: "#f8f9fc",
    borderBottom: "1px solid #edf0f5",
    overflowX: "auto",
  },
  tabButton: {
    minHeight: "44px",
    padding: "10px 14px",
    border: "1px solid transparent",
    borderBottom: "none",
    borderRadius: "8px 8px 0 0",
    backgroundColor: "transparent",
    color: "#4b5563",
    cursor: "pointer",
    fontWeight: "800",
    whiteSpace: "nowrap",
  },
  tabButtonActive: {
    backgroundColor: "white",
    color: "#aa2c2c",
    borderColor: "#edf0f5",
    boxShadow: "0 -1px 0 white inset",
  },
  tabPanel: {
    padding: "24px",
  },
  tabCard: {
    background: "white",
  },
  card: {
    background: "white",
    padding: "24px",
    borderRadius: "12px",
    boxShadow: "0 4px 10px rgba(0,0,0,0.08)",
    border: "1px solid #edf0f5",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    gap: "16px",
    alignItems: "flex-start",
    marginBottom: "18px",
  },
  title: {
    margin: 0,
    color: "#2b2b2b",
    fontSize: "2rem",
    lineHeight: "1.15",
    wordBreak: "break-word",
  },
  cardTitle: {
    margin: 0,
    color: "#2b2b2b",
    fontSize: "1.28rem",
  },
  subtitle: {
    margin: "8px 0 0",
    color: "#666",
    lineHeight: "1.45",
  },
  subsectionTitle: {
    margin: 0,
    color: "#333",
    fontSize: "1.05rem",
  },
  form: {
    marginTop: "20px",
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "18px",
  },
  label: {
    display: "block",
    marginBottom: "8px",
    fontWeight: "bold",
    color: "#333",
  },
  input: {
    width: "100%",
    padding: "11px",
    borderRadius: "8px",
    border: "1px solid #ccc",
    boxSizing: "border-box",
    fontSize: "1rem",
  },
  readOnlyInput: {
    backgroundColor: "#f2f2f2",
    color: "#666",
    cursor: "not-allowed",
  },
  saveButton: {
    marginTop: "22px",
    padding: "12px 20px",
    backgroundColor: "#aa2c2c",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "bold",
  },
  secondarySaveButton: {
    marginTop: "22px",
    padding: "12px 20px",
    backgroundColor: "#343a46",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "bold",
  },
  divider: {
    height: "1px",
    backgroundColor: "#edf0f5",
    margin: "24px 0",
  },
  alertCard: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    backgroundColor: "#fff7e6",
    color: "#7a4d00",
    padding: "14px 16px",
    borderRadius: "10px",
    border: "1px solid #f3d08a",
    lineHeight: "1.45",
  },
  infoList: {
    display: "grid",
    gap: "12px",
  },
  infoRow: {
    display: "flex",
    justifyContent: "space-between",
    gap: "16px",
    alignItems: "center",
    padding: "12px 0",
    borderBottom: "1px solid #edf0f5",
    color: "#666",
  },
  groupList: {
    display: "grid",
    gap: "10px",
    marginTop: "18px",
  },
  groupItem: {
    display: "flex",
    justifyContent: "space-between",
    gap: "12px",
    padding: "12px",
    borderRadius: "8px",
    backgroundColor: "#f8f9fc",
    border: "1px solid #eceff4",
  },
  textLink: {
    color: "#aa2c2c",
    fontWeight: "800",
    textDecoration: "none",
    whiteSpace: "nowrap",
  },
  tableWrapper: {
    overflowX: "auto",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    minWidth: "620px",
  },
  th: {
    textAlign: "left",
    padding: "12px 10px",
    color: "#6b7280",
    fontSize: "0.84rem",
    borderBottom: "1px solid #e5e7eb",
    whiteSpace: "nowrap",
  },
  td: {
    padding: "13px 10px",
    color: "#333",
    borderBottom: "1px solid #f0f2f5",
    whiteSpace: "nowrap",
  },
  emptyCell: {
    padding: "18px 10px",
    color: "#666",
    textAlign: "center",
  },
  paymentBadge: {
    display: "inline-flex",
    alignItems: "center",
    minHeight: "28px",
    padding: "5px 9px",
    borderRadius: "8px",
    fontSize: "0.78rem",
    fontWeight: "800",
  },
  statusSuccess: {
    backgroundColor: "#e8f6ee",
    color: "#176b36",
  },
  statusWarning: {
    backgroundColor: "#fff4d6",
    color: "#8a5b00",
  },
  statusDanger: {
    backgroundColor: "#fdecea",
    color: "#a92323",
  },
  paymentDataSummary: {
    display: "grid",
    gap: "4px",
    marginBottom: "18px",
  },
  primaryFullButton: {
    width: "100%",
    minHeight: "44px",
    padding: "12px 16px",
    backgroundColor: "#aa2c2c",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "800",
  },
  paymentPanel: {
    display: "grid",
    gap: "16px",
    marginTop: "18px",
    padding: "16px",
    backgroundColor: "#f8f9fc",
    border: "1px solid #eceff4",
    borderRadius: "10px",
  },
  fieldHint: {
    display: "block",
    marginTop: "8px",
    color: "#6b7280",
    lineHeight: "1.35",
  },
  observationBox: {
    marginTop: "18px",
    padding: "14px",
    backgroundColor: "#fffafa",
    border: "1px solid #f0d1d1",
    borderRadius: "8px",
    color: "#4b5563",
    lineHeight: "1.5",
  },
  error: {
    backgroundColor: "#fdecea",
    color: "#a92323",
    padding: "12px",
    borderRadius: "8px",
    margin: 0,
  },
  success: {
    backgroundColor: "#eaf8ef",
    color: "#176b36",
    padding: "12px",
    borderRadius: "8px",
    margin: 0,
  },
};
