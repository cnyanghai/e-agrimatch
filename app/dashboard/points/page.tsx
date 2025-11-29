import { db } from "@/lib/db"
import { getSession } from "@/lib/session"
import { redirect } from "next/navigation"
import Link from "next/link"
import { format } from "date-fns"
import { Coins, CreditCard, ArrowRight, Gift, History } from "lucide-react"
import { SubmitButton } from "@/components/submit-button"
import { rechargePoints, redeemPoints } from "@/app/actions/points"

export default async function PointsPage() {
  const session = await getSession()
  if (!session) redirect("/login")

  const user = await db.user.findUnique({
    where: { id: session.userId },
    select: { points: true, role: true, pointsTransactions: { orderBy: { createdAt: "desc" }, take: 20 } }
  })

  if (!user) return null

  const isBuyer = user.role === "BUYER"

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                我的采赢分 (B分)
                <Link href="/dashboard/points/rules" className="text-xs font-normal text-blue-600 hover:underline bg-blue-50 px-2 py-1 rounded-full">
                    查看规则
                </Link>
            </h1>
            <p className="mt-1 text-sm text-gray-500">
                {isBuyer ? "参与商务互动，兑换超值好礼" : "精准商务激励，高效触达采购"}
            </p>
        </div>
      </div>

      {/* Balance Card */}
      <div className="bg-gradient-to-r from-amber-500 to-orange-600 rounded-2xl shadow-lg p-8 text-white flex flex-col md:flex-row justify-between items-center">
        <div>
            <p className="text-amber-100 text-sm font-medium mb-1">当前可用积分</p>
            <div className="text-5xl font-bold tracking-tight flex items-baseline gap-2">
                {user.points}
                <span className="text-lg font-normal text-amber-100">分</span>
            </div>
            <p className="mt-2 text-amber-100 text-sm opacity-90">
                ≈ 价值 {user.points} 元人民币
            </p>
        </div>
        <div className="mt-6 md:mt-0">
            {isBuyer ? (
                <div className="bg-white/20 backdrop-blur-sm p-4 rounded-xl border border-white/30">
                    <h3 className="font-bold mb-2 flex items-center gap-2">
                        <Gift className="h-4 w-4" /> 兑换京东E卡
                    </h3>
                    <form action={async (formData) => {
                        "use server"
                        const amount = parseInt(formData.get("amount") as string)
                        await redeemPoints(amount)
                    }} className="flex gap-2">
                        <input 
                            type="number" 
                            name="amount" 
                            placeholder="输入积分" 
                            className="w-24 px-2 py-1 rounded text-gray-900 text-sm border-none focus:ring-2 focus:ring-amber-300"
                            min="50"
                        />
                        <SubmitButton className="bg-white text-orange-600 hover:bg-amber-50 border-none text-sm px-3 py-1 h-auto">
                            立即兑换
                        </SubmitButton>
                    </form>
                    <p className="text-xs mt-2 text-amber-100">50积分起兑，T+1 到账</p>
                </div>
            ) : (
                <div className="bg-white/20 backdrop-blur-sm p-4 rounded-xl border border-white/30">
                    <h3 className="font-bold mb-2 flex items-center gap-2">
                        <CreditCard className="h-4 w-4" /> 充值积分
                    </h3>
                    <form action={async (formData) => {
                        "use server"
                        const amount = parseInt(formData.get("amount") as string)
                        await rechargePoints(amount)
                    }} className="flex gap-2">
                        <div className="relative">
                            <span className="absolute left-2 top-1 text-gray-500 text-sm">¥</span>
                            <input 
                                type="number" 
                                name="amount" 
                                placeholder="金额" 
                                className="w-28 pl-5 pr-2 py-1 rounded text-gray-900 text-sm border-none focus:ring-2 focus:ring-amber-300"
                                min="100"
                                step="100"
                            />
                        </div>
                        <SubmitButton className="bg-white text-orange-600 hover:bg-amber-50 border-none text-sm px-3 py-1 h-auto">
                            充值
                        </SubmitButton>
                    </form>
                    <p className="text-xs mt-2 text-amber-100">100元起充，10元=8分 (含税费)</p>
                </div>
            )}
        </div>
      </div>

      {/* Transactions */}
      <div className="bg-white shadow-sm rounded-xl border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <History className="h-4 w-4 text-gray-500" />
                积分明细
            </h3>
        </div>
        <ul className="divide-y divide-gray-100">
            {user.pointsTransactions.length === 0 ? (
                <li className="p-8 text-center text-gray-500 text-sm">暂无积分记录</li>
            ) : (
                user.pointsTransactions.map((tx) => (
                    <li key={tx.id} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                        <div className="flex justify-between items-center">
                            <div>
                                <p className="text-sm font-medium text-gray-900">
                                    {tx.description || tx.type}
                                </p>
                                <p className="text-xs text-gray-500 mt-1">
                                    {format(new Date(tx.createdAt), "yyyy-MM-dd HH:mm")}
                                    {tx.status === "PENDING" && <span className="ml-2 text-yellow-600 bg-yellow-50 px-1 rounded">审核中</span>}
                                </p>
                            </div>
                            <div className={`text-lg font-bold ${tx.amount > 0 ? "text-green-600" : "text-gray-900"}`}>
                                {tx.amount > 0 ? "+" : ""}{tx.amount}
                            </div>
                        </div>
                    </li>
                ))
            )}
        </ul>
      </div>
    </div>
  )
}

