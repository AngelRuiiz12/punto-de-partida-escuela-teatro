import { useEffect, useMemo, useState } from "react";
import api from "../api/axios.js";
import { Users, BookOpen, Clock } from "lucide-react";

const AdminInicioSeccion = () => {
  const [alumnosTotal, setAlumnosTotal] = useState(0);
  const [gruposTotal, setGruposTotal] = useState(0);
  const [pagosPendientesTotal, setPagosPendientesTotal] = useState(0);
  const [ultimosPagos, setUltimosPagos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchResumen = async () => {
      setLoading(true);
      setError(null);

      try {
        const [alumnosResponse, cursosResponse, pagosResponse, pendientesResponse] =
          await Promise.all([
            api.get("/api/alumnos?page=1"),
            api.get("/api/grupos?page=1"),
            api.get("/api/pagos?page=1"),
            api.get("/api/pagos?estado=PENDIENTE&page=1"),
          ]);

        setAlumnosTotal(alumnosResponse.data?.meta?.total || alumnosResponse.data?.data?.length || 0);
        setGruposTotal(cursosResponse.data?.meta?.total || cursosResponse.data?.data?.length || 0);
        setPagosPendientesTotal(
          pendientesResponse.data?.meta?.total || pendientesResponse.data?.data?.length || 0,
        );
        setUltimosPagos((pagosResponse.data?.data || []).slice(0, 5));
      } catch (err) {
        console.error("Error cargando el resumen de administrador:", err);
        setError("No se pudo cargar el resumen del panel.");
      } finally {
        setLoading(false);
      }
    };

    fetchResumen();
  }, []);

  const metricas = useMemo(
    () => [
      {
        label: "Alumnos totales",
        value: alumnosTotal,
        detail: "Apuntados en la academia",
        icon: <Users size={28} color="#aa2c2c" />,
      },
      {
        label: "Grupos",
        value: gruposTotal,
        detail: "Grupos activos registrados",
        icon: <BookOpen size={28} color="#aa2c2c" />,
      },
      {
        label: "Pagos pendientes",
        value: pagosPendientesTotal,
        detail: "Pendientes de validación",
        icon: <Clock size={28} color="#aa2c2c" />,
      },
    ],
    [alumnosTotal, gruposTotal, pagosPendientesTotal],
  );

  const formatCurrency = (value) =>
    new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "EUR",
    }).format(Number(value || 0));

  const formatDate = (date) => {
    if (!date) return "Sin fecha";

    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(date));
  };

  if (loading) {
    return (
      <div style={styles.loaderCard}>
        <div className="loading-spinner"></div>
      </div>
    );
  }

  if (error) {
    return <p style={styles.error}>{error}</p>;
  }

  return (
    <div style={styles.wrapper}>
      <div style={styles.header}>
        <div>
          <p style={styles.sectionLabel}>Resumen general</p>
          <h2 style={styles.title}>Inicio del administrador</h2>
          <p style={styles.subtitle}>
            Vista rápida del estado actual de alumnos, cursos y pagos.
          </p>
        </div>
      </div>

      <div style={styles.metricsGrid}>
        {metricas.map((metrica) => (
          <div key={metrica.label} style={styles.metricCard}>
            <span style={styles.metricIcon}>{metrica.icon}</span>
            <span style={styles.metricLabel}>{metrica.label}</span>
            <strong style={styles.metricValue}>{metrica.value}</strong>
            <span style={styles.metricDetail}>{metrica.detail}</span>
          </div>
        ))}
      </div>

      <div style={styles.paymentsCard}>
        <div style={styles.paymentsHeader}>
          <div>
            <p style={styles.sectionLabel}>Actividad reciente</p>
            <h3 style={styles.paymentsTitle}>Últimos 5 pagos recibidos</h3>
          </div>
        </div>

        {ultimosPagos.length > 0 ? (
          <div style={styles.paymentsList}>
            {ultimosPagos.map((pago) => (
              <div key={pago.id_pago} style={styles.paymentRow}>
                <div>
                  <strong style={styles.paymentTitle}>Pago #{pago.id_pago}</strong>
                  <p style={styles.paymentMeta}>
                    Alumno ID {pago.id_alumno} · {pago.metodo_pago || "Método no indicado"}
                  </p>
                </div>
                <div style={styles.paymentRight}>
                  <strong style={styles.paymentAmount}>{formatCurrency(pago.importe)}</strong>
                  <span style={styles.paymentDate}>{formatDate(pago.fecha)}</span>
                </div>
                <span style={getStatusStyle(pago.estado)}>{pago.estado || "SIN ESTADO"}</span>
              </div>
            ))}
          </div>
        ) : (
          <p style={styles.emptyMessage}>Todavía no hay pagos registrados.</p>
        )}
      </div>
    </div>
  );
};

