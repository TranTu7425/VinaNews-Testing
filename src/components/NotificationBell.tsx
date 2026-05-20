'use client';

import { useState, useEffect } from "react";
import { Bell } from "lucide-react";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { getNotifications, markAsRead } from "@/app/actions/notifications";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default function NotificationBell() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchNotifications = async () => {
    const data = await getNotifications();
    setNotifications(data);
    setUnreadCount(data.filter((n: any) => !n.isRead).length);
  };

  useEffect(() => {
    fetchNotifications();
    
    // Poll for new notifications every 60 seconds
    const interval = setInterval(fetchNotifications, 60000);
    return () => clearInterval(interval);
  }, []);

  const handleMarkAsRead = async (id: string) => {
    await markAsRead(id);
    setNotifications(notifications.map(n => n.id === id ? { ...n, isRead: true } : n));
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" className="relative h-8 w-8 rounded-full">
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white ring-2 ring-white">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-80" align="end">
        <DropdownMenuLabel>Thông báo</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <div className="max-h-[300px] overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="p-4 text-center text-sm text-gray-500">
              Không có thông báo nào.
            </div>
          ) : (
            notifications.map((n) => (
              <DropdownMenuItem 
                key={n.id} 
                asChild
                className={cn(
                  "flex flex-col items-start gap-1 p-3 cursor-pointer transition-colors",
                  !n.isRead && "bg-red-50/50"
                )}
              >
                <Link 
                  href={n.link || "#"} 
                  onClick={() => handleMarkAsRead(n.id)}
                >
                  <div className="flex w-full justify-between items-start gap-2">
                    <span className={cn("font-bold text-xs uppercase", n.isRead ? "text-gray-500" : "text-red-600")}>
                      {n.type === 'NEW_ARTICLE' ? 'Tin mới' : 'Phản hồi'}
                    </span>
                    <span className="text-[10px] text-gray-400">
                      {new Date(n.createdAt).toLocaleDateString('vi-VN')}
                    </span>
                  </div>
                  <p className={cn("text-xs font-semibold leading-tight", !n.isRead ? "text-gray-900" : "text-gray-600")}>
                    {n.title}
                  </p>
                  <p className="text-[11px] text-gray-500 line-clamp-2">
                    {n.message}
                  </p>
                </Link>
              </DropdownMenuItem>
            ))
          )}
        </div>
        {notifications.length > 0 && (
          <>
            <DropdownMenuSeparator />
            <Link href="/profile" className="w-full">
              <DropdownMenuItem className="justify-center text-xs text-gray-500 py-2 cursor-pointer">
                Xem tất cả trong Hồ sơ
              </DropdownMenuItem>
            </Link>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
