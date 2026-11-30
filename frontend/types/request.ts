export type RequestStatus = "pendiente"|"aprobada"|"rechazada"|"cerrada_por_otra_adopcion";

export type Request = {
    id: string,
    animalId: string,
    adoptanteId: string,
    motivacion: string,
    condicionesHogar: string
    estado: RequestStatus
}