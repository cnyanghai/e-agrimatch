"use server"

import { db } from "@/lib/db"
import { getSession } from "@/lib/session"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

// Supplier Recharges Points
export async function rechargePoints(amountCNY: number) {
  const session = await getSession()
  if (!session || session.role !== "SUPPLIER") {
    return { error: "无权操作" }
  }

  if (amountCNY < 100) {
    return { error: "最小充值金额为 100 元" }
  }

  // 10 CNY = 8 Points
  const pointsToAdd = Math.floor(amountCNY * 0.8)

  try {
    await db.$transaction(async (tx) => {
      // Update user points
      await tx.user.update({
        where: { id: session.userId },
        data: { points: { increment: pointsToAdd } }
      })

      // Log transaction
      await tx.pointsTransaction.create({
        data: {
          userId: session.userId,
          type: "RECHARGE",
          amount: pointsToAdd,
          currencyAmt: amountCNY,
          description: `充值 ${amountCNY} 元 (获得 ${pointsToAdd} 积分)`,
          status: "COMPLETED"
        }
      })
    })
    
    revalidatePath("/dashboard/points")
    return { success: true }
  } catch (error) {
    console.error("Recharge error:", error)
    return { error: "充值失败，请稍后重试" }
  }
}

// Supplier Sends Points to Buyer
export async function sendIncentive(targetUserId: string, amount: number, reason: string) {
  const session = await getSession()
  if (!session || session.role !== "SUPPLIER") {
    return { error: "无权操作" }
  }

  // Check balance
  const user = await db.user.findUnique({
    where: { id: session.userId },
    select: { points: true, companyName: true }
  })

  if (!user || user.points < amount) {
    return { error: "积分余额不足，请先充值" }
  }

  try {
    await db.$transaction(async (tx) => {
      // Deduct from supplier
      await tx.user.update({
        where: { id: session.userId },
        data: { points: { decrement: amount } }
      })

      // Add to buyer
      await tx.user.update({
        where: { id: targetUserId },
        data: { points: { increment: amount } }
      })

      // Log transaction for Supplier (Out)
      await tx.pointsTransaction.create({
        data: {
          userId: session.userId,
          type: "TRANSFER_OUT",
          amount: -amount,
          targetUserId: targetUserId,
          description: `赠送积分给采购商: ${reason}`,
          status: "COMPLETED"
        }
      })

      // Log transaction for Buyer (In)
      await tx.pointsTransaction.create({
        data: {
          userId: targetUserId,
          type: "TRANSFER_IN",
          amount: amount,
          targetUserId: session.userId,
          description: `收到供应商(${user.companyName})赠送: ${reason}`,
          status: "COMPLETED"
        }
      })
    })

    revalidatePath("/dashboard/points")
    return { success: true }
  } catch (error) {
    console.error("Transfer error:", error)
    return { error: "赠送失败" }
  }
}

// Buyer Redeems Points
export async function redeemPoints(pointsAmount: number) {
  const session = await getSession()
  if (!session || session.role !== "BUYER") {
    return { error: "无权操作" }
  }

  if (pointsAmount < 50) {
    return { error: "起兑门槛为 50 积分" }
  }

  // Check balance
  const user = await db.user.findUnique({
    where: { id: session.userId },
    select: { points: true }
  })

  if (!user || user.points < pointsAmount) {
    return { error: "积分余额不足" }
  }

  // Check limits (Simple daily check implementation)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  const dailyRedeemed = await db.pointsTransaction.aggregate({
    where: {
      userId: session.userId,
      type: "REDEEM",
      createdAt: { gte: today }
    },
    _sum: { amount: true }
  })
  
  // Amount is negative in DB, so we abs it
  const currentDailyTotal = Math.abs(dailyRedeemed._sum.amount || 0)
  
  if (currentDailyTotal + pointsAmount > 2000) {
    return { error: "单日兑换上限为 2000 积分" }
  }

  try {
    await db.$transaction(async (tx) => {
      // Deduct points
      await tx.user.update({
        where: { id: session.userId },
        data: { points: { decrement: pointsAmount } }
      })

      // Log transaction (PENDING for T+1 settlement usually, but marking COMPLETED for demo simplicity unless we implement admin panel)
      // In real world: Status PENDING -> Admin approves -> Status COMPLETED
      // For now, let's say "PENDING" to match rules T+1
      await tx.pointsTransaction.create({
        data: {
          userId: session.userId,
          type: "REDEEM",
          amount: -pointsAmount,
          currencyAmt: pointsAmount, // 1 Point = 1 CNY Value
          description: "申请兑换京东E卡",
          status: "PENDING" 
        }
      })
    })

    revalidatePath("/dashboard/points")
    return { success: true }
  } catch (error) {
    console.error("Redeem error:", error)
    return { error: "兑换申请失败" }
  }
}

