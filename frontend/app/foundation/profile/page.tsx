import { fredoka, poppins } from "../../../components/auth/fonts";
import FormAlert from "../../../components/form-alert";
import FoundationProfileForm from "../../../components/profile/foundation-profile-form";
import ProfileSidebar from "../../../components/profile/profile-sidebar";
import { fetchProfile } from "../../../lib/profile-api";
import { requireRole } from "../../../lib/session";

type FoundationProfilePageProps = { searchParams: Promise<{ notice?: string }> };

const FORM_ID = "profile-form";

// Perfil público de la fundación (Figma: "perfil - fundacion").
export default async function FoundationProfilePage({ searchParams }: FoundationProfilePageProps) {
  await requireRole("fundacion");
  const [profile, { notice }] = await Promise.all([fetchProfile(), searchParams]);
  const name = profile.fundacion?.nombrePublico ?? profile.nombre;

  return (
    <main className={`${poppins.className} flex flex-1 flex-col bg-white px-4 py-10 text-black lg:h-[calc(100dvh-133px)] lg:flex-none lg:overflow-y-auto lg:px-[118px] lg:py-[3vh]`}>
      <h1 className={`${fredoka.className} text-4xl lg:text-[clamp(2rem,5vh,3rem)] text-[#005595] `}>Perfil público</h1>
      {notice === "updated" && (
        <FormAlert variant="success" className="mt-4 max-w-xl">
          La información se guardó.
        </FormAlert>
      )}
      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] items-start gap-10 lg:mt-[2.5vh] lg:min-h-0 lg:flex-1 lg:grid-cols-[350px_minmax(0,1fr)] lg:gap-[75px]">
        <ProfileSidebar rol="fundacion" name={name} photoUrl={profile.fotoUrl} formId={FORM_ID} />
        <FoundationProfileForm profile={profile} formId={FORM_ID} />
      </div>
    </main>
  );
}
