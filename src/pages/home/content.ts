// Home page copy. Edit text here; layout lives in DashboardPage.tsx.
import type { IconName } from "../../Icon";
import { STORYBOOK_URL } from "../../projects";

/** A link target: "#id" scrolls on the page, "/path" is a route, "https://..." opens in a new tab */
export type Href = string;

export const HERO = {
  eyebrow: "Design • Engineering • Innovation",
  title: "We Design Experiences. We Engineer Possibilities.",
  lead: "Building beautiful, scalable, and intelligent digital experiences for the next generation of businesses.",
  text: "From UX strategy and product design to frontend engineering and AI-powered design systems, we turn complex ideas into seamless digital experiences.",
  primary: { label: "Explore Our Services", to: "#services" as Href },
  secondary: { label: "View Our Work", to: "/products" as Href },
  keywords: ["UI/UX Design", "Frontend Engineering", "AI-Powered Solutions", "Design Systems"],
};

export const ABOUT = {
  eyebrow: "About TantuUI",
  title: "Where Design Meets Technology",
  paragraphs: [
    "At TantuUI, we believe great digital products begin with thoughtful design and are powered by exceptional engineering.",
    "We are a technology-driven design and development company focused on creating intuitive user experiences, scalable frontend architectures, reusable design systems, and intelligent AI-powered solutions.",
    "Our approach combines creativity, technology, and innovation to help businesses build products that are visually engaging, reliable, accessible, and future-ready.",
  ],
  missionLabel: "Our mission",
  mission: "Make digital product development faster, smarter, and more consistent through design excellence and engineering innovation.",
};

export interface Service {
  icon: IconName;
  title: string;
  text: string;
}

export const SERVICES_SECTION = {
  eyebrow: "Services",
  title: "What We Do",
  text: "We provide end-to-end digital product design and development services.",
};

export const SERVICES: Service[] = [
  { icon: "tokens", title: "UI/UX Design", text: "Create meaningful digital experiences through user research, wireframes, prototypes, interface design, and usability-focused workflows." },
  { icon: "code", title: "Frontend Engineering", text: "Build modern, scalable, and high-performance applications using React, Angular, Next.js, Vue, and TypeScript." },
  { icon: "layers", title: "Design Systems", text: "Develop reusable component libraries, design tokens, themes, and standardized UI architectures for consistent product experiences." },
  { icon: "bolt", title: "AI-Powered Development", text: "Accelerate development using AI-powered workflows, intelligent design analysis, and automated design-to-code solutions." },
  { icon: "package", title: "Digital Product Development", text: "Transform business ideas into complete digital products, SaaS platforms, enterprise applications, and custom software solutions." },
  { icon: "react", title: "Web Application Development", text: "Build responsive, accessible, and performance-optimized web applications for modern businesses." },
];

export const AI = {
  eyebrow: "Our flagship innovation",
  title: "From Figma to Code. Powered by AI.",
  lead: "Transform your design workflow with intelligent design-to-code technology.",
  text: "Our AI-powered solution analyzes Figma designs, identifies UI components, maps them to your selected framework and component library, and generates consistent code using your design tokens.",
  steps: [
    { title: "Import Figma Design", text: "Connect or import Figma design files." },
    { title: "AI Design Analysis", text: "Identify layouts, components, styles, spacing, and properties." },
    { title: "Component Mapping", text: "Map design elements to React, Angular, or other supported component libraries." },
    { title: "Generate Production Code", text: "Generate framework-specific code using reusable components and design tokens." },
  ],
  highlight: "Less manual coding. More design consistency. Faster product delivery.",
  cta: { label: "Discover AI Design to Code", to: "/ai-design-to-code" as Href },
};

export interface Product {
  name: string;
  /** Thumbnail artwork from Thumbnails.tsx */
  thumb: "react" | "tokens" | "calendar" | "ai";
  text: string;
  features: string[];
  cta: { label: string; to: Href };
}

export const PRODUCTS_SECTION = {
  eyebrow: "Products",
  title: "Tools That Empower Developers",
  text: "Building a better development experience through reusable, developer-friendly products.",
};

