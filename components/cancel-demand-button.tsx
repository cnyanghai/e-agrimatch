"use client"

import { cancelDemand } from "@/app/actions/publishing"
import { useState } from "react"

export function CancelDemandButton({ demandId }: { demandId: string }) {
    const [loading, setLoading] = useState(false)

    const handleCancel = async () => {
        if (!confirm("确定要撤销此需求吗？")) return
        
        setLoading(true)
        await cancelDemand(demandId)
        setLoading(false)
    }

    return (
        <button 
            onClick={handleCancel}
            disabled={loading}
            className="text-red-600 hover:text-red-900 disabled:opacity-50 ml-2"
        >
            {loading ? "撤销中..." : "撤销"}
        </button>
    )
}


