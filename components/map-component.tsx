"use client"

import { useEffect, useRef, useState } from "react"
import AMapLoader from "@amap/amap-jsapi-loader"
import { useRouter } from "next/navigation"
import { PRODUCT_TYPE_LABELS } from "@/lib/constants"

export default function MapComponent({ items, role }: { items: any[], role: string }) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any>(null);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    // Check for placeholder keys
    // NOTE TO USER: Please replace these with your actual GaoDe Map API Keys
    const SECURITY_CODE = "bc767dc0b21f9b4bcfec2996dcff3e1a"; 
    const AMAP_KEY = "cf3113f9c30a1d20b01bf0cc1c2ed9c5";

    if (AMAP_KEY === "YOUR_AMAP_KEY_HERE") {
        setError("请配置高德地图 API Key 和安全密钥 (Security Code) 以显示地图。");
        return;
    }

    // Initialize AMap
    (window as any)._AMapSecurityConfig = {
      securityJsCode: SECURITY_CODE, 
    };

    AMapLoader.load({
      key: AMAP_KEY,
      version: "2.0",
      plugins: ["AMap.Geocoder", "AMap.ToolBar", "AMap.Scale"],
    })
      .then((AMap) => {
        if (!mapContainer.current) return;

        const map = new AMap.Map(mapContainer.current, {
          zoom: 5,
          center: [108.9398, 34.3416], // Default center (Xi'an)
          viewMode: "3D",
        });

        map.addControl(new AMap.Scale());
        map.addControl(new AMap.ToolBar());

        mapInstance.current = map;

        // Initialize Geocoder
        const geocoder = new AMap.Geocoder({
          // city: "010", // optionally limit search scope
        });

        // Process items and add markers
        // Use map.setFitView() to zoom to markers once they are added
        const markers: any[] = [];

        items.forEach((item, index) => {
          // Use specific listing location first, fallback to company address
          const address = item.originLocation || item.deliveryLocation || item.user.address;
          
          if (!address) return;

          // Use Geocoder to get coordinates from address
          geocoder.getLocation(address, (status: string, result: any) => {
            if (status === "complete" && result.geocodes.length) {
              const lnglat = result.geocodes[0].location;
              
              // Determine marker style based on item type
              // Default to BLUE for Demand (Buyer), GREEN for Supply (Supplier)
              const isSupply = item.type === 'supply';

              // Determine display name (Use label if available to fix bad data)
              const displayName = (item.productType && item.productType !== "OTHER") 
                  ? (PRODUCT_TYPE_LABELS[item.productType] || item.productType) 
                  : (item.productName || "其他");
              
              // Create custom marker content
              const markerContent = document.createElement('div');
              markerContent.innerHTML = `
                <div style="
                  background-color: ${isSupply ? '#10b981' : '#3b82f6'};
                  width: 24px;
                  height: 24px;
                  border-radius: 50%;
                  border: 2px solid white;
                  box-shadow: 0 2px 4px rgba(0,0,0,0.3);
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  color: white;
                  font-size: 12px;
                  font-weight: bold;
                ">
                  ${isSupply ? '供' : '需'}
                </div>
                <div style="
                  width: 0; 
                  height: 0; 
                  border-left: 6px solid transparent;
                  border-right: 6px solid transparent;
                  border-top: 8px solid ${isSupply ? '#10b981' : '#3b82f6'};
                  margin: -2px auto 0;
                "></div>
              `;

              const marker = new AMap.Marker({
                position: lnglat,
                title: displayName,
                content: markerContent,
                offset: new AMap.Pixel(-12, -32), // Adjust offset for custom marker
                map: map,
              });

              markers.push(marker);

              // Info Window Content
              const infoContent = `
                <div style="padding: 10px; min-width: 200px;">
                  <div style="display: flex; align-items: center; margin-bottom: 8px;">
                    <span style="
                      background-color: ${isSupply ? '#dcfce7' : '#dbeafe'}; 
                      color: ${isSupply ? '#15803d' : '#1d4ed8'};
                      font-size: 10px; 
                      padding: 2px 6px; 
                      border-radius: 4px; 
                      margin-right: 6px;
                      font-weight: bold;
                    ">
                      ${isSupply ? '供应' : '需求'}
                    </span>
                    <h4 style="font-weight: bold; margin: 0; font-size: 16px;">${displayName}</h4>
                  </div>
                  <p style="font-size: 12px; color: #666; margin: 4px 0;">
                    <span style="color: #333; font-weight: 500;">${item.user.companyName}</span>
                  </p>
                  <p style="font-size: 14px; color: #e11d48; font-weight: bold; margin: 5px 0;">
                    ${item.priceMode === "FIXED" ? `¥${item.price}` : `基差 ${item.basis}`}
                  </p>
                  <p style="font-size: 12px; color: #999; margin: 0;">
                    <span style="margin-right: 4px;">📍</span>${address}
                  </p>
                </div>
              `;

              const infoWindow = new AMap.InfoWindow({
                content: infoContent,
                offset: new AMap.Pixel(0, -30),
              });

              marker.on("click", () => {
                infoWindow.open(map, marker.getPosition());
              });

              // If this is the last item processed (or generally after some delay), fit view
              // Note: Since geocoding is async, this is a simple approximation. 
              // In a real app, we'd track pending requests.
              if (markers.length > 0) {
                 // Debounce fit view to avoid jumping
                 clearTimeout((window as any).fitViewTimeout);
                 (window as any).fitViewTimeout = setTimeout(() => {
                     map.setFitView(null, false, [50, 50, 50, 50]);
                 }, 1000);
              }

            } else {
              console.warn(`Geocoding failed for address: ${address}`);
            }
          });
        });
      })
      .catch((e) => {
        console.error("AMap load failed", e);
        setError("地图加载失败，请检查 API Key 是否正确或网络连接。");
      });

    return () => {
      if (mapInstance.current) {
        mapInstance.current.destroy();
      }
    };
  }, [items, role]);

  return (
    <>
    <div className="relative">
      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 z-20 rounded-lg border border-gray-300">
            <div className="text-center p-6">
                <p className="text-red-600 font-bold mb-2">地图无法显示</p>
                <p className="text-gray-600 text-sm mb-4">{error}</p>
                <p className="text-xs text-gray-500">请在 components/map-component.tsx 中填入您的高德地图 Key 和 Security Code</p>
            </div>
        </div>
      )}
      <div 
        ref={mapContainer} 
        className="h-[600px] w-full rounded-lg shadow-lg z-0"
      />
      {/* Overlay tip for the user about API keys */}
      <div className="absolute bottom-2 right-2 bg-white/80 px-2 py-1 rounded text-xs text-gray-500 z-10 pointer-events-none">
        Power by GaoDe Map (AMap)
      </div>
    </div>
    
    {/* Debug Info - Remove in production */}
    <details className="mt-4 p-4 border rounded-md bg-gray-50 text-xs">
        <summary className="cursor-pointer font-medium text-gray-700">调试信息：点击查看加载的数据 ({items.length})</summary>
        <div className="mt-2 max-h-60 overflow-y-auto space-y-2">
            {items.map((item, i) => {
                const addr = item.originLocation || item.deliveryLocation || item.user.address;
                const dName = (item.productType && item.productType !== "OTHER") 
                  ? (PRODUCT_TYPE_LABELS[item.productType] || item.productType) 
                  : (item.productName || "其他");
                return (
                    <div key={i} className="border-b pb-1">
                        <span className="font-bold">{item.user.companyName}</span> - {dName}
                        <br/>
                        地址: {addr || <span className="text-red-500">无地址 (无法显示)</span>}
                    </div>
                )
            })}
        </div>
    </details>
    </>
  )
}
