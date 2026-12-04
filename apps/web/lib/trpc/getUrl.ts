export function getTRPCUrl() {
  if (typeof window !== "undefined") {
    return "/api/trpc";
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}/api/trpc`;
  }
  return "http://localhost:3000/api/trpc";
}
