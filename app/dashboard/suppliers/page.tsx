import { db } from "@/lib/db"
import { FilterBar } from "@/components/filter-bar"
import { format } from "date-fns"
import { ProductType } from "@prisma/client"
import { initiateContract } from "@/app/actions/trading"
import Link from "next/link"
import { MapPin, Star, User, Phone } from "lucide-react"
import { PRODUCT_TYPE_LABELS } from "@/lib/constants"

// Define allowed keys for each product type to filter out legacy/bad data
const ALLOWED_SPECS_BY_TYPE: Record<string, string[]> = {
    "CORN": ['bulkDensity', 'moisture', 'vomitoxin', 'mildew'],
    "SOYBEAN_MEAL": ['protein', 'brand', 'packaging'],
    "DDGS": [],
    "SOYBEAN_OIL": [],
    "OTHER": []
}

const SpecsDisplay = ({ supply }: { supply: any }) => {
    let specs: any = {};
    try {
        specs = JSON.parse(supply.specs);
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

    const allowedKeys = ALLOWED_SPECS_BY_TYPE[supply.productType] || []
    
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
        <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-sm text-gray-500 bg-gray-50 p-2 rounded">
            {validKeys.map(key => (
                <div key={key} className="flex justify-between">
                    <span>{getSpecLabel(key)}:</span>
                    <span className="text-gray-900">{translateValue(key, String(specs[key]))}</span>
                </div>
            ))}
        </div>
    )
}

const PriceDisplay = ({ supply }: { supply: any }) => {
    let specs: any = {};
    try {
        specs = JSON.parse(supply.specs);
    } catch (e) {}

    if (supply.priceMode === "BASIS" && specs.basisConfig) {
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
            {supply.priceMode === "FIXED" ? `¥${supply.price}` : `基差 ${supply.basis >= 0 ? '+' : ''}${supply.basis}`}
        </span>
    )
}

export default async function SuppliersMarketPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>
}) {
  const { type } = await searchParams

  const supplies = await db.supply.findMany({
    where: {
      isActive: true,
      validUntil: { gt: new Date() },
      productType: type as ProductType | undefined,
    },
    include: {
      user: {
        select: {
          id: true,
          companyName: true,
          contactName: true,
          rating: true,
          address: true,
          intro: true,
          phone: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  })

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">找货源 (供应市场)</h1>
      
      <FilterBar />

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 mt-6">
        {supplies.map((supply) => (
          <div key={supply.id} className="bg-white overflow-hidden shadow rounded-lg border border-gray-100 hover:border-green-200 transition-colors flex flex-col h-full">
            <div className="px-4 py-5 sm:p-6 flex-1 flex flex-col">
              
              {/* Part 1: Supplier Info */}
              <div className="border-b border-gray-100 pb-4 mb-4">
                <div className="flex justify-between items-start">
                    <div>
                         <Link href={`/dashboard/companies/${supply.user.id}`} className="group block">
                            <h3 className="text-md font-bold text-gray-900 group-hover:text-green-600 transition-colors">
                                {supply.user.companyName}
                            </h3>
                        </Link>
                        <div className="flex items-center mt-1 text-xs text-gray-500">
                            <MapPin className="h-3 w-3 mr-1 flex-shrink-0" />
                            <span className="truncate max-w-[180px]">{supply.user.address || "地址未填写"}</span>
                        </div>
                        {supply.user.intro && (
                            <p className="mt-2 text-xs text-gray-500 line-clamp-2 h-8">
                                {supply.user.intro}
                            </p>
                        )}
                    </div>
                    <Link href={`/dashboard/companies/${supply.user.id}`}>
                        <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-green-50 hover:text-green-600 transition-colors">
                            <User className="h-5 w-5" />
                        </div>
                    </Link>
                </div>
              </div>

              {/* Part 2: Supply Details */}
              <div className="flex-1">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="text-lg font-medium leading-6 text-gray-900">
                        {(supply.productType && supply.productType !== "OTHER") 
                            ? PRODUCT_TYPE_LABELS[supply.productType] 
                            : (supply.productName || "其他")}
                    </h3>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        {PRODUCT_TYPE_LABELS[supply.productType] || supply.productType}
                    </span>
                  </div>

                  <SpecsDisplay supply={supply} />
                  
                  <div className="mt-4 space-y-2">
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-500">供应数量:</span>
                        <span className="font-medium">{supply.quantity} 吨</span>
                    </div>
                    
                    <div className="flex flex-col text-sm">
                        <div className="flex justify-between">
                            <span className="text-gray-500">销售价格:</span>
                            {(!supply.specs.includes('basisConfig')) && (
                                <PriceDisplay supply={supply} />
                            )}
                        </div>
                        {supply.specs.includes('basisConfig') && <PriceDisplay supply={supply} />}
                    </div>

                    <div className="flex justify-between text-sm">
                        <span className="text-gray-500">发票类型:</span>
                        <span className="font-medium">{supply.invoiceType || "-"}</span>
                    </div>
                     <div className="flex justify-between text-sm">
                        <span className="text-gray-500">交货方式:</span>
                        <span className="font-medium">{supply.deliveryMethod || "-"}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-500">发货地:</span>
                        <span className="font-medium">{supply.originLocation}</span>
                    </div>
                     <div className="flex justify-between text-sm">
                        <span className="text-gray-500">发货日期:</span>
                        <span className="font-medium">
                            {supply.deliveryDateStart ? format(new Date(supply.deliveryDateStart), "MM.dd") : "即期"} 
                            - 
                            {supply.deliveryDateEnd ? format(new Date(supply.deliveryDateEnd), "MM.dd") : "长期"}
                        </span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-500">信息有效期:</span>
                        <span className="font-medium">{format(new Date(supply.validUntil), "MM-dd HH:mm")}</span>
                    </div>
                  </div>
              </div>

              {/* Part 3: Actions & Rating */}
              <div className="mt-5 pt-4 border-t border-gray-200">
                <div className="flex justify-between items-center mb-3">
                   <div className="flex items-center bg-yellow-50 px-2 py-1 rounded">
                      <Star className="h-4 w-4 text-yellow-400 fill-current" />
                      <span className="ml-1 text-sm font-medium text-yellow-700">信誉 {supply.user.rating}</span>
                   </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <Link 
                        href={`/dashboard/companies/${supply.user.id}`}
                        className="flex justify-center items-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none"
                    >
                        查看详情
                    </Link>
                    <a 
                        href={`tel:${supply.user.phone}`}
                        className="flex justify-center items-center px-3 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none"
                    >
                        <Phone className="h-4 w-4 mr-2" />
                        联系对方
                    </a>
                </div>
              </div>
            </div>
          </div>
        ))}

        {supplies.length === 0 && (
          <div className="col-span-3 text-center py-12 text-gray-500">
            暂无相关供应信息
          </div>
        )}
      </div>
    </div>
  )
}