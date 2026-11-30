import FormAlert from "../../components/form-alert";
import WelcomeLanding from "../../components/landing/welcome-landing";
import { requireRole } from "../../lib/session";

type FoundationPanelProps = {
  searchParams: Promise<{ aviso?: string }>;
};

// Landing de la fundación (Figma: "landing - fundacion"), la pantalla después del login.
// Primero se comprueba la sesión y el rol con NestJS:
// - sin sesión o token vencido -> /login
// - un adoptante -> vuelve a /adopter con aviso
export default async function FoundationPanelPage({ searchParams }: FoundationPanelProps) {
  await requireRole("fundacion");
  const { aviso } = await searchParams;

  return (
    <WelcomeLanding rol="fundacion" ctaHref="/foundation/animals" ctaText="Manejar mis animales">
      {aviso === "sin-permiso" && (
        <FormAlert variant="warning" className="mx-auto mb-6 max-w-xl">
          No tienes permiso para ver esa página.
        </FormAlert>
      )}
    </WelcomeLanding>
  );
}
