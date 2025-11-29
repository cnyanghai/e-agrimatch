import { getSession } from "@/lib/session"
import { db } from "@/lib/db"
import { SettingsForm } from "@/components/settings-form"

export default async function SettingsPage() {
  const session = await getSession()
  if (!session) return null

  const user = await db.user.findUnique({
    where: { id: session.userId },
  })

  if (!user) return <div>User not found</div>

  return (
    <div className="max-w-3xl mx-auto py-8">
      <h1 className="text-2xl font-bold mb-6">个人设置</h1>
      <div className="bg-white shadow overflow-hidden sm:rounded-lg px-4 py-5 sm:p-6">
        <SettingsForm user={user} />
      </div>
    </div>
  )
}
