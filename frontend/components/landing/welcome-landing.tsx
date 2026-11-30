import Image from "next/image";
import Link from "next/link";
import type { Rol } from "../../types/auth";
import { ESTILOS_ROL } from "../auth/role-styles";
import { fredoka, nunito } from "../auth/fonts";

type WelcomeLandingProps = {
  rol: Rol;
  ctaHref: string; // where the main button goes
  ctaText: string;
  children?: React.ReactNode; // optional notice above the content
};

// Landing shown right after logging in (Figma: "landing" and "landing - fundacion").
// Same layout for both roles; only the color and the main button change.
export default function WelcomeLanding({ rol, ctaHref, ctaText, children }: WelcomeLandingProps) {
  const style = ESTILOS_ROL[rol];

  return (
    <main className="flex flex-1 flex-col overflow-hidden bg-white text-black lg:h-[calc(100dvh-133px)] lg:flex-none">
      <div className="mx-auto w-full max-w-[1728px] px-4 pt-10 lg:pt-[6vh]">
        {children}
        <h1
          className={`${fredoka.className} ${style.texto} text-center text-4xl leading-tight sm:text-5xl lg:text-[clamp(2.5rem,7vh,4rem)]`}
        >
          ¡Bienvenido a AdoptMe!
        </h1>
      </div>

      <div className="mx-auto grid w-full max-w-[1728px] items-end lg:min-h-0 lg:flex-1 lg:grid-cols-2">
        {/* On desktop the photo sits at the bottom left, as in Figma. */}
        <div className="order-2 flex justify-center lg:order-1 lg:h-full lg:min-h-0 lg:items-end lg:justify-start">
          <Image
            src="/landing-pets.webp"
            alt="Un perro y un gato mirando a la cámara"
            width={1200}
            height={1200}
            preload
            sizes="(min-width: 1024px) 50vw, 90vw"
            className="h-auto w-full max-w-[520px] lg:h-full lg:w-auto lg:max-w-full lg:object-contain lg:object-left-bottom"
          />
        </div>

        <div className="order-1 flex flex-col items-center gap-8 px-4 py-10 lg:order-2 lg:self-center lg:pb-[8vh]">
          <p className={`${nunito.className} max-w-[640px] text-center text-lg leading-normal lg:text-[clamp(1rem,2.6vh,1.5rem)]`}>
            Encuentra a tu próximo mejor amigo entre los perros y gatos que esperan un hogar en
            fundaciones de rescate de Cali. Explora el catálogo, filtra por especie, edad y tamaño,
            y envía tu solicitud de adopción en minutos. Nosotros nos encargamos de conectar tu
            compromiso con quienes más lo necesitan.
          </p>
          <Link
            href={ctaHref}
            className={`${nunito.className} ${style.fondo} flex h-[60px] w-[185px] items-center justify-center rounded-[15px] text-base text-white lg:h-[70px]`}
          >
            {ctaText}
          </Link>
        </div>
      </div>
    </main>
  );
}
