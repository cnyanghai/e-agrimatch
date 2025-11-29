import { db } from "@/lib/db"
import { getSession } from "@/lib/session"
import Link from "next/link"
import { format } from "date-fns"

export default async function ContractsPage() {
  const session = await getSession()
  if (!session) return null

  const contracts = await db.contract.findMany({
    where: {
      OR: [
        { buyerId: session.userId },
        { sellerId: session.userId },
      ]
    },
    include: {
      buyer: { select: { companyName: true } },
      seller: { select: { companyName: true } },
    },
    orderBy: { createdAt: "desc" },
  })

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">合同管理</h1>
      
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <ul role="list" className="divide-y divide-gray-200">
          {contracts.map((contract) => (
            <li key={contract.id}>
              <Link href={`/dashboard/contracts/${contract.id}`} className="block hover:bg-gray-50">
                <div className="px-4 py-4 sm:px-6">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-green-600 truncate">
                      {contract.contractNo} - {contract.productName}
                    </p>
                    <div className="ml-2 flex-shrink-0 flex">
                      <p className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        contract.status === "COMPLETED" ? "bg-green-100 text-green-800" : 
                        contract.status === "PENDING" ? "bg-yellow-100 text-yellow-800" : "bg-gray-100 text-gray-800"
                      }`}>
                        {contract.status}
                      </p>
                    </div>
                  </div>
                  <div className="mt-2 sm:flex sm:justify-between">
                    <div className="sm:flex">
                      <p className="flex items-center text-sm text-gray-500">
                        {session.userId === contract.buyerId ? `供应商: ${contract.seller.companyName}` : `采购商: ${contract.buyer.companyName}`}
                      </p>
                    </div>
                    <div className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0">
                      <p>
                        签订于 {format(new Date(contract.createdAt), "yyyy-MM-dd")}
                      </p>
                    </div>
                  </div>
                </div>
              </Link>
            </li>
          ))}
          {contracts.length === 0 && (
            <li className="px-4 py-4 sm:px-6 text-center text-gray-500">暂无合同</li>
          )}
        </ul>
      </div>
    </div>
  )
}


