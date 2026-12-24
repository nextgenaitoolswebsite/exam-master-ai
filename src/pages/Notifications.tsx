import { useState, useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/components/ui/use-toast";
import { t } from "@/lib/i18n";
import { api } from "@/lib/api";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bell, Clock, CheckCircle2, AlertCircle, Upload, FileText } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const NOTIFICATIONS = [
  {
    id: "1",
    title: "Upload Completed",
    message: "Answer sheet for Rahim Ahmed has been uploaded successfully",
    type: "success",
    icon: Upload,
    time: "2 hours ago",
    read: false,
  },
  {
    id: "2",
    title: "OCR Completed",
    message: "OCR text extraction completed for Mid Term Mathematics answer sheet",
    type: "info",
    icon: FileText,
    time: "5 hours ago",
    read: false,
  },
  {
    id: "3",
    title: "AI Evaluation Completed",
    message: "AI grading completed for Sumona Das - English Final Term",
    type: "success",
    icon: CheckCircle2,
    time: "1 day ago",
    read: true,
  },
  {
    id: "4",
    title: "Teacher Review Required",
    message: "Answer sheet needs your review - Question 3 has low confidence",
    type: "warning",
    icon: AlertCircle,
    time: "2 days ago",
    read: false,
  },
  {
    id: "5",
    title: "Processing Failed",
    message: "OCR failed for one page. Please re-scan or upload again.",
    type: "error",
    icon: AlertCircle,
    time: "3 days ago",
    read: true,
  },
];

export default function Notifications() {
  const [notifications, setNotifications] = useState(NOTIFICATIONS);
  const [unreadCount, setUnreadCount] = useState(3);
  const { language } = useLanguage();
  const { toast } = useToast();

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      const data = await api.getNotifications({ unread_only: false, limit: 50 });
      setNotifications(data.data);
      setUnreadCount(data.data.filter((n: any) => !n.is_read).length);
    } catch (err: any) {
      console.warn("Using demo data", err.message);
    }
  };

  const markAsRead = (id: string) => {
    setNotifications(notifications.map((n) => (n.id === id ? { ...n, read: true } : n)));
    setUnreadCount((prev) => Math.max(0, prev - 1));
    api.markNotificationRead(id).catch(() => {});
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
  };

  const TYPE_CONFIG: Record<string, { bg: string; text: string; border: string }> = {
    success: "bg-emerald-500/10 text-emerald-700 border-emerald-500/20",
    info: "bg-blue-500/10 text-blue-700 border-blue-500/20",
    warning: "bg-amber-500/10 text-amber-700 border-amber-500/20",
    error: "bg-rose-500/10 text-rose-700 border-rose-500/20",
  };

  return (
    <div className="min-h-screen bg-background p-4 pb-24">
      <div className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Notifications</h1>
            <p className="text-muted-foreground text-sm">
              Stay updated on evaluation progress and alerts
            </p>
          </div>
          {unreadCount > 0 && (
            <Button onClick={markAllAsRead} size="sm">
              Mark All as Read
            </Button>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {notifications.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <h3 className="text-sm font-medium text-foreground">No notifications</h3>
              <p className="text-xs text-muted-foreground">You're all caught up!</p>
            </CardContent>
          </Card>
        ) : (
          notifications.map((notification) => {
            const config = TYPE_CONFIG[notification.type] || { bg: "bg-muted", text: "text-muted-foreground", border: "border-border" };
            return (
              <Card
                key={notification.id}
                className={`border-l-4 ${config.border} hover:bg-muted transition-colors cursor-pointer group`}
                onClick={() => markAsRead(notification.id)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className={`${config.bg} w-8 h-8 rounded-full flex items-center justify-center shrink-0`}>
                      <notification.icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="text-sm font-medium text-foreground">
                          {notification.title}
                        </h3>
                        <span className="text-xs text-muted-foreground">
                          {notification.time}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {notification.message}
                      </p>
                    </div>
                    {!notification.read && (
                      <div className="w-2 h-2 bg-electric-blue-500 rounded-full mt-1"></div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}