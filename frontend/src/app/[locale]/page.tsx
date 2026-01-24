import { redirect } from "@/i18n/routing";

export default function Home() {
  redirect({ href: "/dashboard", locale: "en" }); // Default to English or handle dynamic
}
