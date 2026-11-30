import type { Rol } from "./auth";

// Response of GET /api/usuarios/perfil: the user of the session with
// the profile of their role (the other one comes as null).
export type Profile = {
  id: string;
  nombre: string;
  email: string;
  rol: Rol;
  fotoUrl: string | null;
  adoptante: {
    id: string;
    telefono: string;
    direccion: string;
    experienciaPrevia: string | null;
  } | null;
  fundacion: {
    id: string;
    nombrePublico: string;
    descripcion: string;
    ciudad: string;
    telefonoContacto: string;
  } | null;
};
