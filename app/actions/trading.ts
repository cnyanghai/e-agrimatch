"use server"

import { db } from "@/lib/db"
import { getSession } from "@/lib/session"
import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"

export async function initiateContract(type: "supply" | "demand", itemId: string) {
  const session = await getSession()
  if (!session) return { error: "Unauthorized" }

  let contractData: any = {}

  if (type === "supply") {
    if (session.role !== "BUYER") return { error: "Only buyers can initiate purchase from supply" }
    
    const supply = await db.supply.findUnique({
      where: { id: itemId },
      include: { user: true }
    })
    if (!supply) return { error: "Supply not found" }

    contractData = {
      buyerId: session.userId,
      sellerId: supply.userId,
      supplyId: supply.id,
      productName: supply.productName,
      quantity: supply.quantity,
      price: supply.price || 0,
      totalAmount: (supply.price || 0) * supply.quantity,
    }
  } else {
    if (session.role !== "SUPPLIER") return { error: "Only suppliers can fulfill demand" }

    const demand = await db.demand.findUnique({
        where: { id: itemId },
        include: { user: true }
    })
    if (!demand) return { error: "Demand not found" }

    contractData = {
        buyerId: demand.userId,
        sellerId: session.userId,
        demandId: demand.id,
        productName: demand.productName,
        quantity: demand.quantity,
        price: demand.price || 0,
        totalAmount: (demand.price || 0) * demand.quantity,
    }
  }

  // Generate Contract No
  const contractNo = `CNT${Date.now()}${Math.floor(Math.random() * 1000)}`

  const contract = await db.contract.create({
    data: {
      contractNo,
      ...contractData,
      status: "PENDING",
    }
  })

  redirect(`/dashboard/contracts/${contract.id}`)
}

export async function signContract(contractId: string) {
    const session = await getSession()
    if (!session) return { error: "Unauthorized" }

    await db.contract.update({
        where: { id: contractId },
        data: { status: "SIGNED" }
    })

    revalidatePath(`/dashboard/contracts/${contractId}`)
}
