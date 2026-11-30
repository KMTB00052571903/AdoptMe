import { Request } from "@/types/request";
import { poppins } from "../../../components/auth/fonts";
import FormAlert from "../../../components/form-alert";
import { apiFetch } from "../../../lib/adoptme-api";
import { readApiErrors } from "../../../lib/animals-api";
import { requireRole } from "../../../lib/session";
import { Animal } from "@/types/animal";
import RequestCard from "@/components/animals/animal-request-card";

export default async function AdoptionRequests(){
  await requireRole("fundacion");
    
  const response = await apiFetch("/animales/mine")
  const animals: Animal[] = response?.ok ? await response.json() : [];
  const errors = response?.ok ? [] : await readApiErrors(response);

  const requestResponse = await apiFetch("/solicitudes")
  const requests: Request[] = requestResponse?.ok ? await requestResponse.json() : [];

   return (
      <div className={`${poppins.className} flex flex-1 flex-col bg-white text-black lg:flex-row`}>
  
        <main className="flex-1 px-4 py-6 lg:px-6">
          <h1 className="sr-only">Mis animales</h1>
          <h1 className="sr-only">Solicitudes</h1>

          {errors.length > 0 && (
            <FormAlert variant="error" className="mb-4">
              No pudimos cargar solicitudes: {errors.join(" ")}
            </FormAlert>
          )}
  
          {animals.length === 0 && errors.length === 0 ? (
            <p className="mt-16 text-center text-lg">No hay solicitudes.</p>
          ) : (
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {/* {animals.filter((animal) => requests.some((request) => request.animalId === animal.id)
            ).map((info) => (
                <li key={info.id}>
                    <RequestCard animal={info} href={`/foundation/requests/${info.id}`}/>
                </li>
            ))} */}
            {requests
            .map((request) => ({
                request,
                animal: animals.find((a) => a.id === request.animalId),
            }))
            .filter((item): item is { request: typeof item.request; animal: Animal } => Boolean(item.animal))
            .map(({ request, animal }) => (
                <li key={request.id}>
                <RequestCard 
                    animal={animal} 
                    href={`/foundation/requests/${request.id}`} 
                />
                </li>
            ))}


            </ul>
          )}
        </main>
      </div>
    );
}