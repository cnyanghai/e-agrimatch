"use client"

import { useRouter, useSearchParams } from "next/navigation"

export function FilterBar() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const currentType = searchParams.get("type") || "ALL"

  const handleTypeChange = (type: string) => {
    const params = new URLSearchParams(searchParams)
    if (type === "ALL") {
      params.delete("type")
    } else {
      params.set("type", type)
    }
    router.push(`?${params.toString()}`)
  }

  const types = [
    { value: "ALL", label: "全部" },
    { value: "CORN", label: "玉米" },
    { value: "SOYBEAN_MEAL", label: "豆粕" },
    { value: "DDGS", label: "DDGS" },
    { value: "SOYBEAN_OIL", label: "大豆油" },
  ]

  return (
    <div className="bg-white p-4 rounded-lg shadow mb-6 flex space-x-4">
      {types.map((t) => (
        <button
          key={t.value}
          onClick={() => handleTypeChange(t.value)}
          className={`px-4 py-2 rounded-md text-sm font-medium ${
            currentType === t.value
              ? "bg-green-600 text-white"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  )
}


