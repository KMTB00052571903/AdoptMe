"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { apiFetch } from "./adoptme-api";
import { readApiErrors } from "./animals-api";
import { requireRole } from "./session";

// Server Actions of the profile screen. They run on the Next.js server,
// which has the session cookie; the browser never sees the JWT.
export type ProfileFormState = { errors: string[] };

const JSON_HEADERS = { "Content-Type": "application/json" };

function text(formData: FormData, name: string): string {
  return String(formData.get(name) ?? "").trim();
}

// Optional fields are only sent when they have a value, so an empty
// password or photo URL means "do not change it".
function optional(formData: FormData, name: string): string | undefined {
  return text(formData, name) || undefined;
}

// PATCH /api/usuarios/perfil/adoptante
export async function updateAdopterProfile(
  _previous: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  await requireRole("adoptante");

  const response = await apiFetch("/usuarios/perfil/adoptante", {
    method: "PATCH",
    headers: JSON_HEADERS,
    body: JSON.stringify({
      nombre: text(formData, "name"),
      telefono: text(formData, "phone"),
      fotoUrl: optional(formData, "photoUrl"),
      password: optional(formData, "password"),
    }),
  });
  if (!response?.ok) return { errors: await readApiErrors(response) };

  revalidatePath("/adopter/profile");
  redirect("/adopter/profile?notice=updated");
}

// PATCH /api/usuarios/perfil/fundacion
export async function updateFoundationProfile(
  _previous: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  await requireRole("fundacion");

  const response = await apiFetch("/usuarios/perfil/fundacion", {
    method: "PATCH",
    headers: JSON_HEADERS,
    body: JSON.stringify({
      nombrePublico: text(formData, "name"),
      telefonoContacto: text(formData, "phone"),
      ciudad: text(formData, "city"),
      descripcion: text(formData, "description"),
      fotoUrl: optional(formData, "photoUrl"),
    }),
  });
  if (!response?.ok) return { errors: await readApiErrors(response) };

  revalidatePath("/foundation/profile");
  redirect("/foundation/profile?notice=updated");
}
