import { logout } from "../../lib/auth-actions";
import type { Rol } from "../../types/auth";
import { ESTILOS_ROL } from "../auth/role-styles";
import { nunito } from "../auth/fonts";
import SubmitButton from "../submit-button";

type ProfileSidebarProps = {
  rol: Rol;
  name: string;
  photoUrl: string | null;
  formId: string; // the photo URL input belongs to the profile form
};

// Left column of the profile (Figma): photo, name, "Cambiar foto" and sign out.
// The photo is a URL, like the animal photos (there are no file uploads).
export default function ProfileSidebar({ rol, name, photoUrl, formId }: ProfileSidebarProps) {
  const style = ESTILOS_ROL[rol];
  return (
    <div className="flex flex-col items-center gap-4 lg:gap-[1.5vh]">
      <div className="flex aspect-[350/378] w-full max-w-[350px] items-center lg:h-[42vh] lg:w-auto justify-center overflow-hidden border-[3px] border-[#828282] bg-white">
        {photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photoUrl} alt={`Foto de ${name}`} className="size-full object-cover" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={style.logo} alt="" className="w-1/2" />
        )}
      </div>
      <p className="text-center text-2xl lg:text-[clamp(1rem,3vh,1.5rem)]">{name}</p>

      {/* <details> opens without JavaScript. The input uses form={formId},
          so it is sent with "Guardar cambios" even though it lives here. */}
      <details className="w-full max-w-[350px] text-center">
        <summary className={`${style.texto} cursor-pointer list-none text-2xl font-semibold underline lg:text-[clamp(1rem,3vh,1.5rem)] [&::-webkit-details-marker]:hidden`}>
          Cambiar foto
        </summary>
        <label className="mt-3 flex flex-col gap-2 text-left text-base">
          URL de la nueva foto
          <input
            form={formId}
            name="photoUrl"
            type="url"
            placeholder="https://..."
            className={`${style.foco} h-[50px] rounded-[10px] border-2 border-[#ACACAC] bg-[#F8F8F8] px-3 focus:outline-none`}
          />
        </label>
        <p className="mt-2 text-left text-sm text-[#757575]">Se guarda con &quot;Guardar cambios&quot;.</p>
      </details>

      <form action={logout} className="mt-6 lg:mt-[2vh]">
        <input type="hidden" name="tipo" value={rol} />
        <SubmitButton
          pendingText="Cerrando..."
          className={`${nunito.className} h-[60px] w-[185px] rounded-[15px] bg-[#E5484D] text-base text-white lg:h-[clamp(44px,6.5vh,70px)]`}
        >
          Cerrar sesión
        </SubmitButton>
      </form>
    </div>
  );
}
