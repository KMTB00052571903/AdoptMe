"use client";

import { useActionState } from "react";
import { updateFoundationProfile, type ProfileFormState } from "../../lib/profile-actions";
import type { Profile } from "../../types/profile";
import { nunito } from "../auth/fonts";
import FormErrors from "../form-errors";
import SubmitButton from "../submit-button";
import IconField from "./icon-field";

const INITIAL_STATE: ProfileFormState = { errors: [] };

// "Información pública" card of the foundation (Figma: "perfil - fundacion").
// This is what adopters see in the animal detail. The email is not editable.
export default function FoundationProfileForm({ profile, formId }: { profile: Profile; formId: string }) {
  const [state, formAction] = useActionState(updateFoundationProfile, INITIAL_STATE);
  const foundation = profile.fundacion;

  return (
    <form id={formId} action={formAction} className="rounded-[15px] bg-[#E6EEFF] p-6 lg:p-8">
      <h2 className={`${nunito.className} text-[28px] text-[#828282] lg:text-4xl`}>Información pública</h2>
      <FormErrors errors={state.errors} className="mt-4" />

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-x-11 gap-y-8 md:grid-cols-2">
        <IconField
          rol="fundacion"
          label="Nombre"
          icon="user"
          inputProps={{ name: "name", defaultValue: foundation?.nombrePublico ?? "", required: true, maxLength: 100 }}
        />
        <IconField
          rol="fundacion"
          label="Correo"
          icon="mail"
          inputProps={{ type: "email", defaultValue: profile.email, disabled: true, title: "El correo no se puede cambiar" }}
        />
        <IconField
          rol="fundacion"
          label="Teléfono / Celular"
          icon="phone"
          inputProps={{
            name: "phone",
            type: "tel",
            defaultValue: foundation?.telefonoContacto ?? "",
            required: true,
            maxLength: 30,
          }}
        />
        <IconField
          rol="fundacion"
          label="Ciudad"
          icon="location"
          inputProps={{ name: "city", defaultValue: foundation?.ciudad ?? "", required: true, maxLength: 80 }}
        />
        <label className="flex flex-col gap-2 text-base text-black md:col-span-2">
          Descripción
          <textarea
            name="description"
            defaultValue={foundation?.descripcion ?? ""}
            required
            maxLength={1000}
            rows={5}
            className="resize-y rounded-[10px] border-2 border-[#ACACAC] bg-[#F8F8F8] p-3 text-black focus:outline-none focus-visible:border-[#005595]"
          />
        </label>
      </div>

      <SubmitButton
        pendingText="Guardando..."
        className={`${nunito.className} mt-10 h-[60px] w-[185px] rounded-[15px] bg-[#005595] text-base text-white lg:h-[70px]`}
      >
        Guardar cambios
      </SubmitButton>
    </form>
  );
}
