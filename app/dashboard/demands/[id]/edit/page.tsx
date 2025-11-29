import { getSession } from "@/lib/session"
import { db } from "@/lib/db"
import { CreateDemandForm } from "@/components/create-demand-form"
import { redirect, notFound } from "next/navigation"

export default async function EditDemandPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession()
  if (!session) redirect("/login")

  const { id } = await params

  const demand = await db.demand.findUnique({
    where: { id },
    include: { user: true }
  })

  if (!demand) return notFound()

  if (demand.userId !== session.userId) {
      return redirect("/dashboard/demands")
  }

  return (
    <CreateDemandForm defaultAddress={demand.user.address || undefined} initialData={demand} demandId={demand.id} />
  )
}


