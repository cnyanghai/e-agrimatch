"use server"

import { db } from "@/lib/db"
import { getSession } from "@/lib/session"
import { CreateDemandSchema, CreateSupplySchema, ProductTypeEnum } from "@/lib/schema"
import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { ZodError } from "zod"
import { PRODUCT_TYPE_LABELS } from "@/lib/constants"

export async function createSupply(prevState: any, formData: FormData) {
  const session = await getSession()
  if (!session || session.role !== "SUPPLIER") {
    return { error: "无权操作" }
  }

  try {
    const rawData = {
      productType: formData.get("productType"),
      productName: formData.get("productName"),
      quantity: formData.get("quantity"),
      priceMode: formData.get("priceMode"),
      price: formData.get("price"),
      basis: formData.get("basis"),
      location: formData.get("location"),
      validUntil: formData.get("validUntil"),
      specs: JSON.parse(formData.get("specs") as string || "{}"),
      invoiceType: formData.get("invoiceType"),
      deliveryMethod: formData.get("deliveryMethod"),
      deliveryDateStart: formData.get("deliveryDateStart"),
      deliveryDateEnd: formData.get("deliveryDateEnd"),
    }

    const validationResult = CreateSupplySchema.safeParse(rawData)

    if (!validationResult.success) {
        return { error: validationResult.error.errors[0].message }
    }
    
    const validated = validationResult.data

    // Use mapped Chinese name if productName is not provided or empty, or if not OTHER type
    let finalProductName = validated.productName;
    if (validated.productType !== "OTHER") {
        finalProductName = PRODUCT_TYPE_LABELS[validated.productType] || validated.productType;
    } else {
        finalProductName = finalProductName || "其他";
    }

    // Helper to safely parse date
    const parseDate = (dateStr: string | null | undefined) => {
        if (!dateStr) return null;
        const d = new Date(dateStr);
        return isNaN(d.getTime()) ? null : d;
    }

    await db.supply.create({
      data: {
        userId: session.userId,
        productType: validated.productType,
        productName: finalProductName,
        quantity: validated.quantity,
        priceMode: validated.priceMode,
        price: validated.price,
        basis: validated.basis,
        originLocation: validated.location,
        validUntil: new Date(validated.validUntil),
        specs: JSON.stringify(validated.specs),
        invoiceType: validated.invoiceType,
        deliveryMethod: validated.deliveryMethod,
        deliveryDateStart: parseDate(validated.deliveryDateStart),
        deliveryDateEnd: parseDate(validated.deliveryDateEnd),
      },
    })
  } catch (error) {
    console.error(error)
    return { error: "发布失败" }
  }

  redirect("/dashboard/supplies")
}

export async function updateSupply(supplyId: string, prevState: any, formData: FormData) {
  const session = await getSession()
  if (!session || session.role !== "SUPPLIER") {
    return { error: "无权操作" }
  }

  try {
    // Verify ownership
    const existingSupply = await db.supply.findUnique({
      where: { id: supplyId },
    })

    if (!existingSupply || existingSupply.userId !== session.userId) {
      return { error: "供应信息不存在或无权操作" }
    }

    const rawData = {
      productType: formData.get("productType"),
      productName: formData.get("productName"),
      quantity: formData.get("quantity"),
      priceMode: formData.get("priceMode"),
      price: formData.get("price"),
      basis: formData.get("basis"),
      location: formData.get("location"),
      validUntil: formData.get("validUntil"),
      specs: JSON.parse(formData.get("specs") as string || "{}"),
      invoiceType: formData.get("invoiceType"),
      deliveryMethod: formData.get("deliveryMethod"),
      deliveryDateStart: formData.get("deliveryDateStart"),
      deliveryDateEnd: formData.get("deliveryDateEnd"),
    }

    const validationResult = CreateSupplySchema.safeParse(rawData)

    if (!validationResult.success) {
        return { error: validationResult.error.errors[0].message }
    }

    const validated = validationResult.data

    // Use mapped Chinese name if productName is not provided or empty, or if not OTHER type
    let finalProductName = validated.productName;
    if (validated.productType !== "OTHER") {
        finalProductName = PRODUCT_TYPE_LABELS[validated.productType] || validated.productType;
    } else {
        finalProductName = finalProductName || "其他";
    }

    // Helper to safely parse date
    const parseDate = (dateStr: string | null | undefined) => {
        if (!dateStr) return null;
        const d = new Date(dateStr);
        return isNaN(d.getTime()) ? null : d;
    }

    await db.supply.update({
      where: { id: supplyId },
      data: {
        productType: validated.productType,
        productName: finalProductName,
        quantity: validated.quantity,
        priceMode: validated.priceMode,
        price: validated.price,
        basis: validated.basis,
        originLocation: validated.location,
        validUntil: new Date(validated.validUntil),
        specs: JSON.stringify(validated.specs),
        invoiceType: validated.invoiceType,
        deliveryMethod: validated.deliveryMethod,
        deliveryDateStart: parseDate(validated.deliveryDateStart),
        deliveryDateEnd: parseDate(validated.deliveryDateEnd),
      },
    })
  } catch (error) {
    console.error(error)
    return { error: "更新失败" }
  }

  redirect("/dashboard/supplies")
}