const getStatusStyle = (estado) => {
  const normalizedEstado = (estado || "").toUpperCase();

  const statusColors = {
    VALIDADO: {
      backgroundColor: "#e9f7ef",
      color: "#1f7a45",
      border: "1px solid #b7e1c9",
    },
    PENDIENTE: {
      backgroundColor: "#fff7e6",
      color: "#9a6200",
      border: "1px solid #f6d58f",
    },
    RECHAZADO: {
      backgroundColor: "#fdecea",
      color: "#aa2c2c",
      border: "1px solid #f2b8b2",
    },
  };

  return {
    ...styles.statusBadge,
    ...(statusColors[normalizedEstado] || {
      backgroundColor: "#eef1f5",
      color: "#4d5968",
      border: "1px solid #d8dde6",
    }),
  };
};

const styles = {
  wrapper: {
    background: "#ffffff",
    borderRadius: "24px",
    padding: "28px",
    boxShadow: "0 18px 50px rgba(0,0,0,0.08)",
    marginTop: "20px",
    border: "1px solid rgba(170, 44, 44, 0.12)",
  },
  header: {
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
  title: {
    margin: "8px 0 8px",
    fontSize: "2rem",
    lineHeight: "1.1",
    color: "#2b2b2b",
  },
  subtitle: {
    margin: 0,
    color: "#6f6f6f",
    fontSize: "0.97rem",
  },
  metricsGrid: {
    display: "grid",
    gap: "16px",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    marginBottom: "22px",
  },
  metricCard: {
    background: "#f8f8fb",
    border: "1px solid #eceff4",
    borderRadius: "18px",
    padding: "18px",
    minHeight: "150px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
  },
  metricIcon: {
    display: "flex",
    alignItems: "center",
  },
  metricLabel: {
    color: "#7d7d7d",
    fontSize: "0.88rem",
    fontWeight: "700",
  },
  metricValue: {
    color: "#242424",
    fontSize: "2.2rem",
    lineHeight: "1",
  },
  metricDetail: {
    color: "#6f6f6f",
    fontSize: "0.92rem",
  },
  paymentsCard: {
    background: "linear-gradient(135deg, #fff2f0, #fff9f7)",
    border: "1px solid #ffd6cf",
    borderRadius: "18px",
    padding: "20px",
  },
  paymentsHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "16px",
    marginBottom: "16px",
  },
  paymentsTitle: {
    margin: "8px 0 0",
    color: "#2b2b2b",
    fontSize: "1.35rem",
  },
  paymentsList: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  paymentRow: {
    display: "grid",
    gridTemplateColumns: "minmax(180px, 1fr) auto auto",
    gap: "16px",
    alignItems: "center",
    backgroundColor: "#ffffff",
    border: "1px solid rgba(170, 44, 44, 0.12)",
    borderRadius: "14px",
    padding: "14px 16px",
  },
  paymentTitle: {
    color: "#242424",
    fontSize: "1rem",
  },
  paymentMeta: {
    margin: "6px 0 0",
    color: "#6f6f6f",
    fontSize: "0.92rem",
  },
  paymentRight: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    gap: "4px",
  },
  paymentAmount: {
    color: "#242424",
    fontSize: "1rem",
  },
  paymentDate: {
    color: "#7d7d7d",
    fontSize: "0.86rem",
  },
  statusBadge: {
    justifySelf: "end",
    borderRadius: "999px",
    padding: "8px 12px",
    fontSize: "0.78rem",
    fontWeight: "700",
    whiteSpace: "nowrap",
  },
  emptyMessage: {
    margin: 0,
    color: "#4f4f4f",
    lineHeight: "1.65",
  },
  loaderCard: {
    minHeight: "260px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#ffffff",
    borderRadius: "24px",
    boxShadow: "0 18px 50px rgba(0,0,0,0.08)",
    marginTop: "20px",
  },
  error: {
    color: "red",
    fontWeight: "bold",
    marginTop: "20px",
  },
};

export default AdminInicioSeccion;
