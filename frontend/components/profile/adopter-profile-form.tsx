"use client";

import { useActionState } from "react";
import { updateAdopterProfile, type ProfileFormState } from "../../lib/profile-actions";
import type { Profile } from "../../types/profile";
import { nunito } from "../auth/fonts";
import FormErrors from "../form-errors";
import SubmitButton from "../submit-button";
import IconField from "./icon-field";

const INITIAL_STATE: ProfileFormState = { errors: [] };

// "Mis datos" card of the adopter profile (Figma: "perfil").
// The email is shown but not editable; an empty password keeps the current one.
export default function AdopterProfileForm({ profile, formId }: { profile: Profile; formId: string }) {
  const [state, formAction] = useActionState(updateAdopterProfile, INITIAL_STATE);

  return (
    <form id={formId} action={formAction} className="rounded-[15px] bg-[#E6EEFF] p-6 lg:px-8 lg:py-[3vh]">
      <h2 className={`${nunito.className} text-[28px] text-[#828282] lg:text-[clamp(1.5rem,4vh,2.25rem)]`}>Mis datos</h2>
      <FormErrors errors={state.errors} className="mt-4" />

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-x-11 gap-y-8 md:grid-cols-2 lg:mt-[2vh] lg:gap-y-[2.5vh]">
        <IconField
          rol="adoptante"
          label="Nombre"
          icon="user"
          inputProps={{ name: "name", defaultValue: profile.nombre, required: true, maxLength: 100, autoComplete: "name" }}
        />
        <IconField
          rol="adoptante"
          label="Correo"
          icon="mail"
          inputProps={{ type: "email", defaultValue: profile.email, disabled: true, title: "El correo no se puede cambiar" }}
        />
        <IconField
          rol="adoptante"
          label="Teléfono / Celular"
          icon="phone"
          inputProps={{
            name: "phone",
            type: "tel",
            defaultValue: profile.adoptante?.telefono ?? "",
            required: true,
            maxLength: 30,
            autoComplete: "tel",
          }}
        />
        <IconField
          rol="adoptante"
          label="Contraseña"
          icon="lock"
          inputProps={{
            name: "password",
            type: "password",
            placeholder: "Nueva contraseña (opcional)",
            minLength: 8,
            maxLength: 14,
            autoComplete: "new-password",
          }}
        />
      </div>

      <SubmitButton
        pendingText="Guardando..."
        className={`${nunito.className} mt-10 h-[60px] w-[185px] rounded-[15px] lg:mt-[3vh] lg:h-[clamp(44px,6.5vh,70px)] bg-[#4D70E6] text-base text-white`}
      >
        Guardar cambios
      </SubmitButton>
    </form>
  );
}
