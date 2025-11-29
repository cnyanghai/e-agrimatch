import { db } from "@/lib/db"
import { FilterBar } from "@/components/filter-bar"
import { format } from "date-fns"
import { ProductType } from "@prisma/client"
import { initiateContract } from "@/app/actions/trading"
import { PRODUCT_TYPE_LABELS } from "@/lib/constants"
import Link from "next/link"
import { MapPin } from "lucide-react"

// Reuse the helper to format price display consistent with My Demands page
const PriceDisplay = ({ demand }: { demand: any }) => {
    let specs: any = {};
    try {
        specs = JSON.parse(demand.specs);
    } catch (e) {}

    if (demand.priceMode === "BASIS" && specs.basisConfig) {
        return (
            <div className="flex flex-col space-y-1 mt-1">
                {specs.basisConfig.map((config: any, idx: number) => (
                    <div key={idx} className="text-xs">
                        <span className="font-medium text-gray-700">{config.contractName}:</span> 
                        <span className="mx-1 text-gray-500">{config.contractPrice} + {config.basis} =</span>
                        <span className="font-bold text-red-600">{config.calculatedPrice}</span>
                    </div>
                ))}
            </div>
        )
    }

    return (
        <span className="font-medium text-red-600 text-lg">
            {demand.priceMode === "FIXED" ? `¥${demand.price}` : `基差 ${demand.basis >= 0 ? '+' : ''}${demand.basis}`}
        </span>
    )
}

// Helper to display specs consistent with My Demands page
const SpecsDisplay = ({ demand }: { demand: any }) => {
    let specs: any = {};
    try {
        specs = JSON.parse(demand.specs);
    } catch (e) {}

    const getSpecLabel = (key: string) => {
        if (key === 'moisture') return '水分';
        if (key === 'mildew') return '霉变';
        if (key === 'vomitoxin') return '呕吐毒素';
        if (key === 'bulkDensity') return '容重';
        if (key === 'protein') return '蛋白';
        if (key === 'brand') return '品牌';
        if (key === 'packaging') return '包装';
        return key;
    }

    // Filter keys same as My Demands page logic
    const ALLOWED_SPECS_BY_TYPE: Record<string, string[]> = {
        "CORN": ['bulkDensity', 'moisture', 'vomitoxin', 'mildew'],
        "SOYBEAN_MEAL": ['protein', 'brand', 'packaging'],
        // Add others as needed, default empty for unknown
        "DDGS": [],
        "SOYBEAN_OIL": [],
        "OTHER": []
    }

    const allowedKeys = ALLOWED_SPECS_BY_TYPE[demand.productType] || []
    
    const validKeys = Object.keys(specs).filter(k => {
        const isAllowed = allowedKeys.length === 0 || allowedKeys.includes(k)
        return isAllowed && k !== 'basisConfig' && typeof specs[k] !== 'object'
    })

    const translateValue = (key: string, value: string) => {
        if (key === 'packaging') {
            if (value === 'BULK') return '散装';
            if (value === 'BAG') return '袋装';
        }
        return value;
    }

    if (validKeys.length === 0) return null;

    return (
        <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm text-gray-500 bg-gray-50 p-2 rounded">
            {validKeys.map(key => (
                <div key={key} className="flex justify-between">
                    <span>{getSpecLabel(key)}:</span>
                    <span className="text-gray-900">{translateValue(key, String(specs[key]))}</span>
                </div>
            ))}
        </div>
    )
}

export default async function BuyersMarketPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>
}) {
  const { type } = await searchParams

  const demands = await db.demand.findMany({
    where: {
      isActive: true,
      validUntil: { gt: new Date() },
      ...(type ? { productType: type } : {}),
    },
    include: {
      user: {
        select: {
          id: true,
          companyName: true,
          contactName: true,
          rating: true,
          phone: true, // Ensure we fetch this for "Contact" features if needed later
          address: true, // Fetch company address
        },
      },
    },
    orderBy: { createdAt: "desc" },
  })

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">找订单 (采购需求)</h1>
      
      <FilterBar />

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 mt-6">
        {demands.map((demand) => (
          <div key={demand.id} className="bg-white overflow-hidden shadow rounded-lg border border-gray-100 hover:border-green-200 transition-colors">
            <div className="px-4 py-5 sm:p-6">
              {/* Buyer Header Info */}
              <div className="flex justify-between items-start mb-4 pb-3 border-b border-gray-100">
                <div>
                    <Link href={`/dashboard/companies/${demand.user.id}`} className="group">
                        <h3 className="text-md font-bold text-gray-900 group-hover:text-green-600 transition-colors">
                            {demand.user.companyName}
                        </h3>
                        {demand.user.address && (
                            <div className="flex items-center mt-1 text-xs text-gray-500">
                                <MapPin className="h-3 w-3 mr-1" />
                                {demand.user.address}
                            </div>
                        )}
                        <div className="flex items-center mt-1">
                            <span className="text-xs text-gray-500 mr-2">{demand.user.contactName}</span>
                            <span className="text-yellow-400 text-xs">★ {demand.user.rating}</span>
                        </div>
                    </Link>
                </div>
                <a 
                    href={`tel:${demand.user.phone}`} 
                    className="inline-flex items-center px-2 py-1 border border-green-600 text-xs font-medium rounded text-green-600 bg-white hover:bg-green-50 focus:outline-none"
                >
                    联系采购商
                </a>
              </div>

              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-medium leading-6 text-gray-900">
                    {PRODUCT_TYPE_LABELS[demand.productName] || demand.productName}
                  </h3>
                </div>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  {PRODUCT_TYPE_LABELS[demand.productType] || demand.productType}
                </span>
              </div>
              
              <SpecsDisplay demand={demand} />

              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">需求数量:</span>
                  <span className="font-medium">{demand.quantity} 吨</span>
                </div>
                
                {/* Price Section */}
                <div className="flex flex-col text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">期望价格:</span>
                    {/* If simple fixed/basis, show here. If complex, PriceDisplay handles layout */}
                    {(!demand.specs.includes('basisConfig')) && (
                        <PriceDisplay demand={demand} />
                    )}
                  </div>
                  {/* For complex basis, PriceDisplay renders full block */}
                  {demand.specs.includes('basisConfig') && <PriceDisplay demand={demand} />}
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">发票类型:</span>
                  <span className="font-medium">{demand.invoiceType || "-"}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">交货方式:</span>
                  <span className="font-medium">{demand.deliveryMethod || "-"}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">收货地:</span>
                  <span className="font-medium">{demand.deliveryLocation}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">有效期:</span>
                  <span className="font-medium">{format(new Date(demand.validUntil), "MM-dd HH:mm")}</span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="flex justify-end">
                   <form action={initiateContract.bind(null, "demand", demand.id)} className="w-full">
                     <button type="submit" className="w-full inline-flex justify-center items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none shadow-sm">
                       立即接单
                     </button>
                   </form>
                </div>
              </div>
            </div>
          </div>
        ))}

        {demands.length === 0 && (
          <div className="col-span-3 text-center py-12 text-gray-500 bg-gray-50 rounded-lg">
            暂无相关采购需求
          </div>
        )}
      </div>
    </div>
  )
}
