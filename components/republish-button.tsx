"use client"

import { republishDemand } from "@/app/actions/republish"
import { useState } from "react"

export function RepublishButton({ demandId, label = "重新发布" }: { demandId: string, label?: string }) {
    const [loading, setLoading] = useState(false)

    const handleRepublish = async () => {
        if (!confirm(`确定要${label}此需求吗？`)) return
        
        setLoading(true)
        const result = await republishDemand(demandId)
        setLoading(false)

        if (result?.error) {
            alert(result.error)
        } else {
            alert(`${label}成功！已在'正在发布'列表中`)
            // Ideally we would router.refresh() or similar here if revalidatePath isn't enough for client transition
            window.location.href = "/dashboard/demands?status=published"
        }
    }

    return (
        <button 
            onClick={handleRepublish}
            disabled={loading}
            className="text-green-600 hover:text-green-900 disabled:opacity-50 text-sm border border-green-600 rounded px-2 py-0.5"
        >
            {loading ? "处理中..." : label}
        </button>
    )
}
