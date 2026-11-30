import "server-only";
import { apiFetch } from "./adoptme-api";
import type { Profile } from "../types/profile";

// GET /api/usuarios/perfil. NestJS reads the user id from the token,
// so this always returns the profile of whoever is logged in.
// Throws if it fails, so the page shows its error.tsx.
export async function fetchProfile(): Promise<Profile> {
  const response = await apiFetch("/usuarios/perfil");
  if (!response?.ok) throw new Error("No se pudo cargar el perfil");
  return response.json();
}
