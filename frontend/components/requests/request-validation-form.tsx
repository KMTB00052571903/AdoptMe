"use client";

import { FormState } from "@/app/foundation/animals/actions";
import { useActionState } from "react";
import FormErrors from "../form-errors";
import SubmitButton from "../submit-button";
import { nunito } from "../auth/fonts";
import { ApproveRequest, DenyRequest } from "@/app/foundation/requests/[id]/actions";
import { Request } from "@/types/request";


const initialState: FormState = { errors: [] };

interface RequestProps {
    request: Request
}

const INPUT =
  "w-full rounded-lg border-2 border-[#BDBDBD] bg-[#F7F7F7] px-3 py-2 text-sm text-black placeholder:text-[#9E9E9E] focus:border-[#005595] focus:outline-none";

export default function RequestValidation({request}: RequestProps){
    const [denyState,denyAction] = useActionState(DenyRequest.bind(null, request.id), initialState)
    const [approveState, approveAction, isApprovePending] = useActionState(ApproveRequest.bind(null,request.id), initialState)
    
    const allErrors = [...denyState.errors, ...approveState.errors]
    return(
        <>
        <form action={denyAction}>
            <FormErrors errors={allErrors} />

        <label className="flex flex-col gap-1 text-sm">
            <span>
            Motivo de rechazo
            </span>
            <input name="motivoRechazo" required maxLength={120} placeholder={"Este campo solo debe ser llenado al rechazar la solicitud..."} className={INPUT} />
        </label>

        <div>
            
        <SubmitButton
            pendingText="Rechazando..."
            className={`${nunito.className} h-[56px] rounded-xl bg-[#E5484D] text-white`}
        >Rechazar solicitud
        </SubmitButton>

        <button
        type="submit"
        formAction={approveAction}
        formNoValidate
        disabled={isApprovePending}
        aria-disabled={isApprovePending}
        className={`${nunito.className} h-[56px] flex-1 rounded-xl bg-[#43A047] text-white`}
        >
            {isApprovePending ? "Aprobando..." : "Aprobar solicitud"}
        </button>


        </div>
        </form>
        </>
        
    )
}