export const PRODUCTS: Product[] = [
  {
    name: "TantuUI Calendar",
    thumb: "calendar",
    text: "A powerful and customizable calendar library designed for modern web applications.",
    features: ["Multiple calendar views", "Event management and scheduling", "Customizable themes", "Framework-friendly architecture", "Extensible plugin system", "Developer-friendly APIs"],
    cta: { label: "Explore Calendar", to: "/products/calendar" },
  },
  {
    name: "TantuUI Design System",
    thumb: "react",
    text: "A scalable UI foundation for modern product teams.",
    features: ["Reusable UI components", "Design tokens", "Custom themes", "Consistent styling", "Framework integrations"],
    cta: { label: "Explore Design System", to: "/products/react" },
  },
  {
    name: "TantuUI AI Studio",
    thumb: "ai",
    text: "Intelligent tools that accelerate design-to-code workflows and frontend development.",
    features: ["AI-powered design analysis", "Component identification", "Design-to-code workflows", "Framework-specific code generation", "Design token integration"],
    cta: { label: "Explore AI Studio", to: "/ai-studio" },
  },
];

export const WHY = {
  eyebrow: "Why TantuUI",
  title: "Built Around Quality, Innovation & Performance",
  text: "We combine design thinking, engineering expertise, and modern technology to deliver digital experiences that make a difference.",
  benefits: [
    { icon: "tokens", title: "Design First", text: "User-centric and intuitive experiences." },
    { icon: "code", title: "Engineering Excellence", text: "Maintainable and scalable architecture." },
    { icon: "bolt", title: "AI Innovation", text: "Smarter and faster development workflows." },
    { icon: "layers", title: "Reusability", text: "Consistent components and design tokens." },
    { icon: "extension", title: "Cross-Platform", text: "Flexible framework integrations." },
    { icon: "package", title: "Performance", text: "Optimized and reliable applications." },
  ] satisfies Service[],
};

export const STACK = {
  eyebrow: "Technology",
  title: "Powered by Modern Technologies",
  text: "We work with modern frameworks, tools, and technologies to deliver future-ready digital products.",
  groups: [
    { title: "Frontend", items: ["React", "Next.js", "Angular", "Vue.js", "TypeScript", "JavaScript"] },
    { title: "UI & Design", items: ["Figma", "Tailwind CSS", "Ant Design", "CSS3", "Design Tokens", "Storybook"] },
    { title: "AI & Cloud", items: ["AI Integration", "Node.js", "AWS", "REST APIs", "CI/CD", "CloudFront"] },
  ],
};

export const PROCESS = {
  eyebrow: "How we work",
  title: "From Idea to Impact",
  steps: [
    { title: "Discover & Understand", text: "Understand business goals, users, challenges, and technical requirements." },
    { title: "Design & Strategize", text: "Create wireframes, prototypes, user flows, and scalable design systems." },
    { title: "Develop & Integrate", text: "Build modern applications with reusable components and scalable architecture." },
    { title: "Test & Optimize", text: "Ensure quality, accessibility, performance, and reliability." },
    { title: "Launch & Support", text: "Deploy, monitor, maintain, and continuously improve digital products." },
  ],
};

export const FINAL_CTA = {
  title: "Have an Idea? Let's Turn It Into Reality.",
  text: "Whether you need a powerful digital product, a modern design system, or an AI-driven development solution, TantuUI is ready to help you move forward.",
  primary: { label: "Start a Project", to: "/contact" as Href },
  secondary: { label: "Contact Us", to: "/contact" as Href },
};

export interface FooterColumn {
  title: string;
  links: { label: string; to: Href }[];
}

export const FOOTER = {
  tagline: "Designing Better Experiences. Engineering Better Futures.",
  columns: [
    {
      title: "Company",
      links: [
        { label: "About Us", to: "/about" },
        { label: "Our Services", to: "/services" },
        { label: "Our Work", to: "/products" },
        { label: "Contact", to: "/contact" },
      ],
    },
    {
      title: "Services",
      links: [
        { label: "UI/UX Design", to: "/services" },
        { label: "Frontend Development", to: "/services" },
        { label: "Design Systems", to: "/services" },
        { label: "AI Solutions", to: "/ai-design-to-code" },
      ],
    },
    {
      title: "Products",
      links: [
        { label: "TantuUI Calendar", to: "/products/calendar" },
        { label: "TantuUI Design System", to: "/products/react" },
        { label: "TantuUI AI Studio", to: "/ai-studio" },
      ],
    },
    {
      title: "Resources",
      links: [
        { label: "Documentation", to: "/products/react" },
        { label: "Blog", to: "/blog" },
        { label: "Developer Resources", to: STORYBOOK_URL },
      ],
    },
  ] satisfies FooterColumn[],
};
