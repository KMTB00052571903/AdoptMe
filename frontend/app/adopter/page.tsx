import FormAlert from "../../components/form-alert";
import WelcomeLanding from "../../components/landing/welcome-landing";
import { requireRole } from "../../lib/session";

type AdopterPanelProps = {
  searchParams: Promise<{ aviso?: string }>;
};

// Landing del adoptante (Figma: "landing"), la pantalla que se ve después del login.
// Primero se comprueba la sesión y el rol con NestJS:
// - sin sesión o token vencido -> /login
// - una fundación -> vuelve a /foundation con aviso
export default async function AdopterPanelPage({ searchParams }: AdopterPanelProps) {
  await requireRole("adoptante");
  const { aviso } = await searchParams;

  return (
    <WelcomeLanding rol="adoptante" ctaHref="/animals" ctaText="Ver catálogo">
      {aviso === "sin-permiso" && (
        <FormAlert variant="warning" className="mx-auto mb-6 max-w-xl">
          No tienes permiso para ver esa página.
        </FormAlert>
      )}
    </WelcomeLanding>
  );
}
