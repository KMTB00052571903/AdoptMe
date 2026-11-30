import Image from "next/image";
import type { Rol } from "../../types/auth";
import { ESTILOS_ROL } from "../auth/role-styles";

type IconFieldProps = {
  rol: Rol;
  label: string;
  icon: "user" | "mail" | "phone" | "lock" | "location";
  inputProps: React.InputHTMLAttributes<HTMLInputElement>;
};

// Text field with the colored icon box on the left (Figma "input").
// Same look as the login fields.
export default function IconField({ rol, label, icon, inputProps }: IconFieldProps) {
  const style = ESTILOS_ROL[rol];
  return (
    <label className="flex flex-col gap-2 text-base text-black lg:gap-[0.8vh]">
      {label}
      <span className="flex h-[60px] lg:h-[clamp(40px,6.5vh,60px)]">
        <span className={`${style.fondo} flex w-[60px] shrink-0 lg:w-[clamp(40px,6.5vh,60px)] items-center justify-center rounded-l-[10px]`}>
          <Image src={`/icons/${icon}.svg`} alt="" width={32} height={32} className="lg:size-[clamp(22px,3.4vh,32px)]" />
        </span>
        <input
          {...inputProps}
          className={`${style.foco} min-w-0 flex-1 rounded-r-[10px] border-2 border-l-0 border-[#ACACAC] bg-[#F8F8F8] px-3 text-black placeholder:text-[#828282] focus:outline-none disabled:text-[#828282]`}
        />
      </span>
    </label>
  );
}
