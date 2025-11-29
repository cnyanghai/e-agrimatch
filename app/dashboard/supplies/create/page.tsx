import { getSession } from "@/lib/session"
import { db } from "@/lib/db"
import { CreateSupplyForm } from "@/components/create-supply-form"
import { redirect } from "next/navigation"

export default async function CreateSupplyPage() {
  const session = await getSession()
  if (!session) redirect("/login")

  // Fetch user's default address
  const user = await db.user.findUnique({
    where: { id: session.userId },
    select: { address: true }
  })

  return (
    <CreateSupplyForm defaultAddress={user?.address || undefined} />
  )
}
