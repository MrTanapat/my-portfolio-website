import {
  getCachedPublishedProjects,
  getPublicSiteContext,
} from "@/lib/public-data";
import { isHiringRole } from "@/lib/hiring-lens";
import { AnalyticsBeacon } from "@/components/public/analytics-beacon";
import { ProjectsIndexView } from "@/components/public/projects-index-view";

export default async function AllProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const [{ locale }, params, projects] = await Promise.all([
    getPublicSiteContext(),
    searchParams,
    getCachedPublishedProjects(),
  ]);

  const activeRole =
    params.role && isHiringRole(params.role) ? params.role : null;

  return (
    <>
      <AnalyticsBeacon eventType="PAGE_VIEW" path="/projects" />
      <ProjectsIndexView
        projects={projects}
        initialLocale={locale}
        activeRole={activeRole}
      />
    </>
  );
}
