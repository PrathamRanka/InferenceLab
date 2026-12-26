import { ModulePage } from "@/components/module-page";
export default function GpuPage() {
  return (
    <ModulePage
      index="01"
      eyebrow="GPU FUNDAMENTALS / EXPLORER"
      title="Understand the hardware."
      description="Start with the resources that constrain inference: model weights, KV cache, memory bandwidth and compute capacity."
      items={[
        {
          title: "Model memory",
          description:
            "Estimate raw weight storage from parameter count and numerical precision.",
          status: "available",
          href: "/gpu/memory",
        },
        {
          title: "KV cache memory",
          description:
            "Explore how layers, active sequences, context length and KV precision affect memory.",
          status: "available",
          href: "/gpu/memory",
        },
        {
          title: "Precision formats",
          description:
            "Compare storage requirements across FP32, FP16, BF16, INT8 and INT4.",
          status: "available",
          href: "/gpu/memory",
        },
        {
          title: "Memory bandwidth",
          description:
            "Explore coalescing and understand how data movement limits decode throughput.",
          status: "available",
          href: "/gpu/architecture",
        },
        {
          title: "Roofline model",
          description:
            "Explore arithmetic intensity and theoretical hardware ceilings in the architecture lab.",
          status: "available",
          href: "/gpu/architecture",
        },
      ]}
    />
  );
}
