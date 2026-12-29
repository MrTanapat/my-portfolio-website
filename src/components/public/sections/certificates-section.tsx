"use client";

import Image from "next/image";
import type { Certificate } from "@prisma/client";
import { Award, ExternalLink } from "lucide-react";
import { getDictionary, localize, type Locale } from "@/lib/i18n";
import { isUnoptimizedImageUrl } from "@/lib/image";
import { formatMonthYear } from "@/lib/utils";
import { useOptionalLocale } from "@/components/providers/locale-provider";
import { Card, SectionHeader } from "@/components/ui/primitives";

export function CertificatesSection({
  certificates,
  locale: initialLocale,
}: {
  certificates: Certificate[];
  locale: Locale;
}) {
  const locale = useOptionalLocale()?.locale ?? initialLocale;
  if (certificates.length === 0) return null;
  const t = getDictionary(locale);

  return (
    <section
      id="certificates"
      className="border-b border-border bg-surface py-(--spacing-section)"
    >
      <div className="mx-auto max-w-6xl space-y-12 px-4 sm:space-y-14 sm:px-6">
        <SectionHeader
          eyebrow={locale === "en" ? "Credentials" : "ใบรับรอง"}
          title={t.sections.certificatesTitle}
          description={t.sections.certificatesSubtitle}
        />

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {certificates.map((cert) => {
            const certRec = cert as unknown as Record<string, unknown>;
            const title = localize(certRec, "title", locale);
            const desc = localize(certRec, "description", locale);

            return (
              <Card
                key={cert.id}
                className="flex min-w-0 flex-col justify-between overflow-hidden bg-canvas"
              >
                <div>
                  {cert.imageUrl && (
                    <div className="relative h-44 w-full overflow-hidden border-b border-border bg-surface-muted">
                      <Image
                        src={cert.imageUrl}
                        alt={title}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        unoptimized={isUnoptimizedImageUrl(cert.imageUrl)}
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="p-6">
                    <div className="flex items-center gap-2 text-caption font-semibold text-primary">
                      <Award className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="min-w-0 truncate">
                        {cert.issuer} · {formatMonthYear(cert.issueDate, locale)}
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-display text-body font-bold text-fg">
                      {title}
                    </h3>
                    {desc && (
                      <p className="mt-2 line-clamp-2 text-caption leading-relaxed text-fg-muted">
                        {desc}
                      </p>
                    )}
                  </div>
                </div>

                {cert.credentialUrl && (
                  <div className="border-t border-border px-6 py-3.5">
                    <a
                      href={cert.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-1.5 text-caption font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus sm:min-h-9"
                    >
                      {t.sections.verifyCredential}
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
