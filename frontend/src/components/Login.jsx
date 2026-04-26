import { useState } from 'react';
import api from '../api/axios';
import { useNavigate } from 'react-router-dom';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            // 1. Laravel Sanctum requiere pedir el token CSRF primero
            await api.get('/csrf-cookie'); 
            
            // 2. Enviamos las credenciales
            const response = await api.post('/login', { email, password });
            
            const user = response.data.user;

            // 3. Redirección basada en Rol
            if (user.role === 'admin') {
                navigate('/admin/dashboard');
            } else {
                navigate('/student/dashboard');
            }
        } catch (error) {
            console.error("Error en el login", error.response?.data);
            alert("Credenciales incorrectas");
        }
    };

    return (
        <div className="login-container">
            <form onSubmit={handleLogin}>
                <h2>Academia de Teatro - Login</h2>
                <input 
                    type="email" 
                    placeholder="Correo" 
                    onChange={(e) => setEmail(e.target.value)} 
                />
                <input 
                    type="password" 
                    placeholder="Contraseña" 
                    onChange={(e) => setPassword(e.target.value)} 
                />
                <button type="submit">Entrar</button>
            </form>
        </div>
    );
};

export default Login;