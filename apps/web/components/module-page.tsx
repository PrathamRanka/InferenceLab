import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2 } from "lucide-react";

export interface ModuleItem {
  title: string;
  description: string;
  status: "available" | "planned";
  href?: string;
}
export interface ModulePageProps {
  index: string;
  eyebrow: string;
  title: string;
  description: string;
  items: ModuleItem[];
  backHref?: string;
}

export function ModulePage({
  index,
  eyebrow,
  title,
  description,
  items,
  backHref = "/",
}: ModulePageProps) {
  return (
    <main className="module-layout">
      <header className="module-header">
        <Link className="brand" href="/">
          <span className="brand-mark">
            <BookOpen size={16} />
          </span>
          <span>
            inference<span className="brand-light">lab</span>
          </span>
        </Link>
        <Link className="back-link" href={backHref}>
          <ArrowLeft size={14} /> Overview
        </Link>
      </header>
      <div className="module-content">
        <div className="eyebrow">{eyebrow}</div>
        <div className="module-title-row">
          <span>{index}</span>
          <h1>{title}</h1>
        </div>
        <p className="module-lead">{description}</p>
        <div className="module-items">
          {items.map((item, position) => (
            <div className="module-item" key={item.title}>
              <div className="module-item-index">
                {String(position + 1).padStart(2, "0")}
              </div>
              <div className="module-item-copy">
                <h2>{item.title}</h2>
                <p>{item.description}</p>
              </div>
              {item.status === "available" && item.href ? (
                <Link
                  className="module-item-action"
                  href={item.href}
                  aria-label={`Open ${item.title}`}
                >
                  <ArrowRight size={17} />
                </Link>
              ) : (
                <span className="planned-label">IN DEVELOPMENT</span>
              )}
            </div>
          ))}
        </div>
        <div className="module-note">
          <CheckCircle2 size={16} />
          <span>
            Educational simulations run locally in your browser. Results are estimates,
            not hardware benchmarks.
          </span>
        </div>
      </div>
    </main>
  );
}
