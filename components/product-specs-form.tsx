"use client"

import { UseFormRegister } from "react-hook-form"

export function ProductSpecsForm({ type, register, errors }: { type: string, register: any, errors: any }) {
  if (type === "CORN") {
    return (
      <div className="grid grid-cols-2 gap-4 mt-4 border-t pt-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">容重</label>
          <select {...register("specs.bulkDensity")} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm border px-3 py-2">
             <option value="≥ 740g/L">特等 ≥ 740g/L</option>
             <option value="≥ 720g/L">一等 ≥ 720g/L</option>
             <option value="≥ 690g/L">二等 ≥ 690g/L</option>
             <option value="≥ 660g/L">三等 ≥ 660g/L</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">水分</label>
          <select {...register("specs.moisture")} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm border px-3 py-2">
             <option value="≤ 14%">≤ 14%</option>
             <option value="≤ 14.5%">≤ 14.5%</option>
             <option value="≤ 15%">≤ 15%</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">呕吐毒素</label>
          <select {...register("specs.vomitoxin")} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm border px-3 py-2">
             <option value="≤ 1000 μg/kg">≤ 1000 μg/kg</option>
             <option value="≤ 1500 μg/kg">≤ 1500 μg/kg</option>
             <option value="≤ 2000 μg/kg">≤ 2000 μg/kg</option>
             <option value="不做要求">不做要求</option>
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700">霉变 (%)</label>
          <input {...register("specs.mildew")} type="number" step="0.1" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm border px-3 py-2" placeholder="可选填" />
        </div>
      </div>
    )
  }

  if (type === "SOYBEAN_MEAL") {
    return (
      <div className="grid grid-cols-2 gap-4 mt-4 border-t pt-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">蛋白含量</label>
          <select {...register("specs.protein")} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm border px-3 py-2">
            <option value="43%">43%</option>
            <option value="45%">45%</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">包装</label>
          <select {...register("specs.packaging")} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm border px-3 py-2">
            <option value="散装">散装</option>
            <option value="袋装">袋装</option>
          </select>
        </div>
        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700">品牌/厂家</label>
          <input 
            {...register("specs.brand")} 
            list="soybean-brands"
            type="text" 
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm border px-3 py-2" 
            placeholder="选择或输入品牌" 
          />
          <datalist id="soybean-brands">
            <option value="九三" />
            <option value="嘉吉" />
            <option value="邦基" />
            <option value="中粮" />
          </datalist>
        </div>
      </div>
    )
  }

  return null
}
