import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { InicioDeSesion, RecuperarContrasena, Registro, RestablecerContrasena, VerificarCorreo } from './cuentas/Acceso';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/registro" element={<Registro />} />
        <Route path="/verificar-correo" element={<VerificarCorreo />} />
        <Route path="/iniciar-sesion" element={<InicioDeSesion />} />
        <Route path="/recuperar-contrasena" element={<RecuperarContrasena />} />
        <Route path="/restablecer-contrasena" element={<RestablecerContrasena />} />
        {/* En E2, la página inicial será «Mis instrumentos» (IU07). */}
        <Route path="*" element={<Navigate to="/iniciar-sesion" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
