import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';

// Vistas rápidas de prueba
const AdminDashboard = () => <h1>Panel de Administrador</h1>;
const AlumnoDashboard = () => <h1>Panel de Alumno</h1>;

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/alumno/dashboard" element={<AlumnoDashboard />} />
        
        {/* Redirigir la raíz al login */}
        <Route path="/" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;