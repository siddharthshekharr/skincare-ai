import { redirect } from "next/navigation";

export default function ResultPage() {
  // Primary UX is single-page on /. Redirect here.
  redirect("/");
}
