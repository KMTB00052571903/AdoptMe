"use client";

import { FormState } from "@/app/foundation/animals/actions";
import type { Animal } from "@/types/animal";
import { SessionUser } from "@/types/auth";
import { useActionState } from "react";
import { createRequest } from "@/app/adopter/animals/[id]/actions";
import FormErrors from "../form-errors";
import SubmitButton from "../submit-button";
import { nunito } from "../auth/fonts";


const initialState: FormState = { errors: [] };

interface RequestProps {
    animal: Animal,
    user: SessionUser | null
}

const INPUT =
  "w-full rounded-lg border-2 border-[#BDBDBD] bg-[#F7F7F7] px-3 py-2 text-sm text-black placeholder:text-[#9E9E9E] focus:border-[#005595] focus:outline-none";


export default function CreateRequestForm({ animal,user }: RequestProps){
    const [state, formAction] = useActionState(createRequest.bind(null,animal.id), initialState)

    return(
        <form action={formAction} className="flex flex-col gap-5 text-black">
          <FormErrors errors={state.errors} />
            
        <input type="hidden" name="animalId" value={animal.id}/>
        <input type="hidden" name="adoptanteId" value={user!.adoptanteId} />
        
        <label className="flex flex-col gap-1 text-sm">
            <span>
            Motivo de adopcion<span className="text-[#E5484D]">*</span>
            </span>
            <input name="motivacion" required maxLength={500} placeholder={`Quiero adoptar a ${animal.nombre} porque...`} className={INPUT} />
        </label>

        <label className="flex flex-col gap-1 text-sm">
            <span>
            Condiciones de hogar<span className="text-[#E5484D]">*</span>
            </span>
            <input name="condicionesHogar" required maxLength={500} placeholder={`Mi hogar es perfecto para ${animal.nombre} porque...`} className={INPUT} />
        </label>
        
        <SubmitButton
            pendingText="Subiendo..."
            className={`${nunito.className} h-[56px] rounded-xl bg-[#005595] text-white`}
        >Enviar solicitud</SubmitButton>

        </form>
    )
}