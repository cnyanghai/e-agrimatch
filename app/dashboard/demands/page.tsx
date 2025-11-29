import { db } from "@/lib/db"
import { getSession } from "@/lib/session"
import Link from "next/link"
import { Plus } from "lucide-react"
import { format } from "date-fns"
import { CancelDemandButton } from "@/components/cancel-demand-button"
import { RepublishButton } from "@/components/republish-button"
import { PRODUCT_TYPE_LABELS } from "@/lib/constants"

// Define allowed keys for each product type to filter out legacy/bad data
const ALLOWED_SPECS_BY_TYPE: Record<string, string[]> = {
    "CORN": ['bulkDensity', 'moisture', 'vomitoxin', 'mildew'],
    "SOYBEAN_MEAL": ['protein', 'brand', 'packaging'],
    // Add others as needed, default empty for unknown
    "DDGS": [],
    "SOYBEAN_OIL": [],
    "OTHER": []
}

export default async function DemandsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const session = await getSession()
  if (!session) return null

  const { status = "published" } = await searchParams

  let whereClause: any = { userId: session.userId }

  if (status === "published") {
    whereClause = {
      ...whereClause,
      isActive: true,
      validUntil: { gt: new Date() },
      contracts: { none: {} }
    }
  } else if (status === "matched") {
    whereClause = {
      ...whereClause,
      contracts: { some: {} }
    }
  } else if (status === "cancelled") {
    whereClause = {
        ...whereClause,
        isActive: false
    }
  }

  const demands = await db.demand.findMany({
    where: whereClause,
    orderBy: { createdAt: "desc" },
    include: {
        contracts: true // Include to check status or count
    }
  })

  const tabs = [
    { name: "正在发布", value: "published" },
    { name: "已经匹配", value: "matched" },
    { name: "已经撤销", value: "cancelled" },
  ]

  // Group demands by productType
  const demandsByType: Record<string, typeof demands> = {}
  demands.forEach(demand => {
      const type = demand.productType || "OTHER"
      if (!demandsByType[type]) {
          demandsByType[type] = []
      }
      demandsByType[type].push(demand)
  })

  // Helper to get sorted spec keys for a specific group of demands
  const getSpecKeysForGroup = (groupDemands: typeof demands, productType: string) => {
      const keys = new Set<string>()
      const allowedKeys = ALLOWED_SPECS_BY_TYPE[productType] || []

      groupDemands.forEach(d => {
          try {
              const specs = JSON.parse(d.specs)
              Object.keys(specs).forEach(k => {
                  // Only add if it's a valid scalar AND it's allowed for this product type
                  // If product type is OTHER or unknown (empty allowed list), show everything that isn't object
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
          <h1 className="text-2xl font-semibold text-gray-900">我的采购需求</h1>
          <p className="mt-2 text-sm text-gray-700">
            管理您发布的所有采购需求
          </p>
        </div>
        <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
          <Link
            href="/dashboard/demands/create"
            className="inline-flex items-center justify-center rounded-md border border-transparent bg-green-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 sm:w-auto"
          >
            <Plus className="mr-2 h-4 w-4" />
            发布新需求
          </Link>
        </div>
      </div>

      <div className="mt-4 border-b border-gray-200">
        <nav className="-mb-px flex space-x-8" aria-label="Tabs">
            {tabs.map((tab) => (
                <Link
                    key={tab.name}
                    href={`/dashboard/demands?status=${tab.value}`}
                    className={`
                        ${status === tab.value
                            ? 'border-green-500 text-green-600'
                            : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                        }
                        whitespace-nowrap border-b-2 py-4 px-1 text-sm font-medium
                    `}
                >
                    {tab.name}
                </Link>
            ))}
        </nav>
      </div>
      
      <div className="mt-8 flex flex-col space-y-12">
        {Object.keys(demandsByType).length === 0 ? (
             <div className="p-8 text-center text-gray-500 border rounded-lg bg-gray-50">
                暂无{tabs.find(t => t.value === status)?.name}的需求
            </div>
        ) : (
            Object.entries(demandsByType).map(([type, groupDemands]) => {
                const specKeys = getSpecKeysForGroup(groupDemands, type)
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
                                        采购数量 (吨)
                                        </th>
                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                        期望价格
                                        </th>
                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                        收货地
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
                                    {groupDemands.map((demand) => {
                                        let specs: any = {};
                                        try {
                                            specs = JSON.parse(demand.specs);
                                        } catch (e) {}

                                        return (
                                        <tr key={demand.id}>
                                        <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                                            {PRODUCT_TYPE_LABELS[demand.productName] || demand.productName}
                                        </td>
                                        
                                        {/* Dynamic Spec Values matched to this Group's keys */}
                                        {specKeys.map(key => (
                                            <td key={key} className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                                {/* @ts-ignore */}
                                                {specs[key] ? translateValue(key, String(specs[key])) : "-"}
                                            </td>
                                        ))}

                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                            {demand.invoiceType || "-"}
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                            {demand.deliveryMethod || "-"}
                                        </td>

                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                            {demand.quantity}
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                            {demand.priceMode === "BASIS" && specs.basisConfig ? (
                                                <div className="flex flex-col space-y-1">
                                                    {specs.basisConfig.map((config: any, idx: number) => (
                                                        <div key={idx} className="text-xs">
                                                            <span className="font-medium">{config.contractName}:</span> 
                                                            <span className="mx-1 text-gray-500">{config.contractPrice} + {config.basis} =</span>
                                                            <span className="font-bold text-green-600">{config.calculatedPrice}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <span>{demand.priceMode === "FIXED" ? `¥${demand.price}` : `基差 ${demand.basis && demand.basis >= 0 ? '+' : ''}${demand.basis}`}</span>
                                            )}
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                            {demand.deliveryLocation}
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                            <span className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 ${
                                            demand.isActive && new Date(demand.validUntil) > new Date()
                                                ? "bg-green-100 text-green-800"
                                                : "bg-gray-100 text-gray-800"
                                            }`}>
                                            {demand.isActive 
                                                ? (new Date(demand.validUntil) > new Date() ? "发布中" : "已过期") 
                                                : "已撤销"}
                                            </span>
                                            {demand.contracts && demand.contracts.length > 0 && (
                                                <span className="ml-2 inline-flex rounded-full px-2 text-xs font-semibold leading-5 bg-blue-100 text-blue-800">
                                                    已匹配
                                                </span>
                                            )}
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                            {format(new Date(demand.validUntil), "yyyy-MM-dd HH:mm")}
                                        </td>
                                        <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                                            {status === "published" && demand.isActive && (
                                                <div className="flex justify-end">
                                                    <Link href={`/dashboard/demands/${demand.id}/edit`} className="text-green-600 hover:text-green-900 mr-2">
                                                    编辑
                                                    </Link>
                                                    <CancelDemandButton demandId={demand.id} />
                                                </div>
                                            )}
                                            {(status === "matched" || status === "cancelled") && (
                                                <div className="flex flex-col space-y-2 justify-end items-end">
                                                    {status === "matched" && demand.contracts && demand.contracts.length > 0 && (
                                                        <Link href={`/dashboard/contracts/${demand.contracts[0]?.id}`} className="text-blue-600 hover:text-blue-900 text-xs">
                                                            查看合同
                                                        </Link>
                                                    )}
                                                    <div className="flex space-x-2">
                                                        <RepublishButton demandId={demand.id} label="继续发布" />
                                                        <Link href={`/dashboard/demands/${demand.id}/edit`} className="text-green-600 hover:text-green-900 text-sm border border-green-600 rounded px-2 py-0.5">
                                                            编辑后发布
                                                        </Link>
                                                    </div>
                                                </div>
                                            )}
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
