import Link from "next/link";
import type { Animal } from "../../types/animal";
import { nunito, poppins } from "../auth/fonts";

type RequestCardProps = {
  animal: Animal;
  href: string; // detalle al que lleva "Ver": cambia según el rol
};

export default function RequestCard({ animal, href }: RequestCardProps) {
  const photo = animal.fotos[0]?.url;

  return(
    <>
    <article className="flex h-full flex-row overflow-hidden rounded-xl border-2 border-[#BDBDBD] bg-white">
        <div className="relative aspect-square overflow-hidden bg-[#F7F7F7]">
        {photo && (
        // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt={`Foto de ${animal.nombre}`} className="absolute inset-0 size-full object-cover" />
        )}
        </div>

              <div className="flex flex-1 items-start justify-between gap-3 px-4 py-4">
        <div className="min-w-0">
          <h3 className={`${nunito.className} truncate text-2xl text-black`}>{animal.nombre}</h3>
        </div>
        <Link
          href={href}
          className={`${poppins.className} shrink-0 text-lg text-[#4D70E6] hover:underline`}
          aria-label={`Ver a ${animal.nombre}`}
        >
          Ver &gt;
        </Link>
      </div>
      </article>
  </>)
}