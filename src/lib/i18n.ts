export type Locale = "th" | "en";

export const LOCALE_COOKIE_NAME = "PORTFOLIO_LOCALE";

/**
 * Smart Fallback localizer:
 * Returns the requested locale's field (`${baseField}Th` or `${baseField}En`),
 * automatically falling back to the other language if empty/null.
 */
export function localize<T extends Record<string, unknown>>(
  item: T | null | undefined,
  baseField: string,
  locale: Locale
): string {
  if (!item) return "";
  const primaryKey = locale === "en" ? `${baseField}En` : `${baseField}Th`;
  const fallbackKey = locale === "en" ? `${baseField}Th` : `${baseField}En`;

  const primaryVal = item[primaryKey];
  if (typeof primaryVal === "string" && primaryVal.trim().length > 0) {
    return primaryVal;
  }
  const fallbackVal = item[fallbackKey];
  if (typeof fallbackVal === "string" && fallbackVal.trim().length > 0) {
    return fallbackVal;
  }
  return "";
}

export const uiDictionary = {
  th: {
    nav: {
      about: "เกี่ยวกับผม",
      skills: "ทักษะ",
      experience: "ประสบการณ์",
      projects: "ผลงาน",
      certificates: "ใบรับรอง",
      blog: "บทความ",
      contact: "ติดต่อ",
      admin: "หลังบ้าน",
    },
    hero: {
      downloadResume: "ดาวน์โหลด Resume",
      contactMe: "ติดต่อพูดคุย",
      viewProjects: "ดูผลงานทั้งหมด",
      yearsExp: "ปีประสบการณ์พัฒนา",
      projectsBuilt: "โปรเจกต์ที่สร้าง",
      techFocus: "Tech Stack หลัก",
    },
    sections: {
      skillsTitle: "ทักษะและเครื่องมือ (Tech Stack)",
      skillsSubtitle: "เทคโนโลยีและกระบวนการที่ผมใช้พัฒนาซอฟต์แวร์จริงในชีวิตประจำวัน",
      experienceTitle: "ประสบการณ์และการศึกษา",
      experienceSubtitle: "เส้นทางการทำงาน การฝึกงาน และพื้นฐานด้านวิศวกรรมซอฟต์แวร์",
      present: "ปัจจุบัน",
      work: "ทำงาน",
      internship: "ฝึกงาน",
      education: "การศึกษา",
      projectsTitle: "ผลงานเด่น (Featured Projects)",
      projectsSubtitle: "โปรเจกต์ที่ผมออกแบบและพัฒนา พร้อมรายละเอียดเชิงเทคนิค (Case Study)",
      allProjectsTitle: "คลังผลงานทั้งหมด",
      viewAllProjects: "ดูผลงานทั้งหมด",
      readCaseStudy: "อ่านรายละเอียด",
      liveDemo: "ดูเว็บจริง",
      sourceCode: "ซอร์สโค้ด",
      filterAll: "ทั้งหมด",
      certificatesTitle: "ใบรับรองและรางวัล",
      certificatesSubtitle: "การเรียนรู้เพิ่มเติม กิจกรรม และใบประกาศนียบัตร",
      verifyCredential: "ตรวจสอบใบรับรอง",
      blogTitle: "บทความและบันทึกนักพัฒนา (Dev Notes)",
      blogSubtitle: "สรุปความรู้ สถาปัตยกรรม และประสบการณ์จากการแก้ปัญหาจริง",
      viewAllPosts: "อ่านบทความทั้งหมด",
      minRead: "นาทีในการอ่าน",
      contactTitle: "ติดต่อผม (Get In Touch)",
      contactSubtitle: "สนใจร่วมงาน พูดคุยเรื่องโปรเจกต์ หรือแลกเปลี่ยนความรู้ ส่งข้อความหาผมได้เลยครับ",
      nameLabel: "ชื่อของคุณ",
      emailLabel: "อีเมลติดต่อกลับ",
      subjectLabel: "หัวข้อเรื่อง",
      messageLabel: "รายละเอียดข้อความ",
      sendButton: "ส่งข้อความ",
      sending: "กำลังส่ง...",
      sendSuccess: "ส่งข้อความเรียบร้อยแล้ว! ขอบคุณที่ติดต่อเข้ามาครับ",
      sendError: "ไม่สามารถส่งข้อความได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง",
      backToHome: "กลับหน้าหลัก",
      backToProjects: "กลับไปหน้าผลงานทั้งหมด",
      backToBlog: "กลับไปหน้าบทความทั้งหมด",
    },
    footer: {
      rights: "สงวนลิขสิทธิ์ พัฒนาด้วย Next.js, TypeScript, TailwindCSS, Prisma & PostgreSQL",
    },
  },
  en: {
    nav: {
      about: "About",
      skills: "Skills",
      experience: "Experience",
      projects: "Projects",
      certificates: "Certificates",
      blog: "Dev Notes",
      contact: "Contact",
      admin: "Admin",
    },
    hero: {
      downloadResume: "Download Resume",
      contactMe: "Get In Touch",
      viewProjects: "Explore Projects",
      yearsExp: "Years Coding",
      projectsBuilt: "Projects Shipped",
      techFocus: "Core Stack",
    },
    sections: {
      skillsTitle: "Skills & Tech Stack",
      skillsSubtitle: "Languages, frameworks, and engineering workflows I use to build software.",
      experienceTitle: "Experience & Education",
      experienceSubtitle: "My software engineering journey, internships, and academic foundation.",
      present: "Present",
      work: "Work",
      internship: "Internship",
      education: "Education",
      projectsTitle: "Featured Projects",
      projectsSubtitle: "Selected software projects with architectural breakdowns and case studies.",
      allProjectsTitle: "All Projects Archive",
      viewAllProjects: "View All Projects",
      readCaseStudy: "Case Study",
      liveDemo: "Live Demo",
      sourceCode: "Code",
      filterAll: "All",
      certificatesTitle: "Certificates & Achievements",
      certificatesSubtitle: "Continuous learning, certifications, and notable milestones.",
      verifyCredential: "Verify Credential",
      blogTitle: "Engineering Blog & Dev Notes",
      blogSubtitle: "Notes on full-stack architecture, TypeScript, databases, and AI workflows.",
      viewAllPosts: "View All Posts",
      minRead: "min read",
      contactTitle: "Get In Touch",
      contactSubtitle: "Have an opportunity or a project in mind? Drop me a message below.",
      nameLabel: "Your Name",
      emailLabel: "Email Address",
      subjectLabel: "Subject",
      messageLabel: "Message",
      sendButton: "Send Message",
      sending: "Sending...",
      sendSuccess: "Message received! Thank you for reaching out.",
      sendError: "Something went wrong. Please try again shortly.",
      backToHome: "Back to Home",
      backToProjects: "Back to All Projects",
      backToBlog: "Back to All Articles",
    },
    footer: {
      rights: "All rights reserved. Built with Next.js, TypeScript, TailwindCSS, Prisma & PostgreSQL.",
    },
  },
} as const;

export function getDictionary(locale: Locale) {
  return uiDictionary[locale] ?? uiDictionary.th;
}
