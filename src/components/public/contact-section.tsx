"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  Check,
  CheckCircle2,
  Copy,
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
import { useOptionalLocale } from "@/components/providers/locale-provider";
import { getDictionary, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface TopicOption {
  id: string;
  labelTh: string;
  labelEn: string;
  subjectTh: string;
  subjectEn: string;
  placeholderTh: string;
  placeholderEn: string;
}

const TOPIC_OPTIONS: TopicOption[] = [
  {
    id: "job",
    labelTh: "ร่วมงาน / สัมภาษณ์",
    labelEn: "Internship / Job",
    subjectTh: "สนใจร่วมงาน / นัดสัมภาษณ์",
    subjectEn: "Job / Internship Opportunity",
    placeholderTh: "เล่าตำแหน่งที่เปิดรับ ทีม หรือช่วงเวลาที่สะดวกคุยได้เลยครับ...",
    placeholderEn: "Share the role, team, or a good time to chat...",
  },
  {
    id: "project",
    labelTh: "ชวนร่วมโปรเจกต์",
    labelEn: "Project Inquiry",
    subjectTh: "ชวนร่วมพัฒนาโปรเจกต์",
    subjectEn: "Project Collaboration",
    placeholderTh: "เล่าขอบเขตงานคร่าวๆ เทคโนโลยี หรือ timeline ที่วางไว้ได้เลยครับ...",
    placeholderEn: "Briefly describe the scope, stack, or timeline...",
  },
  {
    id: "hello",
    labelTh: "ทักทายทั่วไป",
    labelEn: "Say Hello",
    subjectTh: "ทักทาย / สอบถามทั่วไป",
    subjectEn: "Just saying hello",
    placeholderTh: "มีอะไรอยากคุยหรือแลกเปลี่ยน พิมพ์มาได้เลยครับ...",
    placeholderEn: "Feel free to share what's on your mind...",
  },
];

export function ContactSection({
  locale: initialLocale,
  email,
  phone,
  location: fallbackLocation,
  locationTh,
  locationEn,
  socialLinks,
}: {
  locale: Locale;
  email: string;
  phone?: string | null;
  location?: string | null;
  locationTh?: string | null;
  locationEn?: string | null;
  socialLinks: Record<string, string>;
}) {
  const locale = useOptionalLocale()?.locale ?? initialLocale;
  const location =
    (locale === "en" ? locationEn || locationTh : locationTh || locationEn) ||
    fallbackLocation ||
    null;
  const t = getDictionary(locale);

  const [form, setForm] = React.useState({
    name: "",
    email: "",
    subject: "",
    message: "",
    website_hp: "", // Anti-spam honeypot
  });
  const [selectedTopicId, setSelectedTopicId] = React.useState<string | null>(
    null
  );
  const [sending, setSending] = React.useState(false);
  const [status, setStatus] = React.useState<"idle" | "success" | "error">(
    "idle"
  );
  const [errorText, setErrorText] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);
  const [copyError, setCopyError] = React.useState(false);
  const copyTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const activeTopic = TOPIC_OPTIONS.find((item) => item.id === selectedTopicId);

  React.useEffect(() => {
    if (!activeTopic) return;
    setForm((prev) => {
      const nextSubject =
        locale === "en" ? activeTopic.subjectEn : activeTopic.subjectTh;
      if (prev.subject === nextSubject) return prev;
      return { ...prev, subject: nextSubject };
    });
  }, [locale, activeTopic]);

  const messagePlaceholder = activeTopic
    ? locale === "en"
      ? activeTopic.placeholderEn
      : activeTopic.placeholderTh
    : locale === "en"
      ? "Tell me briefly how I can help..."
      : "พิมพ์รายละเอียดที่ต้องการติดต่อได้เลยครับ...";

  const handleToggleTopic = (topic: TopicOption) => {
    if (selectedTopicId === topic.id) {
      setSelectedTopicId(null);
      setForm((prev) => ({ ...prev, subject: "" }));
      return;
    }
    setSelectedTopicId(topic.id);
    setForm((prev) => ({
      ...prev,
      subject: locale === "en" ? topic.subjectEn : topic.subjectTh,
    }));
  };

  const handleCopyEmail = async () => {
    setCopyError(false);
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      toast.success(
        locale === "en" ? "Email copied to clipboard" : "คัดลอกอีเมลแล้ว"
      );
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopyError(true);
      toast.error(
        locale === "en"
          ? "Could not copy automatically"
          : "คัดลอกอัตโนมัติไม่สำเร็จ"
      );
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopyError(false), 2500);
    }
  };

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
        const msg = json.error || t.sections.sendError;
        setStatus("error");
        setErrorText(msg);
        toast.error(msg);
        return;
      }
      setStatus("success");
      setSelectedTopicId(null);
      toast.success(
        locale === "en" ? "Message sent!" : "ส่งข้อความเรียบร้อยครับ!"
      );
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
      toast.error(t.sections.sendError);
    } finally {
      setSending(false);
    }
  };

  const telHref = phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : null;

  return (
    <section id="contact" className="bg-surface py-(--spacing-section)">
      <div className="mx-auto max-w-5xl space-y-10 px-4 sm:space-y-12 sm:px-6">
        <SectionHeader
          eyebrow={locale === "en" ? "Get in touch" : "ติดต่อ"}
          title={t.sections.contactTitle}
          align="center"
        />

        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-5 lg:gap-12">
          {/* Left Column: Unboxed Direct Contact Info */}
          <div className="space-y-8 lg:col-span-2">
            <div className="space-y-5">
              {/* Email + One-Click Copy */}
              <div className="space-y-2">
                <p className="text-caption font-semibold uppercase tracking-wider text-fg-muted">
                  {locale === "en" ? "Email" : "อีเมล"}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={`mailto:${email}`}
                    className="inline-flex min-w-0 items-center gap-2 font-mono text-small font-medium text-fg transition-colors duration-(--duration-fast) hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                  >
                    <Mail
                      className="h-4 w-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span className="break-all">{email}</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label={
                      locale === "en" ? "Copy email address" : "คัดลอกอีเมล"
                    }
                    className={cn(
                      "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-pill border px-2.5 text-caption font-medium transition-all duration-(--duration-fast) ease-emphasized hover:-translate-y-px active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus",
                      copied
                        ? "border-success/30 bg-success-soft text-success"
                        : "border-border bg-canvas text-fg-muted hover:border-border-strong hover:text-fg"
                    )}
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{locale === "en" ? "Copied" : "คัดลอกแล้ว"}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{locale === "en" ? "Copy" : "คัดลอก"}</span>
                      </>
                    )}
                  </button>
                </div>
                <span aria-live="polite" className="sr-only">
                  {copied
                    ? locale === "en"
                      ? "Email copied to clipboard"
                      : "คัดลอกอีเมลแล้ว"
                    : copyError
                      ? locale === "en"
                        ? "Unable to copy email"
                        : "ไม่สามารถคัดลอกอีเมลได้"
                      : ""}
                </span>
                {copyError && (
                  <p className="text-caption text-danger">
                    {locale === "en"
                      ? "Could not copy automatically — please select the email above."
                      : "คัดลอกอัตโนมัติไม่สำเร็จ กรุณากดคัดลอกจากอีเมลด้านบนครับ"}
                  </p>
                )}
              </div>

              {phone && telHref && (
                <div className="space-y-1">
                  <p className="text-caption font-semibold uppercase tracking-wider text-fg-muted">
                    {locale === "en" ? "Phone" : "โทรศัพท์"}
                  </p>
                  <a
                    href={telHref}
                    className="inline-flex items-center gap-2 text-small font-medium text-fg transition-colors duration-(--duration-fast) hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                  >
                    <Phone
                      className="h-4 w-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span>{phone}</span>
                  </a>
                </div>
              )}

              {location && (
                <div className="space-y-1">
                  <p className="text-caption font-semibold uppercase tracking-wider text-fg-muted">
                    {locale === "en" ? "Location" : "ที่ตั้ง"}
                  </p>
                  <p className="inline-flex items-center gap-2 text-small font-medium text-fg">
                    <MapPin
                      className="h-4 w-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span>{location}</span>
                  </p>
                </div>
              )}
            </div>

            {(socialLinks.github ||
              socialLinks.linkedin ||
              socialLinks.twitter) && (
              <div className="space-y-3 border-t border-border pt-6">
                <p className="text-caption font-semibold uppercase tracking-wider text-fg-muted">
                  {locale === "en" ? "Elsewhere" : "ช่องทางอื่นๆ"}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {socialLinks.github && (
                    <a
                      href={socialLinks.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-10 items-center gap-2 rounded-pill border border-border bg-canvas px-3.5 text-caption font-medium text-fg-muted transition-all duration-(--duration-fast) ease-emphasized hover:-translate-y-px hover:border-border-strong hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                    >
                      <Github className="h-4 w-4" aria-hidden="true" />
                      <span>GitHub</span>
                    </a>
                  )}
                  {socialLinks.linkedin && (
                    <a
                      href={socialLinks.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-10 items-center gap-2 rounded-pill border border-border bg-canvas px-3.5 text-caption font-medium text-fg-muted transition-all duration-(--duration-fast) ease-emphasized hover:-translate-y-px hover:border-border-strong hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                    >
                      <Linkedin className="h-4 w-4" aria-hidden="true" />
                      <span>LinkedIn</span>
                    </a>
                  )}
                  {socialLinks.twitter && (
                    <a
                      href={socialLinks.twitter}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-10 items-center gap-2 rounded-pill border border-border bg-canvas px-3.5 text-caption font-medium text-fg-muted transition-all duration-(--duration-fast) ease-emphasized hover:-translate-y-px hover:border-border-strong hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                    >
                      <Twitter className="h-4 w-4" aria-hidden="true" />
                      <span>X</span>
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Single Clean Form Card */}
          <Card className="bg-canvas p-6 sm:p-8 lg:col-span-3">
            {status === "success" ? (
              <div
                role="status"
                className="flex flex-col items-center space-y-4 py-8 text-center"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-pill bg-success-soft text-success">
                  <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-display text-lead font-bold text-fg">
                    {locale === "en"
                      ? "Message sent!"
                      : "ส่งข้อความเรียบร้อยครับ!"}
                  </h3>
                  <p className="max-w-[40ch] text-small text-fg-muted">
                    {t.sections.sendSuccess}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStatus("idle")}
                >
                  {locale === "en"
                    ? "Send another message"
                    : "ส่งข้อความอีกครั้ง"}
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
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

                {/* Quick Topic Chips (pre-fills subject + message placeholder) */}
                <div className="space-y-2">
                  <p
                    id="contact-topic-label"
                    className="text-caption font-medium text-fg-muted"
                  >
                    {locale === "en"
                      ? "What would you like to talk about?"
                      : "อยากคุยเรื่องอะไรครับ?"}
                  </p>
                  <div
                    role="group"
                    aria-labelledby="contact-topic-label"
                    className="flex flex-wrap gap-2"
                  >
                    {TOPIC_OPTIONS.map((topic) => {
                      const isActive = selectedTopicId === topic.id;
                      return (
                        <button
                          key={topic.id}
                          type="button"
                          aria-pressed={isActive}
                          onClick={() => handleToggleTopic(topic)}
                          className={cn(
                            "inline-flex min-h-9 cursor-pointer items-center rounded-pill border px-3.5 text-caption font-medium transition-all duration-(--duration-fast) ease-emphasized hover:-translate-y-px active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus",
                            isActive
                              ? "border-primary bg-primary-soft font-semibold text-primary-soft-fg"
                              : "border-border bg-surface text-fg-muted hover:border-border-strong hover:text-fg"
                          )}
                        >
                          {locale === "en" ? topic.labelEn : topic.labelTh}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field
                    label={t.sections.nameLabel}
                    htmlFor="contact-name"
                    required
                  >
                    <Input
                      id="contact-name"
                      required
                      minLength={2}
                      value={form.name}
                      onChange={(e) =>
                        setForm({ ...form, name: e.target.value })
                      }
                    />
                  </Field>
                  <Field
                    label={t.sections.emailLabel}
                    htmlFor="contact-email"
                    required
                  >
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

                <Field
                  label={t.sections.messageLabel}
                  htmlFor="contact-message"
                  required
                >
                  <Textarea
                    id="contact-message"
                    rows={4}
                    required
                    minLength={10}
                    placeholder={messagePlaceholder}
                    value={form.message}
                    onChange={(e) =>
                      setForm({ ...form, message: e.target.value })
                    }
                  />
                </Field>

                {status === "error" && (
                  <div
                    role="alert"
                    className="rounded-control border border-danger/25 bg-danger-soft px-4 py-3 text-small text-danger"
                  >
                    {errorText}
                  </div>
                )}

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <Button
                    type="submit"
                    size="lg"
                    disabled={sending}
                    className="w-full sm:w-auto"
                  >
                    {sending ? (
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <Send className="h-4 w-4" aria-hidden="true" />
                    )}
                    {sending ? t.sections.sending : t.sections.sendButton}
                  </Button>

                  <p className="text-center text-caption text-fg-muted sm:text-right">
                    {locale === "en"
                      ? "Typically replies within 24 hours"
                      : "ปกติตอบกลับภายใน 24 ชม."}
                  </p>
                </div>
              </form>
            )}
          </Card>
        </div>
      </div>
    </section>
  );
}
