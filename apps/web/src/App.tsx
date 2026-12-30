import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router';
import { sesion } from './api';
import { InicioDeSesion, RecuperarContrasena, Registro, RestablecerContrasena, VerificarCorreo } from './cuentas/Acceso';
import { CambiarContrasena, Perfil } from './cuentas/Perfil';

/** Páginas del investigador. Es solo comodidad: quien protege los datos es el servidor. */
function ConSesion() {
  return sesion.token() ? <Outlet /> : <Navigate to="/iniciar-sesion" replace />;
}

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/registro" element={<Registro />} />
        <Route path="/verificar-correo" element={<VerificarCorreo />} />
        <Route path="/iniciar-sesion" element={<InicioDeSesion />} />
        <Route path="/recuperar-contrasena" element={<RecuperarContrasena />} />
        <Route path="/restablecer-contrasena" element={<RestablecerContrasena />} />
        <Route element={<ConSesion />}>
          <Route path="/perfil" element={<Perfil />} />
          <Route path="/perfil/contrasena" element={<CambiarContrasena />} />
        </Route>
        {/* En E2, la página inicial será «Mis instrumentos» (IU07). */}
        <Route path="*" element={<Navigate to="/perfil" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
