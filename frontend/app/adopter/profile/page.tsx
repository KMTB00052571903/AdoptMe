import { fredoka, poppins } from "../../../components/auth/fonts";
import FormAlert from "../../../components/form-alert";
import AdopterProfileForm from "../../../components/profile/adopter-profile-form";
import ProfileSidebar from "../../../components/profile/profile-sidebar";
import { fetchProfile } from "../../../lib/profile-api";
import { requireRole } from "../../../lib/session";

type AdopterProfilePageProps = { searchParams: Promise<{ notice?: string }> };

const FORM_ID = "profile-form";

// Perfil del adoptante (Figma: "perfil").
export default async function AdopterProfilePage({ searchParams }: AdopterProfilePageProps) {
  await requireRole("adoptante");
  const [profile, { notice }] = await Promise.all([fetchProfile(), searchParams]);

  return (
    <main className={`${poppins.className} flex-1 bg-white px-4 py-10 text-black lg:px-[118px] lg:py-[90px]`}>
      <h1 className={`${fredoka.className} text-4xl text-[#4D70E6] lg:text-5xl`}>Mi perfil</h1>
      {notice === "updated" && (
        <FormAlert variant="success" className="mt-4 max-w-xl">
          Tus datos se guardaron.
        </FormAlert>
      )}
      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] items-start gap-10 lg:mt-10 lg:grid-cols-[350px_minmax(0,1fr)] lg:gap-[75px]">
        <ProfileSidebar rol="adoptante" name={profile.nombre} photoUrl={profile.fotoUrl} formId={FORM_ID} />
        <AdopterProfileForm profile={profile} formId={FORM_ID} />
      </div>
    </main>
  );
}
