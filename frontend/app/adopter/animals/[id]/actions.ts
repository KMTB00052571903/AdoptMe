"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { apiFetch } from "../../../../lib/adoptme-api";
import { readApiErrors } from "../../../../lib/animals-api";
import { requireRole } from "../../../../lib/session";

export type FormState = { errors: string[] };

const JSON_HEADERS = { "Content-Type": "application/json" };

function text(formData: FormData, name: string): string {
  return String(formData.get(name) ?? "").trim();
}

export async function createRequest(animalId: string,_previous: FormState, formData: FormData): Promise<FormState> {
  await requireRole("adoptante");

  const body = {
    animalId: text(formData, "animalId"),
    adoptanteId: text(formData,"adoptanteId"),
    motivacion: text(formData, "motivacion"),
    condicionesHogar: text(formData, "condicionesHogar"),
  };

  const response = await apiFetch("/solicitudes", {
    method: "POST",
    headers: JSON_HEADERS,
    body: JSON.stringify(body),
  });
  if (!response?.ok) return { errors: await readApiErrors(response) };

  revalidatePath(`/adopter/animals/${animalId}`);
  redirect(`/adopter/animals/${animalId}?notice=created`);
}