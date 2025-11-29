import { db } from "@/lib/db"
import { notFound } from "next/navigation"
import { MapPin, Phone, User as UserIcon, Star, Gift } from "lucide-react"
import { getSession } from "@/lib/session"
import { SubmitButton } from "@/components/submit-button"
import { sendIncentive } from "@/app/actions/points"

export default async function CompanyProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await getSession()

  const company = await db.user.findUnique({
    where: { id },
    select: {
      id: true,
      companyName: true,
      intro: true,
      address: true,
      contactName: true,
      phone: true,
      rating: true,
      role: true,
      createdAt: true,
    }
  })

  if (!company) return notFound()

  const isSupplierViewingBuyer = session?.role === "SUPPLIER" && company.role === "BUYER"

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <div className="px-4 py-5 sm:px-6 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
            <div>
                <h3 className="text-2xl font-bold leading-6 text-gray-900">
                    {company.companyName}
                </h3>
                <p className="mt-1 max-w-2xl text-sm text-gray-500">
                    {company.role === "BUYER" ? "采购商" : "供应商"}
                </p>
            </div>
            <div className="flex items-center bg-yellow-50 px-3 py-1 rounded-full border border-yellow-200">
                <Star className="h-5 w-5 text-yellow-400 fill-current" />
                <span className="ml-2 text-lg font-bold text-yellow-700">{company.rating}</span>
            </div>
        </div>
        <div className="border-t border-gray-200 px-4 py-5 sm:px-6">
          <dl className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2">
            <div className="sm:col-span-1">
              <dt className="text-sm font-medium text-gray-500 flex items-center">
                <UserIcon className="h-4 w-4 mr-2" />
                联系人
              </dt>
              <dd className="mt-1 text-sm text-gray-900">{company.contactName}</dd>
            </div>
            <div className="sm:col-span-1">
              <dt className="text-sm font-medium text-gray-500 flex items-center">
                <Phone className="h-4 w-4 mr-2" />
                联系电话
              </dt>
              <dd className="mt-1 text-sm text-gray-900">{company.phone}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-sm font-medium text-gray-500 flex items-center">
                <MapPin className="h-4 w-4 mr-2" />
                公司地址
              </dt>
              <dd className="mt-1 text-sm text-gray-900">{company.address || "未填写"}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-sm font-medium text-gray-500">
                公司简介
              </dt>
              <dd className="mt-1 text-sm text-gray-900 border p-4 rounded-md bg-gray-50 min-h-[100px]">
                {company.intro || "暂无简介"}
              </dd>
            </div>
            <div className="sm:col-span-1">
              <dt className="text-sm font-medium text-gray-500">
                注册时间
              </dt>
              <dd className="mt-1 text-sm text-gray-900">
                {company.createdAt.toLocaleDateString()}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Incentive Section for Supplier -> Buyer */}
      {isSupplierViewingBuyer && (
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-orange-100 rounded-xl p-6 shadow-sm">
            <div className="flex items-start gap-4">
                <div className="p-3 bg-orange-100 rounded-full">
                    <Gift className="h-6 w-6 text-orange-600" />
                </div>
                <div className="flex-1">
                    <h3 className="text-lg font-bold text-gray-900">发放调研津贴 (商务答谢)</h3>
                    <p className="text-sm text-gray-600 mt-1">
                        向该采购经理赠送采赢分，以感谢其关注或回复。这将有助于建立长期良好的合作关系。
                    </p>
                    
                    <form action={async (formData) => {
                        "use server"
                        const amount = parseInt(formData.get("amount") as string)
                        const reason = formData.get("reason") as string
                        await sendIncentive(company.id, amount, reason)
                    }} className="mt-4 flex flex-col sm:flex-row gap-3 items-end">
                        <div className="w-full sm:w-auto">
                            <label className="block text-xs font-medium text-gray-700 mb-1">赠送原因</label>
                            <select name="reason" className="block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 sm:text-sm border px-3 py-2">
                                <option value="首单见面礼">首单见面礼 (50分)</option>
                                <option value="询价回复/调研">询价回复/调研 (100分)</option>
                                <option value="样品试用反馈">样品试用反馈 (200分)</option>
                                <option value="商务答谢">商务答谢 (自定义)</option>
                            </select>
                        </div>
                        <div className="w-full sm:w-24">
                            <label className="block text-xs font-medium text-gray-700 mb-1">积分数量</label>
                            <input type="number" name="amount" defaultValue="50" className="block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 sm:text-sm border px-3 py-2" />
                        </div>
                        <SubmitButton className="w-full sm:w-auto bg-orange-600 hover:bg-orange-700 text-white">
                            确认赠送
                        </SubmitButton>
                    </form>
                </div>
            </div>
        </div>
      )}
    </div>
  )
}
