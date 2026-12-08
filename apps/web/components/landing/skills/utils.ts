// Simple Icons has nothing for these, so asking would only 404.
const WITHOUT_ICON = new Set(["Azure", "Groq", "OCR", "OpenAI", "RAG"]);

export const getIconSlug = (skill: string) => {
  if (WITHOUT_ICON.has(skill)) return null;
  const map: Record<string, string> = {
    "C++": "cplusplus",
    "Scikit-learn": "scikitlearn",
    "Next.js": "nextdotjs",
    "Tailwind CSS": "tailwindcss",
    "shadcn/ui": "shadcnui",
    PostgreSQL: "postgresql",
    MongoDB: "mongodb",
    LangChain: "langchain",
    "Hugging Face": "huggingface",
    "PyTorch Lightning": "lightning",
  };
  return map[skill] || skill.toLowerCase().replace(".", "").replace(" ", "");
};
