import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import AdminDashboard from './pages/admin/AdminDashboard';
import AlumnoDashboard from './pages/alumno/AlumnoDashboard';
import InicioSeccion from "./components/InicioSeccion.jsx";
import AdminInicioSeccion from "./components/AdminInicioSeccion.jsx";
import AlumnosSeccion from "./components/AlumnosSeccion.jsx";
import PagosSeccion from "./components/PagosSeccion.jsx";
import FacturacionSeccion from "./components/FacturacionSeccion.jsx";
import PerfilSeccion from "./components/PerfilSeccion.jsx";
import PagosRealizadosSeccion from "./components/PagosRealizadosSeccion.jsx";
import PagosPendientesSeccion from "./components/PagosPendientesSeccion.jsx";
import NuevoPagoSeccion from "./components/NuevoPagoSeccion.jsx";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} >
            <Route path="" element={<AdminInicioSeccion />} />
            <Route path="alumnos" element={<AlumnosSeccion />}/>
            <Route path="pagos" element={<PagosSeccion />} />
            <Route path="facturacion" element={<FacturacionSeccion />} />
        </Route>
        <Route path="/alumno/dashboard" element={<AlumnoDashboard />}>
            <Route path="" element={<InicioSeccion />} />
            <Route path="perfil" element={<PerfilSeccion />} />
            <Route path="realizados" element={<PagosRealizadosSeccion/>} />
            <Route path="pendientes" element={<PagosPendientesSeccion/>} />
            <Route path="nuevo" element={<NuevoPagoSeccion/>} />
        </Route>
        <Route path="/" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;
