import { getSession } from "@/lib/session"
import { db } from "@/lib/db"
import { CreateSupplyForm } from "@/components/create-supply-form"
import { redirect, notFound } from "next/navigation"

export default async function EditSupplyPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession()
  if (!session) redirect("/login")

  const { id } = await params

  const supply = await db.supply.findUnique({
    where: { id },
    include: { user: true }
  })

  if (!supply) return notFound()

  if (supply.userId !== session.userId) {
      return redirect("/dashboard/supplies")
  }

  return (
    <CreateSupplyForm defaultAddress={supply.user.address || undefined} initialData={supply} supplyId={supply.id} />
  )
}

