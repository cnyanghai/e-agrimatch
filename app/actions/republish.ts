"use server"

import { db } from "@/lib/db"
import { getSession } from "@/lib/session"
import { revalidatePath } from "next/cache"

export async function republishDemand(demandId: string) {
  const session = await getSession()
  if (!session || session.role !== "BUYER") {
    return { error: "无权操作" }
  }

  try {
    const existingDemand = await db.demand.findUnique({
      where: { id: demandId },
    })

    if (!existingDemand || existingDemand.userId !== session.userId) {
      return { error: "需求不存在或无权操作" }
    }

    // Calculate new validity (default 2 days for republish)
    const now = new Date()
    const validUntil = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000)

    await db.demand.create({
      data: {
        userId: session.userId,
        productType: existingDemand.productType,
        productName: existingDemand.productName,
        quantity: existingDemand.quantity,
        priceMode: existingDemand.priceMode,
        price: existingDemand.price,
        basis: existingDemand.basis,
        deliveryLocation: existingDemand.deliveryLocation,
        deliveryDateStart: existingDemand.deliveryDateStart,
        deliveryDateEnd: existingDemand.deliveryDateEnd,
        invoiceType: existingDemand.invoiceType,
        deliveryMethod: existingDemand.deliveryMethod,
        specs: existingDemand.specs,
        validUntil: validUntil,
        isActive: true,
      },
    })

    revalidatePath("/dashboard/demands")
    return { success: true }
  } catch (error) {
    console.error("Republish error:", error)
    return { error: "重新发布失败" }
  }
}


