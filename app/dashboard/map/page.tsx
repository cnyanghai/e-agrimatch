import { getSession } from "@/lib/session"
import { db } from "@/lib/db"
import MapWrapper from "@/components/map-wrapper"

export default async function MapPage() {
  const session = await getSession()
  if (!session) return null

  const role = session.role

  // Fetch both Supplies and Demands
  const supplies = await db.supply.findMany({
    where: {
      isActive: true,
      validUntil: { gt: new Date() },
    },
    include: {
      user: {
        select: { 
            companyName: true,
            address: true 
        }
      }
    }
  })

  const demands = await db.demand.findMany({
    where: {
      isActive: true,
      validUntil: { gt: new Date() },
    },
    include: {
      user: {
        select: { 
            companyName: true,
            address: true 
        }
      }
    }
  })

  // Combine and tag them
  const items = [
    ...supplies.map(s => ({ ...s, type: 'supply' })),
    ...demands.map(d => ({ ...d, type: 'demand' }))
  ]

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">全域地图</h1>
      <p className="mb-4 text-gray-600">
        查看市场上的所有采购需求与供应货源
      </p>
      <MapWrapper items={items} role={role} />
    </div>
  )
}
