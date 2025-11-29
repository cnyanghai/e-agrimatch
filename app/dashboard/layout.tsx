import { getSession } from "@/lib/session"
import Link from "next/link"
import { redirect } from "next/navigation"
import { LogOut, LayoutDashboard, Truck, ShoppingCart, Map, FileText, Settings, User, Menu, Coins } from "lucide-react"
import { logout } from "@/app/actions/auth"
import { FuturesTicker } from "@/components/futures-ticker"
import { db } from "@/lib/db"

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession()
  if (!session) redirect("/login")

  const isBuyer = session.role === "BUYER"
  
  // Fetch user details for the sidebar profile
  const user = await db.user.findUnique({
    where: { id: session.userId },
    select: { companyName: true, contactName: true, role: true }
  })

  return (
    <div className="min-h-screen bg-gray-50 flex font-sans text-gray-900">
      {/* Sidebar */}
      <aside className="w-72 bg-slate-900 text-white hidden md:flex flex-col shadow-xl z-10 transition-all duration-300 ease-in-out">
        <div className="h-20 flex items-center px-8 border-b border-slate-800 bg-slate-950">
            <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-green-500 flex items-center justify-center">
                    <span className="font-bold text-white text-lg">A</span>
                </div>
                <span className="text-xl font-bold tracking-tight text-white">AgriMatch <span className="text-green-500 text-sm font-normal">农配通</span></span>
            </div>
        </div>
        
        <div className="p-6 border-b border-slate-800">
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-400 to-blue-500 flex items-center justify-center text-white font-bold text-lg shadow-lg">
                    {user?.contactName?.[0] || "U"}
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{user?.companyName || "未设置公司"}</p>
                    <p className="text-xs text-slate-400 truncate">{user?.contactName || "未设置联系人"}</p>
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-800 text-green-400 mt-1 border border-slate-700">
                        {isBuyer ? "采购方工作台" : "供应方工作台"}
                    </span>
                </div>
            </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          <p className="px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">主菜单</p>
          
          <Link href="/dashboard" className="group flex items-center px-4 py-3 text-sm font-medium rounded-xl text-slate-300 hover:bg-slate-800 hover:text-white transition-all duration-200 hover:shadow-md hover:translate-x-1">
            <LayoutDashboard className="mr-3 h-5 w-5 text-slate-400 group-hover:text-green-400 transition-colors" />
            总览
          </Link>

          {isBuyer ? (
            <>
              <Link href="/dashboard/demands" className="group flex items-center px-4 py-3 text-sm font-medium rounded-xl text-slate-300 hover:bg-slate-800 hover:text-white transition-all duration-200 hover:shadow-md hover:translate-x-1">
                <ShoppingCart className="mr-3 h-5 w-5 text-slate-400 group-hover:text-green-400 transition-colors" />
                我的采购需求
              </Link>
              <Link href="/dashboard/suppliers" className="group flex items-center px-4 py-3 text-sm font-medium rounded-xl text-slate-300 hover:bg-slate-800 hover:text-white transition-all duration-200 hover:shadow-md hover:translate-x-1">
                <Truck className="mr-3 h-5 w-5 text-slate-400 group-hover:text-green-400 transition-colors" />
                找货源 (供应商)
              </Link>
            </>
          ) : (
            <>
              <Link href="/dashboard/supplies" className="group flex items-center px-4 py-3 text-sm font-medium rounded-xl text-slate-300 hover:bg-slate-800 hover:text-white transition-all duration-200 hover:shadow-md hover:translate-x-1">
                <Truck className="mr-3 h-5 w-5 text-slate-400 group-hover:text-green-400 transition-colors" />
                我的供应发布
              </Link>
              <Link href="/dashboard/buyers" className="group flex items-center px-4 py-3 text-sm font-medium rounded-xl text-slate-300 hover:bg-slate-800 hover:text-white transition-all duration-200 hover:shadow-md hover:translate-x-1">
                <ShoppingCart className="mr-3 h-5 w-5 text-slate-400 group-hover:text-green-400 transition-colors" />
                找订单 (采购商)
              </Link>
            </>
          )}

          <Link href="/dashboard/map" className="group flex items-center px-4 py-3 text-sm font-medium rounded-xl text-slate-300 hover:bg-slate-800 hover:text-white transition-all duration-200 hover:shadow-md hover:translate-x-1">
            <Map className="mr-3 h-5 w-5 text-slate-400 group-hover:text-green-400 transition-colors" />
            全域地图
          </Link>

          <Link href="/dashboard/contracts" className="group flex items-center px-4 py-3 text-sm font-medium rounded-xl text-slate-300 hover:bg-slate-800 hover:text-white transition-all duration-200 hover:shadow-md hover:translate-x-1">
            <FileText className="mr-3 h-5 w-5 text-slate-400 group-hover:text-green-400 transition-colors" />
            合同管理
          </Link>

          <Link href="/dashboard/points" className="group flex items-center px-4 py-3 text-sm font-medium rounded-xl text-slate-300 hover:bg-slate-800 hover:text-white transition-all duration-200 hover:shadow-md hover:translate-x-1">
            <Coins className="mr-3 h-5 w-5 text-slate-400 group-hover:text-green-400 transition-colors" />
            积分钱包
          </Link>
          
          <div className="my-4 border-t border-slate-800 mx-4"></div>
          <p className="px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">系统</p>

          <Link href="/dashboard/settings" className="group flex items-center px-4 py-3 text-sm font-medium rounded-xl text-slate-300 hover:bg-slate-800 hover:text-white transition-all duration-200 hover:shadow-md hover:translate-x-1">
            <Settings className="mr-3 h-5 w-5 text-slate-400 group-hover:text-green-400 transition-colors" />
            账户设置
          </Link>
        </nav>

        <div className="p-4 border-t border-slate-800 bg-slate-950">
          <form action={logout}>
            <button type="submit" className="flex w-full items-center px-4 py-3 text-sm font-medium text-red-400 hover:bg-slate-900 hover:text-red-300 rounded-xl transition-colors duration-200">
              <LogOut className="mr-3 h-5 w-5" />
              退出登录
            </button>
          </form>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto flex flex-col bg-gray-50/50">
        {/* Top Bar (Mobile Header & Ticker) */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-20">
            <div className="flex items-center justify-between px-6 py-3 md:hidden">
                <span className="text-lg font-bold text-gray-900">AgriMatch</span>
                <button className="text-gray-500 hover:text-gray-700">
                    <Menu className="h-6 w-6" />
                </button>
            </div>
            <FuturesTicker />
        </header>

        <div className="py-8 px-8 max-w-7xl mx-auto w-full flex-1 flex flex-col">
          {children}
        </div>
      </main>
    </div>
  )
}