export async function createDemand(prevState: any, formData: FormData) {
  const session = await getSession()
  if (!session || session.role !== "BUYER") {
    return { error: "无权操作" }
  }

  try {
    const rawData = {
      productType: formData.get("productType"),
      productName: formData.get("productName"),
      quantity: formData.get("quantity"),
      priceMode: formData.get("priceMode"),
      price: formData.get("price"),
      basis: formData.get("basis"),
      location: formData.get("location"),
      validUntil: formData.get("validUntil"),
      specs: JSON.parse(formData.get("specs") as string || "{}"),
      deliveryDateStart: formData.get("deliveryDateStart"),
      deliveryDateEnd: formData.get("deliveryDateEnd"),
      invoiceType: formData.get("invoiceType"),
      deliveryMethod: formData.get("deliveryMethod"),
    }

    const validationResult = CreateDemandSchema.safeParse(rawData)

    if (!validationResult.success) {
        return { error: validationResult.error.errors[0].message }
    }

    const validated = validationResult.data

    // Use mapped Chinese name if productName is not provided or empty, or if not OTHER type
    let finalProductName = validated.productName;
    if (validated.productType !== "OTHER") {
        finalProductName = PRODUCT_TYPE_LABELS[validated.productType] || validated.productType;
    } else {
        finalProductName = finalProductName || "其他";
    }

    await db.demand.create({
      data: {
        userId: session.userId,
        productType: validated.productType,
        productName: finalProductName,
        quantity: validated.quantity,
        priceMode: validated.priceMode,
        price: validated.price,
        deliveryLocation: validated.location,
        validUntil: new Date(validated.validUntil),
        specs: JSON.stringify(validated.specs),
        deliveryDateStart: validated.deliveryDateStart ? new Date(validated.deliveryDateStart) : null,
        deliveryDateEnd: validated.deliveryDateEnd ? new Date(validated.deliveryDateEnd) : null,
        invoiceType: validated.invoiceType,
        deliveryMethod: validated.deliveryMethod,
      },
    })
  } catch (error) {
    console.error(error)
    return { error: "发布失败" }
  }

  redirect("/dashboard/demands")
}

export async function updateDemand(demandId: string, prevState: any, formData: FormData) {
    const session = await getSession()
    if (!session || session.role !== "BUYER") {
      return { error: "无权操作" }
    }
  
    try {
      // Verify ownership
      const existingDemand = await db.demand.findUnique({
        where: { id: demandId },
      })
  
      if (!existingDemand || existingDemand.userId !== session.userId) {
        return { error: "需求不存在或无权操作" }
      }
  
      const rawData = {
        productType: formData.get("productType"),
        productName: formData.get("productName"),
        quantity: formData.get("quantity"),
        priceMode: formData.get("priceMode"),
        price: formData.get("price"),
        basis: formData.get("basis"),
        location: formData.get("location"),
        validUntil: formData.get("validUntil"),
        specs: JSON.parse(formData.get("specs") as string || "{}"),
        deliveryDateStart: formData.get("deliveryDateStart"),
        deliveryDateEnd: formData.get("deliveryDateEnd"),
        invoiceType: formData.get("invoiceType"),
        deliveryMethod: formData.get("deliveryMethod"),
      }
  
      const validationResult = CreateDemandSchema.safeParse(rawData)
  
      if (!validationResult.success) {
          return { error: validationResult.error.errors[0].message }
      }
  
      const validated = validationResult.data
  
      // Use mapped Chinese name if productName is not provided or empty
      const finalProductName = validated.productName || PRODUCT_TYPE_LABELS[validated.productType] || validated.productType;
  
      await db.demand.update({
        where: { id: demandId },
        data: {
          productType: validated.productType,
          productName: finalProductName,
          quantity: validated.quantity,
          priceMode: validated.priceMode,
          price: validated.price,
          deliveryLocation: validated.location,
          validUntil: new Date(validated.validUntil),
          specs: JSON.stringify(validated.specs),
          deliveryDateStart: validated.deliveryDateStart ? new Date(validated.deliveryDateStart) : null,
          deliveryDateEnd: validated.deliveryDateEnd ? new Date(validated.deliveryDateEnd) : null,
          invoiceType: validated.invoiceType,
          deliveryMethod: validated.deliveryMethod,
        },
      })
    } catch (error) {
      console.error(error)
      return { error: "更新失败" }
    }
  
    redirect("/dashboard/demands")
  }

export async function cancelDemand(demandId: string) {
  const session = await getSession()
  if (!session || session.role !== "BUYER") {
    return { error: "无权操作" }
  }

  try {
    // Check if demand belongs to user
    const demand = await db.demand.findUnique({
        where: { id: demandId }
    })

    if (!demand || demand.userId !== session.userId) {
        return { error: "需求不存在或无权操作" }
    }

    await db.demand.update({
      where: { id: demandId },
      data: { isActive: false }
    })
    
    revalidatePath("/dashboard/demands")
    return { success: true }
  } catch (error) {
    console.error(error)
    return { error: "撤销失败" }
  }
}
