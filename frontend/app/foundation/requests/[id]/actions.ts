"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { apiFetch } from "../../../../lib/adoptme-api";
import { readApiErrors } from "../../../../lib/animals-api";
import { requireRole } from "../../../../lib/session";

// Server Actions de Animales: corren en el servidor de Next.js, que es quien
// tiene la cookie con el token y habla con NestJS. El navegador nunca ve el JWT.
// requireRole es ayuda de interfaz; la protección real son los guards de NestJS.

// Estado que devuelven a los formularios (useActionState): los errores que
// respondió el backend (400 de validación, 403, 409...) para mostrarlos.
export type FormState = { errors: string[] };

const JSON_HEADERS = { "Content-Type": "application/json" };

function text(formData: FormData, name: string): string {
  return String(formData.get(name) ?? "").trim();
}

export async function ApproveRequest(  id: string,): Promise<FormState> {
    await requireRole("fundacion");

    const response = await apiFetch(`/solicitudes/${id}/aprobar`,{
        method: "PATCH"
      });
    if (!response?.ok) return { errors: await readApiErrors(response) };
     
  revalidatePath("/foundation/requests");
  redirect(`/foundation/requests?notice=approved`); 
}

export async function DenyRequest(  id: string,
  _previous: FormState,
  formData: FormData,): Promise<FormState> {
    await requireRole("fundacion");

    const body = {
        motivoRechazo: text(formData, "motivoRechazo")
    }

    const response = await apiFetch(`/solicitudes/${id}/rechazar`,{
        method: "PATCH",
        headers: JSON_HEADERS,
        body: JSON.stringify(body),
      });
    if (!response?.ok) return { errors: await readApiErrors(response) };
     
  revalidatePath("/foundation/requests");
  redirect(`/foundation/requests?notice=denied`); 
  }