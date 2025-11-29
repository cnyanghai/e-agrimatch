"use server"

import { hash, compare } from "bcryptjs"
import { db } from "@/lib/db"
import { createSession, deleteSession } from "@/lib/session"
import { LoginSchema, RegisterSchema } from "@/lib/schema"
import { redirect } from "next/navigation"

export async function register(prevState: any, formData: FormData) {
  try {
    const rawData = {
      phone: formData.get("phone"),
      email: formData.get("email") || undefined,
      password: formData.get("password"),
      role: formData.get("role"),
      companyName: formData.get("companyName"),
      contactName: formData.get("contactName"),
      jobTitle: formData.get("jobTitle"),
      address: formData.get("address") || undefined, // Handle address
    }

    const validationResult = RegisterSchema.safeParse(rawData)

    if (!validationResult.success) {
      const errorMessage = validationResult.error?.errors?.[0]?.message || "数据验证失败"
      return { error: errorMessage }
    }

    const validated = validationResult.data

    const existingUser = await db.user.findFirst({
      where: {
        OR: [
          { phone: validated.phone },
          ...(validated.email ? [{ email: validated.email }] : []),
        ],
      },
    })

    if (existingUser) {
      return { error: "该手机号或邮箱已被注册" }
    }

    const hashedPassword = await hash(validated.password, 10)

    const user = await db.user.create({
      data: {
        phone: validated.phone,
        email: validated.email || null,
        password: hashedPassword,
        role: validated.role,
        companyName: validated.companyName,
        contactName: validated.contactName,
        jobTitle: validated.jobTitle || null,
        address: validated.address || null, // Save address
      },
    })

    // Grant newcomer bonus for BUYER
    if (user.role === "BUYER") {
        await db.$transaction(async (tx) => {
            await tx.user.update({
                where: { id: user.id },
                data: { points: 10 }
            })
            
            await tx.pointsTransaction.create({
                data: {
                    userId: user.id,
                    type: "BONUS",
                    amount: 10,
                    description: "新人注册礼包 (冷启动奖励)",
                    status: "COMPLETED"
                }
            })
        })
    }

    await createSession(user.id, user.role)
  } catch (error) {
    console.error("Registration error:", error)
    if (error instanceof Error) {
       return { error: `注册失败: ${error.message}` }
    }
    return { error: "注册失败，请稍后重试" }
  }
  
  redirect("/dashboard")
}

export async function login(prevState: any, formData: FormData) {
  try {
    const rawData = Object.fromEntries(formData.entries())
    const validationResult = LoginSchema.safeParse(rawData)

    if (!validationResult.success) {
        const errorMessage = validationResult.error?.errors?.[0]?.message || "数据验证失败"
        return { error: errorMessage }
    }

    const validated = validationResult.data

    const user = await db.user.findFirst({
      where: {
        OR: [
          { phone: validated.identifier },
          { email: validated.identifier },
        ],
      },
    })

    if (!user || !(await compare(validated.password, user.password))) {
      return { error: "账号或密码错误" }
    }

    await createSession(user.id, user.role)
  } catch (error) {
    console.error("Login error:", error)
    return { error: "登录失败，请稍后重试" }
  }

  redirect("/dashboard")
}

export async function logout() {
  await deleteSession()
  redirect("/login")
}
