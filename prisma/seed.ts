import { PrismaClient, ContentStatus, ExperienceType } from "@prisma/client";
import { hash } from "@node-rs/argon2";
import { DEFAULT_ROLE_LENSES } from "../src/lib/hiring-lens";

const prisma = new PrismaClient();

const ARGON2_OPTIONS = {
  memoryCost: 19456,
  timeCost: 2,
  outputLen: 32,
  parallelism: 1,
};

async function main() {
  console.log("🌱 Seeding Full-stack Portfolio & Personal CMS database...");

  // 1. Single Admin User
  const adminEmail = (process.env.ADMIN_EMAIL || "tan.tanapat2002@gmail.com")
    .toLowerCase()
    .trim();
  const existingAdmin = await prisma.adminUser.findUnique({
    where: { email: adminEmail },
    select: { id: true },
  });

  if (!existingAdmin) {
    const initialPassword = process.env.ADMIN_INITIAL_PASSWORD;
    if (!initialPassword || initialPassword.length < 12) {
      throw new Error(
        "ADMIN_INITIAL_PASSWORD must be set (min 12 chars) when seeding a new admin user."
      );
    }
    const passwordHash = await hash(initialPassword, ARGON2_OPTIONS);
    await prisma.adminUser.create({
      data: {
        email: adminEmail,
        name: "Tanapat Nukool",
        passwordHash,
        githubUsername: process.env.ADMIN_GITHUB_USERNAME || "MrTanapat",
      },
    });
  }
  console.log(`✅ Admin user ensured: ${adminEmail}`);

  // 2. Site Config
  await prisma.siteConfig.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      maintenanceMode: false,
      maintenanceMessageTh: "กำลังปรับปรุงระบบชั่วคราว กรุณากลับมาใหม่อีกครั้งครับ",
      maintenanceMessageEn: "Scheduled maintenance in progress. Please check back soon.",
      allowPasswordLogin: true,
      defaultLocale: "th",
      defaultTheme: "light",
      sectionVisibility: {
        skills: true,
        experience: true,
        projects: true,
        certificates: true,
        blog: true,
        contact: true,
      },
      seoDefaults: {
        siteTitleTh: "ธนภัทร นุกูล (แทน) — Software Engineer Portfolio",
        siteTitleEn: "Tanapat Nukool — Software Engineer Portfolio",
        descriptionTh:
          "Portfolio ส่วนตัวของ ธนภัทร นุกูล (แทน) Software Engineer ผู้เชี่ยวชาญ TypeScript, React, Next.js, React Native, Node.js, Prisma และ PostgreSQL",
        descriptionEn:
          "Personal portfolio of Tanapat Nukool — Software Engineer specializing in TypeScript, React, Next.js, React Native, Node.js, Prisma, and PostgreSQL.",
        keywords: "Tanapat Nukool, Software Engineer, TypeScript, React, Next.js, Node.js, Prisma, PostgreSQL, Chiang Mai",
        ogImageUrl: "/images/legacy/Profile.jpg",
      },
      discordWebhookUrl: process.env.DISCORD_WEBHOOK_URL || null,
      notifyEmail: process.env.NOTIFY_EMAIL || adminEmail,
      resendFromEmail: process.env.RESEND_FROM_EMAIL || "Portfolio <onboarding@resend.dev>",
      enableVisitorTracking: true,
      logRetentionDays: 90,
    },
  });
  console.log("✅ SiteConfig initialized");

  // 3. Profile
  await prisma.profile.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      fullNameTh: "ธนภัทร นุกูล",
      fullNameEn: "Tanapat Nukool",
      headlineTh: "Software Engineer — Full-Stack TypeScript & AI-Driven Development",
      headlineEn: "Software Engineer — Full-Stack TypeScript & AI-Driven Development",
      subheadlineTh:
        "ชอบเปลี่ยนปัญหาซับซ้อนให้กลายเป็นระบบที่คลีน ดูแลง่าย และใช้งานได้จริง ตั้งแต่ React / React Native จนถึง Node.js, Prisma และ PostgreSQL",
      subheadlineEn:
        "Turning complex problems into clean, scalable software across React, Next.js, React Native, Node.js, Prisma, and PostgreSQL.",
      bioTh:
        "สวัสดีครับ! ผมแทน (ธนภัทร นุกูล) นักพัฒนาซอฟต์แวร์ที่หลงใหลในการสร้างเว็บและแอปพลิเคชันที่ทั้งสวยงามและมีสถาปัตยกรรมหลังบ้านที่แข็งแรง ผมทำงานด้วยกระบวนการ SDLC / AIDLC เพื่อส่งมอบโค้ดคุณภาพสูงที่มี Type Safety ครบตั้งแต่ Database จนถึง UI\n\nนอกเวลาเขียนโค้ด ผมชอบศึกษาเทคโนโลยีใหม่ๆ ออกแบบ AI Pipeline ช่วยเพิ่มประสิทธิภาพการทำงาน และทดลองสร้างโปรเจกต์ส่วนตัวที่ท้าทายทักษะทางวิศวกรรมครับ",
      bioEn:
        "Hello! I'm Tan (Tanapat Nukool), a passionate software engineer focused on crafting fast, accessible user experiences backed by solid full-stack architecture. I work with disciplined SDLC & AI-assisted workflows (AIDLC) to ship type-safe systems from PostgreSQL & Prisma all the way to modern React UIs.\n\nWhen I'm not coding, you can find me exploring emerging developer tools, refining AI productivity pipelines, and building side projects that sharpen my engineering craft.",
      locationTh: "เชียงใหม่, ประเทศไทย",
      locationEn: "Chiang Mai, Thailand",
      email: "tan.tanapat2002@gmail.com",
      phone: "+66 XX XXX XXXX",
      avatarUrl: "/images/legacy/Profile.jpg",
      resumeUrl: "",
      openToWork: true,
      openToWorkTextTh: "พร้อมรับโอกาส Software Engineer / Full-Stack Developer",
      openToWorkTextEn: "Open to Software Engineer / Full-Stack Opportunities",
      yearsExperience: "2+",
      focusStack: [
        "TypeScript",
        "React & Next.js",
        "React Native",
        "Node.js",
        "Prisma ORM",
        "PostgreSQL",
        "TailwindCSS",
      ],
      socialLinks: {
        github: "https://github.com/MrTanapat",
        linkedin: "https://www.linkedin.com/in/tan-tanapat-311942301/",
        twitter: "https://x.com/home",
        website: "",
      },
    },
  });
  console.log("✅ Profile seeded");

  // 4. Skill Categories & Skills (only seed if empty)
  const existingCatCount = await prisma.skillCategory.count();
  if (existingCatCount === 0) {
    await prisma.skillCategory.create({
      data: {
        nameTh: "Frontend & Mobile",
        nameEn: "Frontend & Mobile",
        icon: "Code",
        color: "sky",
        sortOrder: 1,
        skills: {
          create: [
            { name: "TypeScript / JavaScript", level: 90, badge: "Core", roles: ["frontend", "backend", "mobile", "fullstack"], sortOrder: 1 },
            { name: "React.js & Next.js", level: 88, badge: "Core", roles: ["frontend", "fullstack"], sortOrder: 2 },
            { name: "React Native", level: 82, badge: "Core", roles: ["mobile", "fullstack"], sortOrder: 3 },
            { name: "TailwindCSS & UI Systems", level: 90, badge: "Core", roles: ["frontend", "fullstack"], sortOrder: 4 },
          ],
        },
      },
    });

    await prisma.skillCategory.create({
      data: {
        nameTh: "Backend & Database",
        nameEn: "Backend & Database",
        icon: "Database",
        color: "green",
        sortOrder: 2,
        skills: {
          create: [
            { name: "Node.js & REST APIs", level: 85, badge: "Core", roles: ["backend", "fullstack"], sortOrder: 1 },
            { name: "Prisma ORM", level: 88, badge: "Core", roles: ["backend", "fullstack"], sortOrder: 2 },
            { name: "PostgreSQL", level: 84, badge: "Core", roles: ["backend", "fullstack"], sortOrder: 3 },
            { name: "Zod & Auth Security", level: 85, badge: "Advanced", roles: ["backend", "fullstack"], sortOrder: 4 },
          ],
        },
      },
    });

    await prisma.skillCategory.create({
      data: {
        nameTh: "Tools, DevOps & AI Workflow",
        nameEn: "Tools, DevOps & AI Workflow",
        icon: "Zap",
        color: "amber",
        sortOrder: 3,
        skills: {
          create: [
            { name: "Git, GitHub & SourceTree", level: 88, badge: "Core", roles: ["frontend", "backend", "mobile", "fullstack"], sortOrder: 1 },
            { name: "Azure DevOps & SDLC", level: 82, badge: "Core", roles: ["frontend", "backend", "mobile", "fullstack"], sortOrder: 2 },
            { name: "Docker & Vercel CI/CD", level: 80, badge: "Familiar", roles: ["backend", "fullstack"], sortOrder: 3 },
            { name: "AIDLC & Notion Knowledge Ops", level: 92, badge: "Specialty", roles: ["frontend", "backend", "mobile", "fullstack"], sortOrder: 4 },
          ],
        },
      },
    });
    console.log("✅ Skill categories & skills seeded");
  }

  // 4.5 Hiring Lens Roles (4 starter roles, idempotent upsert)
  for (const lens of DEFAULT_ROLE_LENSES) {
    await prisma.roleLens.upsert({
      where: { role: lens.role },
      update: {},
      create: lens,
    });
  }
  console.log("✅ RoleLens seeded (4 roles)");

  // 5. Experience & Education (only seed if empty)
  const existingExpCount = await prisma.experience.count();
  if (existingExpCount === 0) {
    await prisma.experience.createMany({
      data: [
        {
          type: ExperienceType.INTERNSHIP,
          orgNameTh: "Software Engineering Internship",
          orgNameEn: "Software Engineering Internship",
          roleTh: "Software Engineering Intern",
          roleEn: "Software Engineering Intern",
          locationTh: "ประเทศไทย",
          locationEn: "Thailand",
          descriptionMdTh:
            "- พัฒนาและดูแลฟีเจอร์แอปพลิเคชันด้วย **TypeScript, React Native และ Node.js**\n- ออกแบบ Data Schema และจัดการฐานข้อมูล **PostgreSQL** ผ่าน **Prisma ORM**\n- ทำงานร่วมกับทีมตามกระบวนการ **SDLC / Agile** ผ่าน Azure DevOps, SourceTree และ Code Review",
          descriptionMdEn:
            "- Developed and maintained production features using **TypeScript, React Native, and Node.js**\n- Designed relational schemas and data access layers with **Prisma ORM** and **PostgreSQL**\n- Collaborated in an **SDLC / Agile** workflow using Azure DevOps, SourceTree, and structured PR reviews",
          startDate: new Date("2025-01-01"),
          isCurrent: true,
          technologies: ["TypeScript", "React Native", "Node.js", "Prisma", "PostgreSQL", "Azure DevOps"],
          roles: ["mobile", "backend", "fullstack"],
          sortOrder: 1,
          visible: true,
        },
        {
          type: ExperienceType.EDUCATION,
          orgNameTh: "วิศวกรรมซอฟต์แวร์ (Software Engineering)",
          orgNameEn: "B.Sc. / B.Eng. in Software Engineering",
          roleTh: "นักศึกษาวิศวกรรมซอฟต์แวร์",
          roleEn: "Software Engineering Student",
          locationTh: "เชียงใหม่, ประเทศไทย",
          locationEn: "Chiang Mai, Thailand",
          descriptionMdTh:
            "- ศึกษาการออกแบบสถาปัตยกรรมซอฟต์แวร์ กระบวนการ SDLC การพัฒนาเว็บแบบ Full-stack และการทำงานร่วมกันบน GitHub Workflow",
          descriptionMdEn:
            "- Focused on software architecture, SDLC methodologies, full-stack web engineering, and collaborative Git workflows.",
          startDate: new Date("2021-06-01"),
          isCurrent: false,
          endDate: new Date("2025-05-01"),
          technologies: ["Software Architecture", "SDLC", "Web Development", "Database Systems"],
          roles: ["frontend", "backend", "fullstack"],
          sortOrder: 2,
          visible: true,
        },
      ],
    });
    console.log("✅ Experience & education seeded");
  }

  // 6. Legacy Projects migrated from src/data/portfolioData.js + new Portfolio CMS project!
  const legacyProjects = [
    {
      slug: "fullstack-portfolio-cms",
      titleTh: "Personal Portfolio & Full-Stack CMS v2",
      titleEn: "Personal Portfolio & Full-Stack CMS v2",
      summaryTh:
        "ยกเครื่องเว็บ Portfolio เดิมสู่ระบบ Full-Stack Next.js, TypeScript, TailwindCSS, Prisma และ PostgreSQL พร้อมหลังบ้านจัดการข้อมูล 2 ภาษา เก็บ Logs และเชื่อมต่อ Google Drive 4TB",
      summaryEn:
        "Upgraded my personal portfolio into a full-stack Next.js, TypeScript, TailwindCSS, Prisma & PostgreSQL platform featuring a single-admin CMS, Bilingual fallback, observability logs, and Google Drive 4TB media proxy.",
      contentMdTh: `## ที่มาของโปรเจกต์\nยกระดับจากเว็บ Static React (Vite) เดิมให้กลายเป็นระบบ **Personal CMS & Observatory** ที่จัดการข้อมูลผลงาน ประสบการณ์ บทความ และไฟล์ Resume ได้จากหน้า Admin ทันทีโดยไม่ต้องแก้โค้ดใหม่\n\n## จุดเด่นทางสถาปัตยกรรม\n- **Next.js App Router + On-demand ISR:** หน้าบ้านโหลดเร็วระดับ Static แต่ซิงก์ข้อมูลใหม่ทันทีเมื่อกดบันทึกใน Admin\n- **OWASP ASVS L2 Auth:** เข้ารหัสรหัสผ่านด้วย \`Argon2id\`, Session แบบ \`JWE (A256GCM)\` พร้อมระบบล็อกชั่วคราวกัน Brute-force และ GitHub OAuth Allowlist\n- **Google Drive 4TB Media Proxy:** อัปโหลดรูปและ PDF เข้า Google Drive ส่วนตัว พร้อมดึงผ่าน CDN Cache Proxy ที่ไม่ติดปัญหา CORS`,
      contentMdEn: `## Overview\nRe-architected my legacy Vite SPA portfolio into a full-stack **Personal CMS & Observatory** so projects, career milestones, blog posts, and resumes can be updated live without redeploying code.\n\n## Key Engineering Highlights\n- **Next.js App Router + On-demand ISR:** Instant page loads with immediate cache invalidation upon admin updates.\n- **OWASP ASVS L2 Security:** \`Argon2id\` password hashing, \`JWE (A256GCM)\` encrypted cookies, brute-force lockout, and strict GitHub OAuth allowlisting.\n- **Google Drive 4TB CDN Proxy:** Seamless media uploads backed by personal Google Drive storage and immutable caching.`,
      coverImageUrl: "/images/legacy/Profile.jpg",
      galleryUrls: [],
      technologies: ["Next.js", "TypeScript", "TailwindCSS", "Prisma", "PostgreSQL", "Google Drive API"],
      roles: ["frontend", "backend", "fullstack"],
      demoUrl: "",
      githubUrl: "https://github.com/MrTanapat/my-portfolio-website",
      featured: true,
      status: ContentStatus.PUBLISHED,
      sortOrder: 1,
    },
    {
      slug: "weather-app",
      titleTh: "Weather App",
      titleEn: "Weather App",
      summaryTh: "แสดงผลสภาพอากาศปัจจุบันและพยากรณ์อากาศล่วงหน้า 5 วัน โดยเชื่อมต่อข้อมูลจริงจาก OpenWeather API",
      summaryEn: "Real-time current weather dashboard and 5-day forecast powered by the OpenWeather API.",
      contentMdTh: `## รายละเอียดโปรเจกต์\nเว็บแอปพลิเคชันสำหรับค้นหาและแสดงผลสภาพอากาศปัจจุบัน พร้อมพยากรณ์อากาศล่วงหน้า 5 วัน\n\n### สิ่งที่ได้เรียนรู้\n- การเชื่อมต่อ REST API ภายนอก (**OpenWeather API**) และการจัดการสถานะ Loading / Error\n- การจัดวาง UI แบบ Responsive ด้วย HTML5 และ Modern CSS`,
      contentMdEn: `## Project Overview\nA responsive weather web application displaying current conditions and a 5-day forecast for cities worldwide.\n\n### Key Takeaways\n- Consuming third-party REST APIs (**OpenWeather API**) with clean asynchronous error handling\n- Responsive layout design with semantic HTML and custom CSS`,
      coverImageUrl: "/images/legacy/projects/WeatherApp.png",
      galleryUrls: [],
      technologies: ["JavaScript", "HTML", "CSS", "OpenWeather API"],
      roles: ["frontend"],
      demoUrl: "https://mrtanapat.github.io/weather-app/",
      githubUrl: "https://github.com/MrTanapat/weather-app.git",
      featured: true,
      status: ContentStatus.PUBLISHED,
      sortOrder: 2,
    },
    {
      slug: "my-to-do-list",
      titleTh: "My To-Do List",
      titleEn: "My To-Do List",
      summaryTh:
        "แอปพลิเคชัน To-Do List ที่พัฒนาด้วย React และ Vite โดยใช้ Container Pattern และ React Context API สำหรับการจัดการสถานะ (State)",
      summaryEn:
        "Task management web app built with React and Vite utilizing the Container Pattern and React Context API for clean state management.",
      contentMdTh: `## รายละเอียดโปรเจกต์\nโปรเจกต์นี้คือแอปพลิเคชัน To-Do List ที่พัฒนาด้วย **React** และ **Vite** โดยเน้นการจัดโครงสร้างโค้ดให้แยกส่วน Logic และ UI ออกจากกันอย่างชัดเจน\n\n### สถาปัตยกรรมที่ใช้\n- **Container / Presentational Pattern** เพื่อให้อ่านและดูแลรักษาโค้ดง่าย\n- **React Context API** สำหรับแชร์และจัดการ State ของรายการงาน`,
      contentMdEn: `## Project Overview\nA modular To-Do List application built with **React** and **Vite**, emphasizing clean separation of concerns between business logic and UI.\n\n### Architecture\n- **Container / Presentational Pattern** for maintainable component boundaries\n- **React Context API** for centralized state management`,
      coverImageUrl: "/images/legacy/projects/To-doList.png",
      galleryUrls: [],
      technologies: ["React", "Vite", "HTML", "CSS"],
      roles: ["frontend", "fullstack"],
      demoUrl: "https://mrtanapat.github.io/ToDoList-App-Experiment2/",
      githubUrl: "https://github.com/MrTanapat/ToDoList-App-Experiment2",
      featured: true,
      status: ContentStatus.PUBLISHED,
      sortOrder: 3,
    },
    {
      slug: "mini-ecommerce",
      titleTh: "Mini-Ecommerce",
      titleEn: "Mini-Ecommerce",
      summaryTh:
        "โปรเจกต์เว็บ E-Commerce ขนาดย่อมสำหรับนักศึกษา Software Engineer 2 คน เพื่อฝึกฝน GitHub Workflow และ Collaboration",
      summaryEn:
        "Collaborative mini e-commerce storefront built by a two-person Software Engineering team to practice GitHub branching and PR workflows.",
      contentMdTh: `## รายละเอียดโปรเจกต์\nพัฒนาขึ้นร่วมกันโดยนักศึกษา Software Engineering 2 คน เพื่อจำลองระบบหน้าร้านค้าออนไลน์ และฝึกกระบวนการทำงานร่วมกันเป็นทีม\n\n### สิ่งที่ได้ฝึกฝน\n- **GitHub Workflow:** การแตก Feature Branch, เปิด Pull Request, แก้ไข Merge Conflict และทำ Code Review`,
      contentMdEn: `## Project Overview\nBuilt collaboratively by two Software Engineering students to simulate an online storefront while practicing real-world team workflows.\n\n### Engineering Practice\n- **GitHub Collaboration:** Feature branching, Pull Requests, conflict resolution, and peer code reviews.`,
      coverImageUrl: "/images/legacy/projects/Mini-Ecommerce.png",
      galleryUrls: [],
      technologies: ["JavaScript", "HTML", "CSS", "GitHub Workflow"],
      roles: ["frontend", "fullstack"],
      demoUrl: "https://mrtanapat.github.io/Mini-Ecommerce/",
      githubUrl: "https://github.com/MrTanapat/Mini-Ecommerce",
      featured: false,
      status: ContentStatus.PUBLISHED,
      sortOrder: 4,
    },
  ];

  for (const proj of legacyProjects) {
    await prisma.project.upsert({
      where: { slug: proj.slug },
      update: {},
      create: proj,
    });
  }
  console.log("✅ Legacy + v2 Projects seeded");

  // 7. Starter Blog Post (Dev Note)
  await prisma.blogPost.upsert({
    where: { slug: "upgrading-legacy-react-portfolio-to-nextjs-prisma" },
    update: {},
    create: {
      slug: "upgrading-legacy-react-portfolio-to-nextjs-prisma",
      titleTh: "บันทึกการอัปเกรด Portfolio จาก Static React สู่ Full-Stack Next.js + Prisma",
      titleEn: "Upgrading My Portfolio from Static React to Full-Stack Next.js & Prisma",
      excerptTh:
        "แชร์แนวคิดการออกแบบสถาปัตยกรรม การทำระบบ 2 ภาษาแบบ Smart Fallback และการใช้ Google Drive 4TB เป็น Media Storage ผ่าน CDN Proxy",
      excerptEn:
        "Architectural lessons from rebuilding a static Vite SPA into a full-stack Next.js CMS with Bilingual smart fallback and a cached Google Drive media proxy.",
      contentMdTh: `## ทำไมถึงตัดสินใจยกเครื่องใหม่?\nตอนทำเว็บเวอร์ชันแรก ข้อมูลทุกอย่างถูก Hardcode ไว้ในไฟล์ \`portfolioData.js\` เวลาอยากเพิ่มโปรเจกต์ใหม่หรืออัปเดตไฟล์ Resume ต้องเปิดโค้ด แก้ไข แล้วสั่ง Deploy ใหม่ทุกครั้ง\n\n## สถาปัตยกรรมที่เลือกใช้\n1. **Next.js (App Router) + TypeScript:** ได้ทั้ง SSR/ISR ที่โหลดไวและระบบหลังบ้าน \`/admin\` ในโปรเจกต์เดียว\n2. **Prisma + PostgreSQL:** จัดการ Schema แบบ Type-safe พร้อมเก็บ Audit Logs และ Visitor Analytics\n3. **Google Drive 4TB Proxy:** ใช้พื้นที่ Cloud ที่มีอยู่แล้วให้เกิดประโยชน์สูงสุดผ่าน \`/api/media/[id]\` ที่แคชระดับ CDN\n\n\`\`\`ts\nexport function localize<T extends Record<string, unknown>>(\n  item: T,\n  baseField: string,\n  locale: "th" | "en"\n): string {\n  const primary = locale === "en" ? \`\${baseField}En\` : \`\${baseField}Th\`;\n  const fallback = locale === "en" ? \`\${baseField}Th\` : \`\${baseField}En\`;\n  return String(item[primary] || item[fallback] || "");\n}\n\`\`\``,
      contentMdEn: `## Why Rebuild?\nIn v1 of my portfolio, every project was hardcoded inside \`portfolioData.js\`. Adding a single project or updating my resume meant editing source code and redeploying.\n\n## Core Architecture Choices\n1. **Next.js (App Router) + TypeScript:** Combines fast ISR public pages with a private \`/admin\` CMS in a single codebase.\n2. **Prisma + PostgreSQL:** End-to-end type safety across content, audit logs, and analytics.\n3. **Google Drive 4TB CDN Proxy:** Turns existing personal cloud storage into fast, CORS-free web media hosting via \`/api/media/[id]\`.`,
      tags: ["Next.js", "Prisma", "PostgreSQL", "Architecture", "TypeScript"],
      status: ContentStatus.PUBLISHED,
      featured: true,
      readingTimeMin: 4,
      publishedAt: new Date(),
    },
  });
  console.log("✅ Starter BlogPost seeded");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
