import { apiFetch } from "@/lib/adoptme-api";
import AnimalInfo from "../../../../components/animals/animal-info";
import AnimalPhoto from "../../../../components/animals/animal-photo";
import { poppins } from "../../../../components/auth/fonts";
import BackLink from "../../../../components/back-link";
import { fetchAnimal } from "@/lib/animal-detail";
import { fetchRequest } from "@/lib/request-detail";
import { requireRole } from "@/lib/session";
import RequestValidation from "@/components/requests/request-validation-form";

type RequestProps = {
      params: Promise<{ id: string }>;
}

const BOX =
  "w-full rounded-lg border-2 border-[#BDBDBD] bg-[#F7F7F7] px-3 py-2 text-sm text-black placeholder:text-[#9E9E9E] focus:border-[#005595] focus:outline-none";


export default async function requestDetail({ params }: RequestProps){
    await requireRole("fundacion");
      const { id } = await params;
      const request = await fetchRequest(id)
      const animal = await fetchAnimal(request.animalId)

      return (
        <div className={`${poppins.className} flex flex-1 flex-col bg-white text-black lg:flex-row`}>
          <section className="flex-1 px-4 py-6 lg:px-10 lg:py-8">
            <BackLink href="/foundation/requests" />
            <div className="mt-6 flex flex-col gap-8 sm:flex-row">
              <AnimalPhoto animal={animal} />
              <AnimalInfo animal={animal} />
            </div>
          </section>

          <section
            id="adoption-request"
            aria-label="Solicitud de adopción"
            className="bg-[#E8EEFC] px-4 py-8 lg:w-[45%] lg:px-12"
          >
            
            <h2>Motivo de adopcion</h2>
            <p className={BOX}>{request.motivacion}</p>

            <h2>Condiciones de hogar</h2>
            <p className={BOX}>{request.condicionesHogar}</p>

            <RequestValidation request={request}/>
          </section>
        </div>
      );  
}