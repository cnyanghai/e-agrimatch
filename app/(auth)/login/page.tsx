"use client"

import { useActionState } from "react"
import { login } from "@/app/actions/auth"
import { SubmitButton } from "@/components/submit-button"
import Link from "next/link"

export default function LoginPage() {
  const [state, formAction] = useActionState(login, null)

  return (
    <div>
      <div className="text-center">
        <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-gray-900">
          登录农配通
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          还没有账号？{" "}
          <Link href="/register" className="font-medium text-green-600 hover:text-green-500">
            立即注册
          </Link>
        </p>
      </div>

      <div className="mt-8">
        <form action={formAction} className="space-y-6">
          {state?.error && (
            <div className="rounded-md bg-red-50 p-4">
              <div className="flex">
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">{state.error}</h3>
                </div>
              </div>
            </div>
          )}

          <div>
            <label htmlFor="identifier" className="block text-sm font-medium leading-6 text-gray-900">
              手机号 / 邮箱
            </label>
            <div className="mt-2">
              <input
                id="identifier"
                name="identifier"
                type="text"
                required
                className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-green-600 sm:text-sm sm:leading-6 px-3"
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium leading-6 text-gray-900">
              密码
            </label>
            <div className="mt-2">
              <input
                id="password"
                name="password"
                type="password"
                required
                className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-green-600 sm:text-sm sm:leading-6 px-3"
              />
            </div>
          </div>

          <div>
            <SubmitButton>登录</SubmitButton>
          </div>
        </form>
      </div>
    </div>
  )
}

