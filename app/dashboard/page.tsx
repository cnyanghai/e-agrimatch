import { getSession } from "@/lib/session"
import { db } from "@/lib/db"
import { 
  TrendingUp, 
  FileText, 
  Award, 
  ArrowUpRight, 
  ArrowRight,
  Package,
  Activity
} from "lucide-react"
import Link from "next/link"

export default async function DashboardPage() {
  const session = await getSession()
  if (!session) return null

  const isBuyer = session.role === "BUYER"
  
  // Fetch real counts
  const activeListingsCount = isBuyer 
    ? await db.demand.count({ where: { userId: session.userId, isActive: true } })
    : await db.supply.count({ where: { userId: session.userId, isActive: true } })

  const pendingContractsCount = await db.contract.count({
    where: {
      OR: [
        { buyerId: session.userId },
        { sellerId: session.userId }
      ],
      status: "PENDING"
    }
  })

  const user = await db.user.findUnique({
    where: { id: session.userId },
    select: { points: true, rating: true, companyName: true }
  })

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight">工作台总览</h1>
            <p className="mt-1 text-gray-500">
                欢迎回来，{user?.companyName}。这是今天的交易动态。
            </p>
        </div>
        <div className="flex space-x-3">
            <Link 
                href={isBuyer ? "/dashboard/demands/create" : "/dashboard/supplies/create"}
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-all duration-200 hover:shadow-md"
            >
                <ArrowUpRight className="-ml-1 mr-2 h-5 w-5" />
                {isBuyer ? "发布新需求" : "发布新供应"}
            </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-white overflow-hidden rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-200 group">
          <div className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 p-3 rounded-lg bg-blue-50 group-hover:bg-blue-100 transition-colors">
                <Package className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    {isBuyer ? "活跃需求" : "活跃供应"}
                  </dt>
                  <dd>
                    <div className="text-2xl font-bold text-gray-900">{activeListingsCount}</div>
                  </dd>
                </dl>
              </div>
            </div>
          </div>
          <div className="bg-gray-50 px-6 py-3 border-t border-gray-100">
            <Link href={isBuyer ? "/dashboard/demands" : "/dashboard/supplies"} className="text-sm font-medium text-blue-600 hover:text-blue-500 flex items-center">
              查看详情 <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="bg-white overflow-hidden rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-200 group">
          <div className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 p-3 rounded-lg bg-purple-50 group-hover:bg-purple-100 transition-colors">
                <FileText className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    待处理合同
                  </dt>
                  <dd>
                    <div className="text-2xl font-bold text-gray-900">{pendingContractsCount}</div>
                  </dd>
                </dl>
              </div>
            </div>
          </div>
          <div className="bg-gray-50 px-6 py-3 border-t border-gray-100">
            <Link href="/dashboard/contracts" className="text-sm font-medium text-purple-600 hover:text-purple-500 flex items-center">
              去处理 <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="bg-white overflow-hidden rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-200 group">
          <div className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 p-3 rounded-lg bg-yellow-50 group-hover:bg-yellow-100 transition-colors">
                <Award className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    采赢分
                  </dt>
                  <dd>
                    <div className="text-2xl font-bold text-gray-900">{user?.points || 0}</div>
                  </dd>
                </dl>
              </div>
            </div>
          </div>
          <div className="bg-gray-50 px-6 py-3 border-t border-gray-100">
            <span className="text-sm font-medium text-yellow-600">
                信誉等级: Lv.{(user?.points || 0) > 100 ? "2" : "1"}
            </span>
          </div>
        </div>

        <div className="bg-white overflow-hidden rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-200 group">
          <div className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 p-3 rounded-lg bg-green-50 group-hover:bg-green-100 transition-colors">
                <Activity className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    平台指数
                  </dt>
                  <dd>
                    <div className="text-2xl font-bold text-gray-900">High</div>
                  </dd>
                </dl>
              </div>
            </div>
          </div>
          <div className="bg-gray-50 px-6 py-3 border-t border-gray-100">
            <span className="text-sm font-medium text-green-600">
                今日市场活跃
            </span>
          </div>
        </div>
      </div>

      {/* Quick Actions / Promo Area */}
      <div className="rounded-2xl bg-gradient-to-r from-green-600 to-teal-600 shadow-lg overflow-hidden">
        <div className="px-8 py-12 text-center sm:text-left sm:flex sm:items-center sm:justify-between">
            <div>
                <h2 className="text-3xl font-extrabold text-white sm:text-4xl">
                    <span className="block">寻找更优质的{isBuyer ? "货源" : "订单"}？</span>
                </h2>
                <p className="mt-4 text-lg leading-6 text-green-100 max-w-2xl">
                    AgriMatch 大数据匹配系统助您快速达成交易，现在就去{isBuyer ? "市场看看" : "寻找买家"}吧。
                </p>
            </div>
            <div className="mt-8 sm:mt-0 sm:flex-shrink-0">
                <Link
                    href={isBuyer ? "/dashboard/suppliers" : "/dashboard/buyers"}
                    className="inline-flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-green-600 bg-white hover:bg-gray-50 md:py-4 md:text-lg shadow-xl transition-transform active:scale-95"
                >
                    立即前往
                </Link>
            </div>
        </div>
      </div>
    </div>
  )
}
