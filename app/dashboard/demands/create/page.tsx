import { getSession } from "@/lib/session"
import { db } from "@/lib/db"
import { CreateDemandForm } from "@/components/create-demand-form"
import { redirect } from "next/navigation"

export default async function CreateDemandPage() {
  const session = await getSession()
  if (!session) redirect("/login")

  const user = await db.user.findUnique({
    where: { id: session.userId },
    select: { address: true }
  })

  return (
    <CreateDemandForm defaultAddress={user?.address || undefined} />
  )
}
