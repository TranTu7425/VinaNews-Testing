'use client'

import { useState, useEffect } from 'react'
import { Cloud, CloudRain, Sun, Wind, Thermometer } from 'lucide-react'

interface WeatherData {
  temp: number
  condition: string
  city: string
  icon: string
}

export default function WeatherWidget() {
  const [weather, setWeather] = useState<WeatherData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Trong thực tế sẽ gọi API thời tiết (như OpenWeatherMap)
    // Ở đây chúng ta giả lập dữ liệu cho Hà Nội
    const fetchWeather = async () => {
      try {
        // Giả lập delay API
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        setWeather({
          temp: 28,
          condition: 'Nhiều mây',
          city: 'Hà Nội',
          icon: 'cloudy'
        })
      } catch (error) {
        console.error('Failed to fetch weather:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchWeather()
  }, [])

  if (loading) return (
    <div className="h-full flex items-center gap-2 text-gray-400 animate-pulse min-w-[120px]">
      <Thermometer size={14} /> 
      <span className="font-bold">--°C</span>
      <div className="hidden lg:block h-3 w-16 bg-gray-100 rounded" />
    </div>
  )

  if (!weather) return <div className="min-w-[120px]" />

  return (
    <div className="flex items-center gap-3 text-gray-600 hover:text-red-600 transition-colors cursor-pointer group">
      <div className="flex items-center gap-1">
        <Sun size={16} className="text-yellow-500 group-hover:rotate-12 transition-transform" />
        <span className="font-bold">{weather.temp}°C</span>
      </div>
      <div className="hidden lg:flex items-center gap-1 border-l pl-3">
        <span className="text-[11px] font-medium uppercase tracking-tight">{weather.city}</span>
        <span className="text-[10px] text-gray-400">•</span>
        <span className="text-[11px] text-gray-500">{weather.condition}</span>
      </div>
    </div>
  )
}
