import { useOutletContext } from "react-router-dom";

const InicioSeccion = () => {
  const { alumnoData, grupos, pagos } = useOutletContext();

  const loading = !alumnoData;
  const error = null;
  return (
    <>
      {loading ? (
        <p>Loading...</p>
      ) : error ? (
        <p style={styles.error}>{error}</p>
      ) : (
        <div style={styles.infoWrapper}>
          <div style={styles.infoHeader}>
            <div>
              <p style={styles.sectionLabel}>Resumen del alumno</p>
              <h2 style={styles.infoTitle}>
                {alumnoData?.nombre || "Alumno"} {alumnoData?.apellidos || ""}
              </h2>
              <p style={styles.infoSubtitle}>
                Aquí tienes un resumen de tu información y tu último pago actualizado.
              </p>
            </div>
            <span style={styles.statusBadge}>Activo</span>
          </div>

          <div style={styles.infoGrid}>
            <div style={styles.infoCardItem}>
              <span style={styles.itemLabel}>Nombre</span>
              <span style={styles.itemValue}>
                {alumnoData?.nombre || "N/A"}
              </span>
            </div>

            <div style={styles.infoCardItem}>
              <span style={styles.itemLabel}>Apellidos</span>
              <span style={styles.itemValue}>
                {alumnoData?.apellidos || "N/A"}
              </span>
            </div>

            <div style={styles.infoCardItem}>
              <span style={styles.itemLabel}>Grupos</span>
              <span style={styles.itemValue}>
                {grupos.map((g) => (
                  <p key={g.id_alumno_grupo} style={styles.smallText}>{`Curso ${g.curso}: Grupo G${g.id_grupo}`}</p>)
                )}
              </span>
            </div>

            <div style={styles.infoCardItem}>
              <span style={styles.itemLabel}>Último pago</span>
              <span style={styles.itemValue}>
                {pagos.length > 0
                  ? (() => {
                      const lastPago = [...pagos].sort(
                        (a, b) => new Date(b.fecha) - new Date(a.fecha),
                      )[0];
                      return `${lastPago.fecha} · ${lastPago.importe}€ · ${lastPago.metodo_pago}`;
                    })()
                  : "Ninguno"}
              </span>
            </div>
          </div>

          <div style={styles.lastPaymentCard}>
            <p style={styles.lastPaymentLabel}>Detalle del último pago</p>
            <p style={styles.lastPaymentText}>
              {pagos.length > 0
                ? `Importe ${pagos[0].importe}€ · ${pagos[0].tipo_pago} · ${pagos[0].estado}`
                : "Aún no has registrado ningún pago."}
            </p>
          </div>
        </div>
      )}
    </>
  );
};

const styles = {
  infoWrapper: {
    background: "#ffffff",
    borderRadius: "24px",
    padding: "28px",
    boxShadow: "0 18px 50px rgba(0,0,0,0.08)",
    marginTop: "20px",
    marginBottom: "20px",
    border: "1px solid rgba(170, 44, 44, 0.12)",
  },
  infoHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "20px",
    marginBottom: "24px",
    flexWrap: "wrap",
  },
  sectionLabel: {
    margin: 0,
    color: "#aa2c2c",
    textTransform: "uppercase",
    letterSpacing: "0.14em",
    fontSize: "0.78rem",
    fontWeight: "700",
  },
  infoTitle: {
    margin: "8px 0 8px",
    fontSize: "2rem",
    lineHeight: "1.1",
    color: "#2b2b2b",
  },
  infoSubtitle: {
    margin: 0,
    color: "#6f6f6f",
    fontSize: "0.97rem",
  },
  statusBadge: {
    backgroundColor: "#fdecea",
    color: "#aa2c2c",
    fontWeight: "700",
    borderRadius: "999px",
    padding: "10px 18px",
    fontSize: "0.85rem",
  },
  infoGrid: {
    display: "grid",
    gap: "16px",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
  },
  infoCardItem: {
    background: "#f8f8fb",
    border: "1px solid #eceff4",
    borderRadius: "18px",
    padding: "18px",
    minHeight: "120px",
  },
  itemLabel: {
    display: "block",
    fontSize: "0.85rem",
    color: "#7d7d7d",
    marginBottom: "10px",
    fontWeight: "700",
  },
  itemValue: {
    display: "block",
    fontSize: "1.08rem",
    color: "#242424",
    lineHeight: "1.4",
  },
  lastPaymentCard: {
    marginTop: "22px",
    background: "linear-gradient(135deg, #fff2f0, #fff9f7)",
    border: "1px solid #ffd6cf",
    borderRadius: "18px",
    padding: "20px",
  },
  lastPaymentLabel: {
    margin: 0,
    fontWeight: "700",
    color: "#aa2c2c",
    fontSize: "0.95rem",
  },
  lastPaymentText: {
    margin: "10px 0 0",
    color: "#4f4f4f",
    lineHeight: "1.65",
  },
  error: {
    color: "red",
    fontWeight: "bold",
    marginTop: "20px",
  },
  smallText: {
    fontSize: "0.8rem"
  }
};

export default InicioSeccion;
