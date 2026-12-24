import { createFileRoute, Outlet } from "@tanstack/react-router";
import { SiteLayout } from "@/components/layout/SiteLayout";

export const Route = createFileRoute("/proyectos")({
  component: ProyectosLayout,
});

function ProyectosLayout() {
  return (
    <SiteLayout currentSection="ti-pot">
      <Outlet />
    </SiteLayout>
  );
}
