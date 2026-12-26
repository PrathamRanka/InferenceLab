import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  LockKeyhole,
} from "lucide-react";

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
  const available = items.filter(
    (item) => item.status === "available" && item.href,
  ).length;
  return (
    <main className="module-layout module-catalogue-page">
      <section className="module-content">
        <nav className="page-breadcrumbs" aria-label="Breadcrumb">
          <Link href={backHref}>
            <ArrowLeft size={13} /> Overview
          </Link>
          <span aria-hidden="true">/</span>
          <span>{eyebrow.split("/")[0].trim()}</span>
        </nav>
        <div className="module-hero">
          <div className="eyebrow">
            <span className="eyebrow-line" />
            {eyebrow}
          </div>
          <div className="module-title-row">
            <span>{index}</span>
            <h1>{title}</h1>
          </div>
          <p className="module-lead">{description}</p>
          <div className="module-summary-strip">
            <div>
              <strong>{items.length.toString().padStart(2, "0")}</strong>
              <span>TOPICS MAPPED</span>
            </div>
            <div>
              <strong>{available.toString().padStart(2, "0")}</strong>
              <span>INTERACTIVE NOW</span>
            </div>
            <div>
              <strong>{(items.length - available).toString().padStart(2, "0")}</strong>
              <span>IN DEVELOPMENT</span>
            </div>
          </div>
        </div>
        <section
          className="module-curriculum"
          aria-labelledby="module-curriculum-title"
        >
          <div className="module-section-heading">
            <div>
              <span className="section-kicker">EXPLORE THE TOPICS</span>
              <h2 id="module-curriculum-title">Your learning map</h2>
            </div>
            <span>
              {available} OF {items.length} AVAILABLE
            </span>
          </div>
          <div className="module-items">
            {items.map((item, position) => {
              const content = (
                <>
                  <span className="module-item-index">
                    {String(position + 1).padStart(2, "0")}
                  </span>
                  <span className="module-item-copy">
                    <strong>{item.title}</strong>
                    <span>{item.description}</span>
                  </span>
                  <span
                    className={
                      item.status === "available"
                        ? "module-item-status is-available"
                        : "module-item-status"
                    }
                  >
                    {item.status === "available" ? (
                      <>
                        <CheckCircle2 size={14} /> Explore <ArrowRight size={14} />
                      </>
                    ) : (
                      <>
                        <LockKeyhole size={13} /> In development
                      </>
                    )}
                  </span>
                </>
              );
              return item.status === "available" && item.href ? (
                <Link
                  className="module-item module-item-link"
                  href={item.href}
                  key={item.title}
                >
                  {content}
                </Link>
              ) : (
                <article className="module-item module-item-planned" key={item.title}>
                  {content}
                </article>
              );
            })}
          </div>
        </section>
        <aside className="module-note">
          <BookOpen size={16} />
          <span>
            Educational simulations run locally in your browser. Results are estimates,
            not hardware benchmarks.
          </span>
        </aside>
      </section>
    </main>
  );
}
