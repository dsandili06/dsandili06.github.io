import { createFileRoute, Outlet } from "@tanstack/react-router";
import { SiteLayout } from "@/components/layout/SiteLayout";

export const Route = createFileRoute("/certificaciones")({
  component: CertificacionesLayout,
});

function CertificacionesLayout() {
  return (
    <SiteLayout currentSection="formacion">
      <Outlet />
    </SiteLayout>
  );
}
