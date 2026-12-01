import { InvestmentMapPanel } from "./InvestmentMapPanel";
import type { createMapFilterHandlers } from "./mapFilterHandlers";
import type { useInvestmentMapDashboard } from "./useInvestmentMapDashboard";

export function MapWorkspaceResults({ map, onKindFilterChange }: {
  map: ReturnType<typeof useInvestmentMapDashboard>;
  onKindFilterChange: ReturnType<typeof createMapFilterHandlers>["handleKindFilter"];
}) {
  const {
    activeCluster,
    copy,
    handleClearCluster,
    handleClearDepartment,
    handleClearMunicipality,
    handleClearProject,
    handleSelectProject,
    handleSelectRegion,
    kindFilter,
    listPlace,
    listedProjects,
    locale,
    municipalitiesEmpty,
    municipalitiesError,
    municipalitiesLoading,
    projects,
    projectsLoading,
    regionMode,
    selectedDepartment,
    selectedInfrastructure,
    selectedMunicipality,
    selectedProject,
    selectedRegion,
    selectedRoad,
    selectedSummary,
    setHoveredProjectId,
    setSelectedInfrastructure,
    setSelectedRoad,
  } = map;
  return (
    <InvestmentMapPanel
      locale={locale}
      copy={copy}
      department={selectedDepartment}
      municipality={selectedMunicipality}
      project={selectedProject}
      infrastructure={selectedInfrastructure}
      summary={selectedSummary}
      projects={listedProjects}
      projectsLoading={projectsLoading}
      projectsError={projects.status === "error"}
      municipalitiesLoading={municipalitiesLoading}
      municipalitiesError={municipalitiesError}
      municipalitiesEmpty={municipalitiesEmpty}
      onClearDepartment={handleClearDepartment}
      onClearMunicipality={handleClearMunicipality}
      onClearProject={handleClearProject}
      onClearInfrastructure={() => setSelectedInfrastructure(null)}
      road={selectedRoad}
      onClearRoad={() => setSelectedRoad(null)}
      onSelectProject={handleSelectProject}
      regionMode={regionMode}
      region={selectedRegion}
      onClearRegion={() => handleSelectRegion(null)}
      kindFilter={kindFilter}
      onKindFilterChange={onKindFilterChange}
      onHoverProject={setHoveredProjectId}
      listPlace={listPlace}
      clusterActive={Boolean(activeCluster)}
      onClearCluster={handleClearCluster}
    />
  );
}
