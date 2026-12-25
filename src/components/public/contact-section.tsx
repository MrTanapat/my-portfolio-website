"use client";

import * as React from "react";
import {
  CheckCircle2,
  Github,
  Linkedin,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
  Twitter,
} from "lucide-react";
import {
  Button,
  Card,
  Field,
  Input,
  SectionHeader,
  Textarea,
} from "@/components/ui/primitives";
import { getDictionary, type Locale } from "@/lib/i18n";

export function ContactSection({
  locale,
  email,
  phone,
  location,
  socialLinks,
}: {
  locale: Locale;
  email: string;
  phone?: string | null;
  location?: string | null;
  socialLinks: Record<string, string>;
}) {
  const t = getDictionary(locale);

  const [form, setForm] = React.useState({
    name: "",
    email: "",
    subject: "",
    message: "",
    website_hp: "", // Anti-spam honeypot
  });
  const [sending, setSending] = React.useState(false);
  const [status, setStatus] = React.useState<"idle" | "success" | "error">(
    "idle"
  );
  const [errorText, setErrorText] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setStatus("idle");
    setErrorText(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!json.ok) {
        setStatus("error");
        setErrorText(json.error || t.sections.sendError);
        return;
      }
      setStatus("success");
      setForm({
        name: "",
        email: "",
        subject: "",
        message: "",
        website_hp: "",
      });
    } catch {
      setStatus("error");
      setErrorText(t.sections.sendError);
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="contact" className="bg-surface py-(--spacing-section)">
      <div className="mx-auto max-w-6xl space-y-12 px-4 sm:space-y-14 sm:px-6">
        <SectionHeader
          eyebrow={locale === "en" ? "Get in touch" : "ติดต่อ"}
          title={t.sections.contactTitle}
          description={t.sections.contactSubtitle}
        />

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-5">
          <Card className="bg-canvas p-(--panel-padding) sm:p-8 lg:col-span-3">
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Hidden Honeypot field for bot filtering */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="website_hp">Website</label>
                <input
                  id="website_hp"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website_hp}
                  onChange={(e) =>
                    setForm({ ...form, website_hp: e.target.value })
                  }
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label={t.sections.nameLabel} htmlFor="contact-name" required>
                  <Input
                    id="contact-name"
                    required
                    minLength={2}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </Field>
                <Field label={t.sections.emailLabel} htmlFor="contact-email" required>
                  <Input
                    id="contact-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                  />
                </Field>
              </div>

              <Field label={t.sections.subjectLabel} htmlFor="contact-subject">
                <Input
                  id="contact-subject"
                  value={form.subject}
                  onChange={(e) =>
                    setForm({ ...form, subject: e.target.value })
                  }
                />
              </Field>

              <Field label={t.sections.messageLabel} htmlFor="contact-message" required>
                <Textarea
                  id="contact-message"
                  rows={5}
                  required
                  minLength={10}
                  value={form.message}
                  onChange={(e) =>
                    setForm({ ...form, message: e.target.value })
                  }
                />
              </Field>

              {status === "success" && (
                <div
                  role="status"
                  className="flex items-center gap-2 rounded-control border border-success/25 bg-success-soft px-4 py-3 text-small text-success"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {t.sections.sendSuccess}
                </div>
              )}

              {status === "error" && (
                <div
                  role="alert"
                  className="rounded-control border border-danger/25 bg-danger-soft px-4 py-3 text-small text-danger"
                >
                  {errorText}
                </div>
              )}

              <Button type="submit" size="lg" disabled={sending}>
                {sending ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Send className="h-4 w-4" aria-hidden="true" />
                )}
                {sending ? t.sections.sending : t.sections.sendButton}
              </Button>
            </form>
          </Card>

          <Card className="flex flex-col justify-between space-y-6 bg-canvas p-(--panel-padding) sm:p-8 lg:col-span-2">
            <div className="space-y-5">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-primary-soft text-primary">
                  <Mail className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-caption font-semibold text-fg-muted">
                    {locale === "en" ? "Email" : "อีเมล"}
                  </p>
                  <a
                    href={`mailto:${email}`}
                    className="break-all text-small font-medium text-fg hover:text-primary"
                  >
                    {email}
                  </a>
                </div>
              </div>

              {phone && (
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-primary-soft text-primary">
                    <Phone className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-caption font-semibold text-fg-muted">
                      {locale === "en" ? "Phone" : "โทรศัพท์"}
                    </p>
                    <p className="text-small font-medium text-fg">{phone}</p>
                  </div>
                </div>
              )}

              {location && (
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-primary-soft text-primary">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-caption font-semibold text-fg-muted">
                      {locale === "en" ? "Location" : "ที่ตั้ง"}
                    </p>
                    <p className="text-small font-medium text-fg">{location}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-3 border-t border-border pt-5">
              <p className="text-caption font-semibold text-fg-muted">
                {locale === "en" ? "Social Profiles" : "ช่องทางโซเชียล"}
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                {socialLinks.github && (
                  <a
                    href={socialLinks.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-control border border-border-strong bg-surface text-fg-muted transition-colors duration-(--duration-fast) hover:bg-surface-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                  >
                    <Github className="h-5 w-5" />
                  </a>
                )}
                {socialLinks.linkedin && (
                  <a
                    href={socialLinks.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-control border border-border-strong bg-surface text-fg-muted transition-colors duration-(--duration-fast) hover:bg-surface-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                  >
                    <Linkedin className="h-5 w-5" />
                  </a>
                )}
                {socialLinks.twitter && (
                  <a
                    href={socialLinks.twitter}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="X / Twitter"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-control border border-border-strong bg-surface text-fg-muted transition-colors duration-(--duration-fast) hover:bg-surface-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                  >
                    <Twitter className="h-5 w-5" />
                  </a>
                )}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}
