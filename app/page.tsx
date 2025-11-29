import Link from "next/link"
import { getSession } from "@/lib/session"
import { redirect } from "next/navigation"

export default async function Home() {
  const session = await getSession()
  if (session) {
    redirect("/dashboard")
  }

  return (
    <div className="bg-white min-h-screen flex flex-col">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="text-2xl font-bold text-green-600">AgriMatch 农配通</div>
          <div>
            <Link href="/login" className="text-gray-500 hover:text-gray-900 font-medium px-4">登录</Link>
            <Link href="/register" className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-500 font-medium">注册</Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <div className="relative isolate px-6 pt-14 lg:px-8">
          <div className="mx-auto max-w-2xl py-32 sm:py-48 lg:py-56 text-center">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-6xl">
              饲料采购与供应<br />一站式交易平台
            </h1>
            <p className="mt-6 text-lg leading-8 text-gray-600">
              利用运距、期货基差等行业要素，实现“到厂价”最优匹配，简化交易流程，构建可信赖的交易生态。
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <Link href="/register" className="rounded-md bg-green-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-green-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600">
                立即加入
              </Link>
              <Link href="/login" className="text-sm font-semibold leading-6 text-gray-900">
                已有账号 <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
