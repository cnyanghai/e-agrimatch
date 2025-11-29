import { db } from "@/lib/db"
import { getSession } from "@/lib/session"
import { signContract } from "@/app/actions/trading"
import { SubmitButton } from "@/components/submit-button"
import { PRODUCT_TYPE_LABELS } from "@/lib/constants"
import { format } from "date-fns"
import { MapPin, User, Phone, Star, FileText, Truck, Calendar, CreditCard } from "lucide-react"
import Link from "next/link"

// Define allowed keys for each product type
const ALLOWED_SPECS_BY_TYPE: Record<string, string[]> = {
    "CORN": ['bulkDensity', 'moisture', 'vomitoxin', 'mildew'],
    "SOYBEAN_MEAL": ['protein', 'brand', 'packaging'],
    "DDGS": [],
    "SOYBEAN_OIL": [],
    "OTHER": []
}

const SpecsDisplay = ({ specsStr, productType }: { specsStr: string, productType: string }) => {
    let specs: any = {};
    try {
        specs = JSON.parse(specsStr);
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

    const translateValue = (key: string, value: string) => {
        if (key === 'packaging') {
            if (value === 'BULK') return '散装';
            if (value === 'BAG') return '袋装';
        }
        return value;
    }

    const allowedKeys = ALLOWED_SPECS_BY_TYPE[productType] || []
    
    const validKeys = Object.keys(specs).filter(k => {
        const isAllowed = allowedKeys.length === 0 || allowedKeys.includes(k)
        return isAllowed && k !== 'basisConfig' && typeof specs[k] !== 'object'
    })

    if (validKeys.length === 0) return null;

    return (
        <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-gray-500 bg-gray-50 p-3 rounded-md border border-gray-100">
            {validKeys.map(key => (
                <div key={key} className="flex justify-between">
                    <span>{getSpecLabel(key)}:</span>
                    <span className="text-gray-900 font-medium">{translateValue(key, String(specs[key]))}</span>
                </div>
            ))}
        </div>
    )
}

const PriceDisplay = ({ priceMode, price, basis, specsStr }: { priceMode: string, price: number, basis?: number, specsStr: string }) => {
    let specs: any = {};
    try {
        specs = JSON.parse(specsStr);
    } catch (e) {}

    if (priceMode === "BASIS" && specs.basisConfig) {
        return (
            <div className="flex flex-col space-y-1 mt-1 bg-blue-50 p-2 rounded border border-blue-100">
                {specs.basisConfig.map((config: any, idx: number) => (
                    <div key={idx} className="text-xs flex justify-between">
                        <span className="font-medium text-gray-700">{config.contractName}:</span> 
                        <span>
                            <span className="text-gray-500">{config.contractPrice} + {config.basis} =</span>
                            <span className="font-bold text-red-600 ml-1">{config.calculatedPrice}</span>
                        </span>
                    </div>
                ))}
            </div>
        )
    }

    return (
        <span className="font-bold text-red-600 text-lg">
            {priceMode === "FIXED" ? `¥${price}` : `基差 ${basis && basis >= 0 ? '+' : ''}${basis}`}
        </span>
    )
}

export default async function ContractDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession()
  const { id } = await params
  
  const contract = await db.contract.findUnique({
    where: { id },
    include: {
      buyer: true,
      seller: true,
      supply: true,
      demand: true,
    }
  })

  if (!contract) return <div className="p-8 text-center text-gray-500">Contract not found</div>

  const isBuyer = session?.userId === contract.buyerId
  const counterparty = isBuyer ? contract.seller : contract.buyer
  
  // Source listing (Supply or Demand)
  // If contract was created from a Supply, `contract.supply` exists.
  // If created from a Demand, `contract.demand` exists.
  const listingItem = contract.supply || contract.demand
  
  // Fallback values if listing is missing (shouldn't happen normally)
  const productType = listingItem?.productType || "OTHER"
  const specsStr = listingItem?.specs || "{}"
  const invoiceType = listingItem?.invoiceType || "-"
  const deliveryMethod = listingItem?.deliveryMethod || "-"
  const deliveryLocation = contract.supply ? contract.supply.originLocation : (contract.demand ? contract.demand.deliveryLocation : "-")
  const dateStart = listingItem?.deliveryDateStart
  const dateEnd = listingItem?.deliveryDateEnd

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* 1. Top Section: Company Info (Counterparty) */}
      <div className="bg-white shadow-sm rounded-xl border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <User className="h-5 w-5 text-blue-500" />
                {isBuyer ? "供应商信息" : "采购商信息"}
            </h3>
            <div className="flex items-center bg-yellow-50 px-3 py-1 rounded-full border border-yellow-100">
                <Star className="h-4 w-4 text-yellow-400 fill-current" />
                <span className="ml-1.5 text-sm font-bold text-yellow-700">{counterparty.rating}</span>
            </div>
        </div>
        <div className="p-6">
            <div className="flex items-start justify-between">
                <div className="space-y-3">
                    <Link href={`/dashboard/companies/${counterparty.id}`} className="group">
                        <h2 className="text-2xl font-bold text-gray-900 group-hover:text-green-600 transition-colors">
                            {counterparty.companyName}
                        </h2>
                    </Link>
                    
                    <div className="flex flex-col space-y-2 text-sm text-gray-600">
                        <div className="flex items-center">
                            <MapPin className="h-4 w-4 mr-2 text-gray-400" />
                            {counterparty.address || "地址未填写"}
                        </div>
                        <div className="flex items-center">
                            <User className="h-4 w-4 mr-2 text-gray-400" />
                            {counterparty.contactName}
                        </div>
                    </div>
                </div>
                <div className="flex flex-col gap-2">
                    <a 
                        href={`tel:${counterparty.phone}`}
                        className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 shadow-sm transition-colors"
                    >
                        <Phone className="h-4 w-4 mr-2" />
                        联系对方
                    </a>
                    <Link 
                        href={`/dashboard/companies/${counterparty.id}`}
                        className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 shadow-sm transition-colors"
                    >
                        查看详情
                    </Link>
                </div>
            </div>
            {counterparty.intro && (
                <div className="mt-4 pt-4 border-t border-gray-100">
                    <p className="text-sm text-gray-500 line-clamp-2">
                        {counterparty.intro}
                    </p>
                </div>
            )}
        </div>
      </div>

      {/* 2. Middle Section: Product Details */}
      <div className="bg-white shadow-sm rounded-xl border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <FileText className="h-5 w-5 text-green-500" />
                产品详情
            </h3>
        </div>
        <div className="p-6 space-y-6">
            <div className="flex justify-between items-start">
                <div>
                    <h4 className="text-xl font-bold text-gray-900">
                        {PRODUCT_TYPE_LABELS[contract.productName] || contract.productName}
                    </h4>
                    <span className="mt-1 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        {PRODUCT_TYPE_LABELS[productType] || productType}
                    </span>
                </div>
                <div className="text-right">
                    <p className="text-sm text-gray-500 mb-1">成交价格</p>
                    <PriceDisplay 
                        priceMode={listingItem?.priceMode || "FIXED"}
                        price={contract.price} 
                        basis={listingItem?.basis || undefined}
                        specsStr={specsStr} 
                    />
                </div>
            </div>

            <SpecsDisplay specsStr={specsStr} productType={productType} />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <span className="text-sm text-gray-500 flex items-center">
                            <CreditCard className="h-4 w-4 mr-2" /> 发票类型
                        </span>
                        <span className="text-sm font-medium text-gray-900">{invoiceType}</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <span className="text-sm text-gray-500 flex items-center">
                            <Truck className="h-4 w-4 mr-2" /> 交货方式
                        </span>
                        <span className="text-sm font-medium text-gray-900">{deliveryMethod}</span>
                    </div>
                </div>
                <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <span className="text-sm text-gray-500 flex items-center">
                            <MapPin className="h-4 w-4 mr-2" /> {contract.supply ? "发货地" : "收货地"}
                        </span>
                        <span className="text-sm font-medium text-gray-900">{deliveryLocation}</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <span className="text-sm text-gray-500 flex items-center">
                            <Calendar className="h-4 w-4 mr-2" /> 交货日期
                        </span>
                        <span className="text-sm font-medium text-gray-900">
                            {dateStart ? format(new Date(dateStart), "MM.dd") : "即期"} 
                            - 
                            {dateEnd ? format(new Date(dateEnd), "MM.dd") : "长期"}
                        </span>
                    </div>
                </div>
            </div>
        </div>
      </div>

      {/* 3. Bottom Section: Contract Terms & Actions */}
      <div className="bg-white shadow-sm rounded-xl border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
            <h3 className="text-lg font-semibold text-gray-900">合同条款</h3>
            <div className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                contract.status === "COMPLETED" ? "bg-green-100 text-green-800 border-green-200" : 
                contract.status === "PENDING" ? "bg-yellow-100 text-yellow-800 border-yellow-200" : 
                "bg-gray-100 text-gray-800 border-gray-200"
            }`}>
                {contract.status === "PENDING" ? "待签署" : contract.status}
            </div>
        </div>
        <div className="p-6">
            <div className="bg-yellow-50 border border-yellow-100 rounded-lg p-4 mb-6">
                <div className="flex justify-between items-center text-sm">
                    <span className="text-yellow-800">合同编号</span>
                    <span className="font-mono font-medium text-yellow-900">{contract.contractNo}</span>
                </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-end gap-4 pt-4">
                <div className="text-left">
                    <p className="text-sm text-gray-500">成交数量</p>
                    <p className="text-2xl font-bold text-gray-900">{contract.quantity} <span className="text-sm font-normal text-gray-500">吨</span></p>
                </div>
                <div className="text-right">
                    <p className="text-sm text-gray-500">合同总金额</p>
                    <p className="text-3xl font-bold text-green-600">¥{contract.totalAmount.toLocaleString()}</p>
                </div>
            </div>

            {contract.status === "PENDING" && (
                <div className="mt-8 pt-6 border-t border-gray-100 flex justify-end">
                     <form action={signContract.bind(null, contract.id)} className="w-full sm:w-auto">
                        <SubmitButton className="w-full sm:w-auto px-8 py-3 text-lg shadow-lg hover:shadow-xl transition-all">
                            确认签署合同
                        </SubmitButton>
                     </form>
                </div>
            )}
        </div>
      </div>
    </div>
  )
}
