"use client"

import { useForm } from "react-hook-form"
import { useState, useEffect } from "react"
import { ProductSpecsForm } from "@/components/product-specs-form"
import { createDemand, updateDemand } from "@/app/actions/publishing"
import { SubmitButton } from "@/components/submit-button"
import { BasisPriceWidget } from "@/components/basis-price-widget"

interface EditDemandFormProps {
  defaultAddress?: string
  initialData?: any
  demandId?: string
}

export function CreateDemandForm({ defaultAddress, initialData, demandId }: EditDemandFormProps) {
  const [error, setError] = useState("")
  const [today, setToday] = useState("")

  // Set default date on client side to avoid hydration mismatch
  useEffect(() => {
    setToday(new Date().toISOString().split('T')[0])
  }, [])

  const { register, watch, handleSubmit, formState: { errors }, setValue } = useForm({
    defaultValues: initialData ? {
        ...initialData,
        location: initialData.deliveryLocation,
        specs: JSON.parse(initialData.specs || "{}"),
        deliveryDateStart: initialData.deliveryDateStart ? new Date(initialData.deliveryDateStart).toISOString().split('T')[0] : "",
        deliveryDateEnd: initialData.deliveryDateEnd ? new Date(initialData.deliveryDateEnd).toISOString().split('T')[0] : "",
        validityDuration: "2d" // Default, as validUntil is absolute time
    } : {
      productType: "CORN",
      priceMode: "FIXED",
      validityDuration: "2d",
      specs: {},
      location: defaultAddress || "", // Set default location
      deliveryDateStart: "", // Will be set via useEffect
      invoiceType: "普通发票", // Default
      deliveryMethod: "自提", // Default
    }
  })

  // Effect to set today's date when mounted (only for new demands)
  useEffect(() => {
    if (today && !initialData) {
      setValue("deliveryDateStart", today)
    }
  }, [today, setValue, initialData])

  const productType = watch("productType")
  const priceMode = watch("priceMode")

  const onSubmit = async (data: any) => {
    setError("")
    const formData = new FormData()
    formData.append("productType", data.productType)
    formData.append("productName", data.productName || "")
    formData.append("quantity", data.quantity)
    formData.append("priceMode", data.priceMode)
    formData.append("location", data.location) 
    
    if (data.priceMode === "FIXED") {
      formData.append("price", data.price)
    } else {
      formData.append("basis", data.basis)
      // If using the widget, 'price' (estimated) is set by setValue in the widget component.
      // We should ensure it's passed. If setValue worked, data.price should be there.
      if (data.price) {
          formData.append("price", data.price)
      }
    }

    formData.append("deliveryDateStart", data.deliveryDateStart)
    formData.append("deliveryDateEnd", data.deliveryDateEnd)
    formData.append("invoiceType", data.invoiceType)
    formData.append("deliveryMethod", data.deliveryMethod)

    // Calculate ValidUntil
    const now = new Date()
    if (data.validityDuration === "2d") now.setDate(now.getDate() + 2)
    else if (data.validityDuration === "5d") now.setDate(now.getDate() + 5)
    else if (data.validityDuration.endsWith("h")) {
      const hours = parseInt(data.validityDuration)
      now.setHours(now.getHours() + hours)
    } else if (data.validityDuration.endsWith("m")) {
      const mins = parseInt(data.validityDuration)
      now.setMinutes(now.getMinutes() + mins)
    }
    formData.append("validUntil", now.toISOString())

    formData.append("specs", JSON.stringify(data.specs))

    let result;
    if (demandId) {
        result = await updateDemand(demandId, null, formData)
    } else {
        result = await createDemand(null, formData)
    }

    if (result?.error) {
      setError(result.error)
    }
  }

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-lg shadow">
      <h1 className="text-2xl font-bold mb-6">{demandId ? "编辑采购需求" : "发布采购需求"}</h1>
      
      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded mb-4">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700">采购品种</label>
          <select {...register("productType")} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm border px-3 py-2">
            <option value="CORN">玉米</option>
            <option value="SOYBEAN_MEAL">豆粕</option>
            <option value="DDGS">DDGS</option>
            <option value="SOYBEAN_OIL">大豆油</option>
            <option value="OTHER">其他</option>
          </select>
        </div>

        {productType === "OTHER" && (
          <div>
            <label className="block text-sm font-medium text-gray-700">产品名称</label>
            <input {...register("productName")} type="text" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm border px-3 py-2" />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700">收货地 (预计交付地点)</label>
          <input {...register("location")} type="text" required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm border px-3 py-2" placeholder="省/市/区 详细地址" />
          {defaultAddress && <p className="mt-1 text-xs text-gray-500">默认使用公司地址</p>}
        </div>

        <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">发票类型</label>
              <select {...register("invoiceType")} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm border px-3 py-2">
                <option value="普通发票">普通发票</option>
                <option value="增值税专用发票">增值税专用发票</option>
                <option value="不开">不开</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">交货方式</label>
              <select {...register("deliveryMethod")} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm border px-3 py-2">
                <option value="自提">自提</option>
                <option value="送货">送货</option>
              </select>
            </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">采购数量 (吨)</label>
          <input {...register("quantity")} type="number" required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm border px-3 py-2" />
        </div>

        <div className="space-y-4">
          <div className="w-1/2">
            <label className="block text-sm font-medium text-gray-700">期望价格模式</label>
            <select {...register("priceMode")} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm border px-3 py-2">
              <option value="FIXED">一口价</option>
              {productType === "SOYBEAN_MEAL" && <option value="BASIS">基差报价</option>}
            </select>
          </div>
          
          {priceMode === "FIXED" ? (
            <div className="w-1/2">
              <label className="block text-sm font-medium text-gray-700">期望价格 (元/吨)</label>
              <input {...register("price")} type="number" required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm border px-3 py-2" />
            </div>
          ) : (
            <>
              {productType === "SOYBEAN_MEAL" ? (
                <BasisPriceWidget register={register} setValue={setValue} watch={watch} errors={errors} />
              ) : (
                <div className="w-1/2">
                  <label className="block text-sm font-medium text-gray-700">期望基差 (元/吨)</label>
                  <div className="relative mt-1 rounded-md shadow-sm">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                      <span className="text-gray-500 sm:text-sm">+</span>
                    </div>
                    <input {...register("basis")} type="number" required className="block w-full rounded-md border-gray-300 pl-7 focus:border-green-500 focus:ring-green-500 sm:text-sm border px-3 py-2" placeholder="0" />
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">交货开始日期</label>
              <input {...register("deliveryDateStart")} type="date" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm border px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">交货截止日期</label>
              <input {...register("deliveryDateEnd")} type="date" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm border px-3 py-2" />
            </div>
        </div>

        <ProductSpecsForm type={productType} register={register} errors={errors} />

        <div>
          <label className="block text-sm font-medium text-gray-700">有效期</label>
          <select {...register("validityDuration")} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm border px-3 py-2">
            <option value="2d">2天</option>
            <option value="5d">5天</option>
            {productType === "SOYBEAN_MEAL" && (
              <>
                <option value="30m">30分钟</option>
                <option value="1h">1小时</option>
                <option value="4h">4小时</option>
              </>
            )}
          </select>
        </div>

        <SubmitButton className="mt-4">{demandId ? "保存修改" : "确认发布"}</SubmitButton>
      </form>
    </div>
  )
}
