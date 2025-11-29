"use client"

import dynamic from "next/dynamic"

const MapComponent = dynamic(() => import("@/components/map-component"), {
  ssr: false,
  loading: () => <div className="h-[600px] w-full bg-gray-200 animate-pulse rounded-lg"></div>
})

export default function MapWrapper(props: { items: any[], role: string }) {
  return <MapComponent {...props} />
}


