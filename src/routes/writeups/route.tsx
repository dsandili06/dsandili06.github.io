import { createFileRoute, Outlet } from "@tanstack/react-router";
import { SiteLayout } from "@/components/layout/SiteLayout";

export const Route = createFileRoute("/writeups")({
  component: WriteupsLayout,
});

function WriteupsLayout() {
  return (
    <SiteLayout currentSection="investigaciones">
      <Outlet />
    </SiteLayout>
  );
}
