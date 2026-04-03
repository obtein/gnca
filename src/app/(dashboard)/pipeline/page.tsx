import { getPipelineRunsPaginated } from "@/lib/actions/pipeline";
import { PipelineFlow } from "@/components/pipeline-flow";
import { PipelineRunsClient } from "./pipeline-client";

export const dynamic = "force-dynamic";

export default async function PipelinePage() {
  const data = await getPipelineRunsPaginated();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Pipeline Calismalari</h1>
      </div>

      <PipelineFlow />

      <PipelineRunsClient initialData={data} />
    </div>
  );
}
