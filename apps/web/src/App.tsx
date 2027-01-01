import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router';
import { sesion } from './api';
import { InicioDeSesion, RecuperarContrasena, Registro, RestablecerContrasena, VerificarCorreo } from './cuentas/Acceso';
import { CambiarContrasena, Perfil } from './cuentas/Perfil';
import { CrearInstrumento, EditarDatos } from './instrumentos/Datos';
import { Editor } from './instrumentos/Editor';
import { Marco } from './instrumentos/Marco';
import { MisInstrumentos } from './instrumentos/MisInstrumentos';
import { EditarPregunta, NuevaPregunta } from './instrumentos/Pregunta';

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
          <Route element={<Marco />}>
            <Route path="/instrumentos" element={<MisInstrumentos />} />
            <Route path="/instrumentos/nuevo" element={<CrearInstrumento />} />
            <Route path="/instrumentos/:id" element={<Editor />} />
            <Route path="/instrumentos/:id/datos" element={<EditarDatos />} />
            <Route path="/instrumentos/:id/preguntas/nueva/:tipo" element={<NuevaPregunta />} />
            <Route path="/instrumentos/:id/preguntas/:preguntaId" element={<EditarPregunta />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/instrumentos" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
