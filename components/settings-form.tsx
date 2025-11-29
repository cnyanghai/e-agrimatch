"use client"

import { useActionState } from "react"
import { updateProfile } from "@/app/actions/profile"
import { SubmitButton } from "@/components/submit-button"
import { useState, useEffect, useRef } from "react"
import Image from "next/image"

export function SettingsForm({ user }: { user: any }) {
  const [state, formAction] = useActionState(updateProfile, null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Initialize previewUrl from user prop only on client-side mount
  useEffect(() => {
    if (user.licenseImg) {
      setPreviewUrl(user.licenseImg)
    }
  }, [user.licenseImg])

  // Update preview if server returns a new image path
  useEffect(() => {
    if (state?.newLicenseImg) {
      setPreviewUrl(state.newLicenseImg)
    }
  }, [state])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const url = URL.createObjectURL(file)
      setPreviewUrl(url)
    }
  }

  const triggerFileInput = () => {
    fileInputRef.current?.click()
  }

  return (
    <form action={formAction} className="space-y-8">
        {/* Hidden File Input - Always Present */}
        <input 
            id="file-upload" 
            name="file-upload" 
            type="file" 
            className="hidden" 
            accept="image/*" 
            onChange={handleFileChange}
            ref={fileInputRef}
        />

        {state?.error && (
        <div className="rounded-md bg-red-50 p-4 border border-red-100">
            <div className="flex">
                <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                </div>
                <div className="ml-3">
                    <p className="text-sm text-red-700">{state.error}</p>
                </div>
            </div>
        </div>
        )}
        
        {state?.success && (
        <div className="rounded-md bg-green-50 p-4 border border-green-100">
             <div className="flex">
                <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                </div>
                <div className="ml-3">
                    <p className="text-sm text-green-700">{state.success}</p>
                </div>
            </div>
        </div>
        )}

        <div className="space-y-8">
            {/* Personal Info Section */}
            <div className="space-y-6">
                <div className="bg-white shadow-sm rounded-xl p-6 border border-gray-100 hover:shadow-md transition-all duration-200">
                    <div className="border-b border-gray-100 pb-4 mb-4">
                        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                            <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                            个人信息
                        </h3>
                        <p className="mt-1 text-sm text-gray-500">
                            账号与联系方式
                        </p>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
                                用户类型
                            </label>
                            <div className="relative">
                                <input
                                type="text"
                                disabled
                                value={user.role === "BUYER" ? "采购方" : "供应方"}
                                className="block w-full rounded-lg border-gray-200 bg-gray-50 text-gray-500 text-sm px-4 py-2.5"
                                />
                                <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                                    <span className={`h-2 w-2 rounded-full ${user.role === "BUYER" ? "bg-blue-400" : "bg-green-400"}`}></span>
                                </div>
                            </div>
                        </div>

                        <div>
                            <label htmlFor="contactName" className="block text-sm font-medium text-gray-700 mb-1">
                                个人姓名 <span className="text-red-500">*</span>
                            </label>
                            <input
                            type="text"
                            name="contactName"
                            id="contactName"
                            defaultValue={user.contactName || ""}
                            required
                            className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm px-4 py-2.5 transition-colors duration-200 hover:border-gray-400"
                            />
                        </div>

                        <div>
                            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                                登录手机号
                            </label>
                            <input
                            type="text"
                            disabled
                            defaultValue={user.phone}
                            className="block w-full rounded-lg border-gray-200 bg-gray-50 text-gray-500 text-sm px-4 py-2.5"
                            />
                        </div>

                        <div>
                            <label htmlFor="jobTitle" className="block text-sm font-medium text-gray-700 mb-1">
                                职务头衔
                            </label>
                            <input
                            type="text"
                            name="jobTitle"
                            id="jobTitle"
                            defaultValue={user.jobTitle || ""}
                            placeholder="例如：销售经理"
                            className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm px-4 py-2.5 transition-colors duration-200 hover:border-gray-400"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Company Info Section */}
            <div className="space-y-6">
                <div className="bg-white shadow-sm rounded-xl p-6 border border-gray-100 hover:shadow-md transition-all duration-200">
                    <div className="border-b border-gray-100 pb-4 mb-6">
                        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                             <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                            </svg>
                            企业资料
                        </h3>
                        <p className="mt-1 text-sm text-gray-500">
                            完善企业信息有助于提高交易信任度
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-y-6 gap-x-6 sm:grid-cols-2">
                        <div className="sm:col-span-1">
                            <label htmlFor="companyName" className="block text-sm font-medium text-gray-700 mb-1">
                                公司全称
                            </label>
                            <input
                            type="text"
                            name="companyName"
                            id="companyName"
                            defaultValue={user.companyName || ""}
                            className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm px-4 py-2.5 transition-colors duration-200 hover:border-gray-400"
                            />
                        </div>

                        <div className="sm:col-span-1">
                            <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">
                                办公地址
                            </label>
                            <input
                            type="text"
                            name="address"
                            id="address"
                            defaultValue={user.address || ""}
                            className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm px-4 py-2.5 transition-colors duration-200 hover:border-gray-400"
                            />
                        </div>

                        <div className="sm:col-span-2">
                            <label htmlFor="intro" className="block text-sm font-medium text-gray-700 mb-1">
                                企业简介
                            </label>
                            <textarea
                            id="intro"
                            name="intro"
                            rows={4}
                            defaultValue={user.intro || ""}
                            placeholder="简要介绍贵公司的主营业务、规模等..."
                            className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm px-4 py-2.5 transition-colors duration-200 hover:border-gray-400"
                            />
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white shadow-sm rounded-xl p-6 border border-gray-100 hover:shadow-md transition-all duration-200">
                        <div className="border-b border-gray-100 pb-4 mb-6">
                            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                                <svg className="w-5 h-5 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                                </svg>
                                财务信息
                            </h3>
                            <p className="mt-1 text-sm text-gray-500">
                                用于生成交易合同与打款核对
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-y-6">
                            <div>
                                <label htmlFor="bankName" className="block text-sm font-medium text-gray-700 mb-1">
                                    开户银行
                                </label>
                                <input
                                type="text"
                                name="bankName"
                                id="bankName"
                                defaultValue={user.bankName || ""}
                                placeholder="例如：中国工商银行北京分行"
                                className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm px-4 py-2.5 transition-colors duration-200 hover:border-gray-400"
                                />
                            </div>

                            <div>
                                <label htmlFor="bankAccount" className="block text-sm font-medium text-gray-700 mb-1">
                                    银行账号
                                </label>
                                <input
                                type="text"
                                name="bankAccount"
                                id="bankAccount"
                                defaultValue={user.bankAccount || ""}
                                className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm px-4 py-2.5 transition-colors duration-200 hover:border-gray-400"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white shadow-sm rounded-xl p-6 border border-gray-100 hover:shadow-md transition-all duration-200">
                        <div className="border-b border-gray-100 pb-4 mb-6">
                            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                                <svg className="w-5 h-5 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                资质认证
                            </h3>
                            <p className="mt-1 text-sm text-gray-500">
                                上传营业执照以通过平台认证
                            </p>
                        </div>

                        <div 
                            className="mt-2 flex justify-center rounded-xl border-2 border-dashed border-gray-300 px-6 pt-10 pb-10 relative cursor-pointer hover:bg-gray-50 hover:border-green-400 transition-all duration-300 group"
                            onClick={triggerFileInput}
                        >
                            <div className="space-y-2 text-center">
                            {previewUrl ? (
                                <div className="relative">
                                    <img 
                                        src={previewUrl} 
                                        alt="营业执照预览" 
                                        className="mx-auto max-h-40 object-contain mb-4 rounded-lg shadow-md"
                                    />
                                    <div className="flex text-sm text-gray-600 justify-center">
                                        <span className="relative inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-green-700 bg-green-100 hover:bg-green-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500">
                                            <svg className="-ml-1 mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                            </svg>
                                            更换图片
                                        </span>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <div className="mx-auto h-16 w-16 text-gray-400 bg-gray-50 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                                        <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                    </div>
                                    <div className="flex text-sm text-gray-600 justify-center">
                                        <span className="relative font-medium text-green-600 hover:text-green-500">
                                            点击上传营业执照
                                        </span>
                                    </div>
                                    <p className="text-xs text-gray-400">支持 PNG, JPG, GIF 格式，最大 10MB</p>
                                </>
                            )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

      <div className="fixed bottom-0 right-0 w-full bg-white border-t border-gray-200 p-4 lg:pl-72 flex justify-end z-10 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
          <div className="max-w-7xl w-full flex justify-end px-8">
            <SubmitButton className="w-auto px-8 py-2.5 text-base font-semibold shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200">
                保存所有更改
            </SubmitButton>
          </div>
      </div>
      <div className="h-16"></div> {/* Spacer for fixed footer */}
    </form>
  )
}
