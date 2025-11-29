"use client"

import { useEffect, useState } from "react"

const MOCK_DATA = [
  { symbol: "M2405", name: "豆粕主连", price: 3150, change: 12 },
  { symbol: "C2405", name: "玉米主连", price: 2420, change: -5 },
  { symbol: "Y2405", name: "豆油主连", price: 7680, change: 45 },
]

export function FuturesTicker() {
  const [data, setData] = useState(MOCK_DATA)

  useEffect(() => {
    const interval = setInterval(() => {
      setData(prev => prev.map(item => ({
        ...item,
        price: item.price + Math.floor(Math.random() * 5) - 2, // Random fluctuation
      })))
    }, 3000)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="bg-gray-900 text-white py-2 px-4 overflow-hidden">
      <div className="flex space-x-8 animate-pulse">
        {data.map((item) => (
          <div key={item.symbol} className="flex items-center space-x-2">
            <span className="text-sm font-medium text-gray-400">{item.name}</span>
            <span className="font-mono font-bold">{item.price}</span>
            <span className={`text-xs ${item.change >= 0 ? "text-red-400" : "text-green-400"}`}>
              {item.change >= 0 ? "+" : ""}{item.change}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}


