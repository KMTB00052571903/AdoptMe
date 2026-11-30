import "server-only";
import { notFound } from "next/navigation";
import { apiFetch } from "./adoptme-api";
import type { Request } from "@/types/request";

export async function fetchRequest(id: string): Promise<Request> {
  const response = await apiFetch(`/solicitudes/${id}`);
  if (response?.status === 400 || response?.status === 404) notFound();
  if (!response?.ok) throw new Error(`El detalle respondió ${response?.status ?? "sin conexión"}`);
  return response.json();
}
