import { ModulePage } from "@/components/module-page";
export default function OptimizationPage() {
  return (
    <ModulePage
      index="03"
      eyebrow="PERFORMANCE / OPTIMIZATION LAB"
      title="Find the bottleneck."
      description="Explore the decisions that shape inference performance. Compare configurations against the same workload and inspect the trade-offs."
      items={[
        {
          title: "Static vs continuous batching",
          description:
            "Compare request scheduling and batch formation under variable arrivals.",
          status: "planned",
        },
        {
          title: "Quantization",
          description:
            "Explore memory savings and the performance assumptions behind lower precision.",
          status: "planned",
        },
        {
          title: "Paged KV cache",
          description:
            "Understand fixed-size blocks, allocation and internal fragmentation.",
          status: "planned",
        },
        {
          title: "Prefix caching",
          description: "Explore reuse of shared prompt prefixes across requests.",
          status: "planned",
        },
        {
          title: "Chunked prefill",
          description:
            "Study the trade-off between long prompt processing and decode responsiveness.",
          status: "planned",
        },
      ]}
    />
  );
}
