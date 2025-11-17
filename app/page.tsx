import { redirect } from "next/navigation"

export default function HomePage() {
  // Redirect to the dashboard page as the default landing page
  redirect("/dashboard")
  return null
}
