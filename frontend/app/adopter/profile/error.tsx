"use client";

import ErrorPanel from "../../../components/animals/error-panel";

export default function ProfileError(props: { error: Error & { digest?: string }; retry: () => void }) {
  return <ErrorPanel {...props} title="No pudimos cargar tu perfil" />;
}
