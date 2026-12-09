export const skillCategories = [
  {
    title: "Languages",
    skills: ["Python", "TypeScript", "JavaScript", "C++"],
  },
  {
    title: "Web & Frameworks",
    skills: [
      "React",
      "Next.js",
      "FastAPI",
      "Tailwind CSS",
      "shadcn/ui",
      "Framer",
      "Flask",
      "Streamlit",
    ],
  },
  {
    title: "AI & Machine Learning",
    skills: [
      "PyTorch",
      "LangChain",
      "LangGraph",
      "RAG",
      "OCR",
      "Hugging Face",
      "Pandas",
      "Scikit-learn",
      "TensorFlow",
      "PyTorch Lightning",
      "Keras",
      "OpenCV",
    ],
  },
  {
    title: "LLM Providers",
    skills: ["OpenAI", "Google Gemini", "Groq", "DeepSeek", "OpenRouter"],
  },
  {
    title: "Backend & Data",
    skills: ["PostgreSQL", "MongoDB", "Redis"],
  },
  {
    title: "Cloud & DevOps",
    skills: [
      "Git",
      "Docker",
      "Vercel",
      "Cloudflare",
      "Azure",
      "OpenTelemetry",
      "Sentry",
    ],
  },
];

// Simple Icons has nothing for these, so asking would only 404.
const WITHOUT_ICON = new Set(["Azure", "Groq", "OCR", "OpenAI", "RAG"]);

const ICON_SLUGS: Record<string, string> = {
  "C++": "cplusplus",
  "Scikit-learn": "scikitlearn",
  "Next.js": "nextdotjs",
  "shadcn/ui": "shadcnui",
  "PyTorch Lightning": "lightning",
};

export function getIconSlug(skill: string) {
  if (WITHOUT_ICON.has(skill)) return null;
  return (
    ICON_SLUGS[skill] ?? skill.toLowerCase().replace(".", "").replace(" ", "")
  );
}
