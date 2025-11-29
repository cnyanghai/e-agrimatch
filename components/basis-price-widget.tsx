"use client"

import { useState, useEffect } from "react"
import { UseFormRegister, UseFormSetValue, UseFormWatch } from "react-hook-form"

// Mock Futures Data (Real-time data would come from an API)
const FUTURES_DATA = [
  { name: "豆粕主力", price: 3040, id: "M0000" },
  { name: "豆粕2501", price: 3058, id: "M2501" },
  { name: "豆粕2505", price: 3046, id: "M2505" },
  { name: "豆粕2509", price: 3065, id: "M2509" },
]

interface BasisPriceWidgetProps {
  register: UseFormRegister<any>
  setValue: UseFormSetValue<any>
  watch: UseFormWatch<any>
  errors: any
}

export function BasisPriceWidget({ register, setValue, watch, errors }: BasisPriceWidgetProps) {
  // Store basis values for all contracts locally to allow persistent input
  const [basisValues, setBasisValues] = useState<Record<string, string>>({})

  // Initialize state from existing specs if available
  useEffect(() => {
    const specs = watch("specs")
    if (specs?.basisConfig && Array.isArray(specs.basisConfig)) {
        const initialValues: Record<string, string> = {}
        specs.basisConfig.forEach((config: any) => {
            // Find matching future data ID based on name to restore state
            const matchingFuture = FUTURES_DATA.find(f => f.name === config.contractName)
            if (matchingFuture) {
                initialValues[matchingFuture.id] = String(config.basis)
            }
        })
        // Only set if we found something and state is empty (prevent overwriting user edits)
        if (Object.keys(initialValues).length > 0 && Object.keys(basisValues).length === 0) {
            setBasisValues(initialValues)
        }
    }
  }, [watch]) // Run when watch changes (initial load)

  // Update the hidden inputs for related contract and calculated price whenever basis changes
  useEffect(() => {
    const allConfigs = FUTURES_DATA.map(contract => {
        const basisVal = basisValues[contract.id] || ""
        const basisNum = parseFloat(basisVal)
        
        if (!isNaN(basisNum)) {
            return {
                contractName: contract.name,
                contractPrice: contract.price,
                basis: basisNum,
                calculatedPrice: contract.price + basisNum
            }
        }
        return null
    }).filter(item => item !== null)

    // Save the full configuration to specs
    if (allConfigs.length > 0) {
        setValue("specs.basisConfig", allConfigs)
        
        // For the top-level single field (used for sorting/listing preview), 
        // we prioritize "Main" (M0000) if present, otherwise the first available.
        const mainConfig = allConfigs.find(c => c?.contractName === "豆粕主力")
        const primaryConfig = mainConfig || allConfigs[0]
        
        if (primaryConfig) {
            setValue("basis", primaryConfig.basis)
            setValue("price", primaryConfig.calculatedPrice)
        }
    } else {
        setValue("basis", "")
        setValue("price", "")
    }

  }, [basisValues, setValue])

  const handleBasisChange = (id: string, value: string) => {
    setBasisValues(prev => ({
      ...prev,
      [id]: value
    }))
  }

  return (
    <div className="bg-white p-4 rounded-md border border-gray-200 shadow-sm">
      <h3 className="text-sm font-medium text-gray-900 mb-3">基差价格设置 (同时存在列表)</h3>
      
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead>
            <tr>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">合约</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">当前价格</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">基差 (元/吨)</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">出厂价 (元/吨)</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {FUTURES_DATA.map((contract) => {
              const basisVal = basisValues[contract.id] || ""
              const calculatedPrice = contract.price + (parseFloat(basisVal) || 0)

              return (
                <tr 
                  key={contract.id} 
                  className="hover:bg-gray-50 transition-colors"
                >
                  <td className="px-3 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                    {contract.name}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-500">
                    {contract.price}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex items-center">
                      <span className="text-gray-500 mr-1 text-xs">+</span>
                      <input
                        type="number"
                        value={basisVal}
                        onChange={(e) => handleBasisChange(contract.id, e.target.value)}
                        className="w-24 rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm border px-2 py-1"
                        placeholder="0"
                      />
                    </div>
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap text-sm font-bold text-gray-900">
                    {basisVal ? calculatedPrice : "-"}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-gray-500">
        注：出厂价 = 期货价格 + 基差。可同时设置多个合约的基差，系统将保存所有配置。
      </p>
      {/* Hidden input to register the actual field for form submission */}
      <input type="hidden" {...register("basis")} />
    </div>
  )
}
