"use client"

import { useActionState } from "react"
import { register } from "@/app/actions/auth"
import { SubmitButton } from "@/components/submit-button"
import Link from "next/link"
import { useState } from "react"

export default function RegisterPage() {
  const [state, formAction] = useActionState(register, null)
  const [role, setRole] = useState<"BUYER" | "SUPPLIER">("BUYER")

  return (
    <div>
      <div className="text-center">
        <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-gray-900">
          注册 {role === "BUYER" ? "采购方" : "供应方"} 账号
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          已有账号？{" "}
          <Link href="/login" className="font-medium text-green-600 hover:text-green-500">
            立即登录
          </Link>
        </p>
      </div>

      <div className="mt-8">
        <div className="flex justify-center space-x-4 mb-6">
          <button
            type="button"
            onClick={() => setRole("BUYER")}
            className={`px-4 py-2 rounded-md text-sm font-medium ${
              role === "BUYER"
                ? "bg-green-600 text-white"
                : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
            }`}
          >
            我是采购方
          </button>
          <button
            type="button"
            onClick={() => setRole("SUPPLIER")}
            className={`px-4 py-2 rounded-md text-sm font-medium ${
              role === "SUPPLIER"
                ? "bg-green-600 text-white"
                : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
            }`}
          >
            我是供应方
          </button>
        </div>

        <form action={formAction} className="space-y-6">
          <input type="hidden" name="role" value={role} />
          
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
            <label htmlFor="phone" className="block text-sm font-medium leading-6 text-gray-900">
              手机号
            </label>
            <div className="mt-2">
              <input
                id="phone"
                name="phone"
                type="tel"
                required
                className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-green-600 sm:text-sm sm:leading-6 px-3"
              />
            </div>
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium leading-6 text-gray-900">
              邮箱 (可选)
            </label>
            <div className="mt-2">
              <input
                id="email"
                name="email"
                type="email"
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

          <div className="border-t border-gray-200 pt-4 mt-4">
            <h3 className="text-sm font-medium text-gray-900 mb-4">公司/个人信息</h3>
            
            <div className="grid grid-cols-1 gap-y-4">
              <div>
                <label htmlFor="companyName" className="block text-sm font-medium leading-6 text-gray-900">
                  公司名称
                </label>
                <div className="mt-2">
                  <input
                    id="companyName"
                    name="companyName"
                    type="text"
                    required
                    className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-green-600 sm:text-sm sm:leading-6 px-3"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="address" className="block text-sm font-medium leading-6 text-gray-900">
                  公司地址
                </label>
                <div className="mt-2">
                  <input
                    id="address"
                    name="address"
                    type="text"
                    className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-green-600 sm:text-sm sm:leading-6 px-3"
                    placeholder="省/市/区 详细地址"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contactName" className="block text-sm font-medium leading-6 text-gray-900">
                    联系人姓名
                  </label>
                  <div className="mt-2">
                    <input
                      id="contactName"
                      name="contactName"
                      type="text"
                      required
                      className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-green-600 sm:text-sm sm:leading-6 px-3"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="jobTitle" className="block text-sm font-medium leading-6 text-gray-900">
                    职务 (可选)
                  </label>
                  <div className="mt-2">
                    <input
                      id="jobTitle"
                      name="jobTitle"
                      type="text"
                      className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-green-600 sm:text-sm sm:leading-6 px-3"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div>
            <SubmitButton>立即注册</SubmitButton>
          </div>
        </form>
      </div>
    </div>
  )
}
