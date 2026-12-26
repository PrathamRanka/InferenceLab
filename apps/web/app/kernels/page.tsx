import { ModulePage } from "@/components/module-page";
export default function KernelsPage() {
  return (
    <ModulePage
      index="04"
      eyebrow="GPU EXECUTION / KERNEL PLAYGROUND"
      title="Follow the data."
      description="Explore how GPU kernels divide work, move data and reuse memory. These visual labs focus on execution concepts rather than pretending to benchmark CUDA in the browser."
      items={[
        {
          title: "Thread and block explorer",
          description:
            "Map thread indices to blocks and understand the execution hierarchy.",
          status: "planned",
        },
        {
          title: "Memory coalescing",
          description: "Compare contiguous and strided access patterns.",
          status: "planned",
        },
        {
          title: "Tiled matrix multiplication",
          description: "Explore tile size, data reuse and shared-memory footprint.",
          status: "planned",
        },
        {
          title: "Reduction and softmax",
          description: "Understand parallel reductions and numerical stability.",
          status: "planned",
        },
        {
          title: "Attention IO",
          description:
            "Visualize tiled attention and the motivation behind FlashAttention.",
          status: "planned",
        },
      ]}
    />
  );
}
