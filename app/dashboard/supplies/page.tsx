import { db } from "@/lib/db"
import { getSession } from "@/lib/session"
import Link from "next/link"
import { Plus } from "lucide-react"
import { format } from "date-fns"
import { PRODUCT_TYPE_LABELS } from "@/lib/constants"

// Define allowed keys for each product type to filter out legacy/bad data
const ALLOWED_SPECS_BY_TYPE: Record<string, string[]> = {
    "CORN": ['bulkDensity', 'moisture', 'vomitoxin', 'mildew'],
    "SOYBEAN_MEAL": ['protein', 'brand', 'packaging'],
    "DDGS": [],
    "SOYBEAN_OIL": [],
    "OTHER": []
}

export default async function SuppliesPage() {
  const session = await getSession()
  if (!session) return null

  const supplies = await db.supply.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: "desc" },
  })

  // Group supplies by productType
  const suppliesByType: Record<string, typeof supplies> = {}
  supplies.forEach(supply => {
      const type = supply.productType || "OTHER"
      if (!suppliesByType[type]) {
          suppliesByType[type] = []
      }
      suppliesByType[type].push(supply)
  })

  // Helper to get sorted spec keys for a specific group of supplies
  const getSpecKeysForGroup = (groupSupplies: typeof supplies, productType: string) => {
      const keys = new Set<string>()
      const allowedKeys = ALLOWED_SPECS_BY_TYPE[productType] || []

      groupSupplies.forEach(s => {
          try {
              const specs = JSON.parse(s.specs)
              Object.keys(specs).forEach(k => {
                  const isAllowed = allowedKeys.length === 0 || allowedKeys.includes(k)
                  if (isAllowed && k !== 'basisConfig' && typeof specs[k] !== 'object') {
                      keys.add(k)
                  }
              })
          } catch (e) {}
      })
      
      const knownKeysOrder = ['bulkDensity', 'moisture', 'vomitoxin', 'mildew', 'protein', 'brand', 'packaging']
      return Array.from(keys).sort((a, b) => {
          const indexA = knownKeysOrder.indexOf(a)
          const indexB = knownKeysOrder.indexOf(b)
          if (indexA !== -1 && indexB !== -1) return indexA - indexB
          if (indexA !== -1) return -1
          if (indexB !== -1) return 1
          return a.localeCompare(b)
      })
  }

  const getSpecLabel = (key: string) => {
      if (key === 'moisture') return '水分'
      if (key === 'mildew') return '霉变'
      if (key === 'vomitoxin') return '呕吐毒素'
      if (key === 'bulkDensity') return '容重'
      if (key === 'protein') return '蛋白'
      if (key === 'brand') return '品牌'
      if (key === 'packaging') return '包装'
      return key
  }

  const translateValue = (key: string, value: string) => {
      if (key === 'packaging') {
          if (value === 'BULK') return '散装';
          if (value === 'BAG') return '袋装';
      }
      return value;
  }

  return (
    <div>
      <div className="sm:flex sm:items-center">
        <div className="sm:flex-auto">
          <h1 className="text-2xl font-semibold text-gray-900">我的供应发布</h1>
          <p className="mt-2 text-sm text-gray-700">
            管理您发布的所有供应信息
          </p>
        </div>
        <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
          <Link
            href="/dashboard/supplies/create"
            className="inline-flex items-center justify-center rounded-md border border-transparent bg-green-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 sm:w-auto"
          >
            <Plus className="mr-2 h-4 w-4" />
            发布新供应
          </Link>
        </div>
      </div>
      
      <div className="mt-8 flex flex-col space-y-12">
        {Object.keys(suppliesByType).length === 0 ? (
             <div className="p-8 text-center text-gray-500 border rounded-lg bg-gray-50">
                暂无发布的供应信息
            </div>
        ) : (
            Object.entries(suppliesByType).map(([type, groupSupplies]) => {
                const specKeys = getSpecKeysForGroup(groupSupplies, type)
                const typeLabel = PRODUCT_TYPE_LABELS[type] || type

                return (
                    <div key={type} className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
                        <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
                            <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4 px-1 border-l-4 border-green-500 pl-2">
                                {typeLabel}
                            </h3>
                            <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                                <table className="min-w-full divide-y divide-gray-300">
                                    <thead className="bg-gray-50">
                                    <tr>
                                        <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">
                                        产品名称
                                        </th>
                                        {/* Dynamic Spec Headers for this Group */}
                                        {specKeys.map(key => (
                                            <th key={key} scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                {getSpecLabel(key)}
                                            </th>
                                        ))}
                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                        发票类型
                                        </th>
                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                        交货方式
                                        </th>
                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                        供应数量 (吨)
                                        </th>
                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                        销售价格
                                        </th>
                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                        发货地
                                        </th>
                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                        状态
                                        </th>
                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                        有效期至
                                        </th>
                                        <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-6">
                                        <span className="sr-only">操作</span>
                                        </th>
                                    </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 bg-white">
                                    {groupSupplies.map((supply) => {
                                        let specs: any = {};
                                        try {
                                            specs = JSON.parse(supply.specs);
                                        } catch (e) {}

                                        return (
                                        <tr key={supply.id}>
                                        <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                                            {(supply.productType && supply.productType !== "OTHER") 
                                                ? PRODUCT_TYPE_LABELS[supply.productType] 
                                                : (supply.productName || "其他")}
                                        </td>
                                        
                                        {/* Dynamic Spec Values */}
                                        {specKeys.map(key => (
                                            <td key={key} className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                                {/* @ts-ignore */}
                                                {specs[key] ? translateValue(key, String(specs[key])) : "-"}
                                            </td>
                                        ))}

                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                            {supply.invoiceType || "-"}
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                            {supply.deliveryMethod || "-"}
                                        </td>

                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                            {supply.quantity}
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                            {supply.priceMode === "BASIS" && specs.basisConfig ? (
                                                <div className="flex flex-col space-y-1">
                                                    {specs.basisConfig.map((config: any, idx: number) => (
                                                        <div key={idx} className="text-xs">
                                                            <span className="font-medium">{config.contractName}:</span> 
                                                            <span className="mx-1 text-gray-500">{config.contractPrice} + {config.basis} =</span>
                                                            <span className="font-bold text-red-600">{config.calculatedPrice}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <span>{supply.priceMode === "FIXED" ? `¥${supply.price}` : `基差 ${supply.basis && supply.basis >= 0 ? '+' : ''}${supply.basis}`}</span>
                                            )}
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                            {supply.originLocation}
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                            <span className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 ${
                                            supply.isActive && new Date(supply.validUntil) > new Date()
                                                ? "bg-green-100 text-green-800"
                                                : "bg-gray-100 text-gray-800"
                                            }`}>
                                            {supply.isActive && new Date(supply.validUntil) > new Date() ? "发布中" : "已过期/下架"}
                                            </span>
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                            {format(new Date(supply.validUntil), "yyyy-MM-dd HH:mm")}
                                        </td>
                                        <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                                            <Link href={`/dashboard/supplies/${supply.id}/edit`} className="text-green-600 hover:text-green-900">
                                            编辑
                                            </Link>
                                        </td>
                                        </tr>
                                    )})}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )
            })
        )}
      </div>
    </div>
  )
}
