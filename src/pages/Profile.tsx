import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useToast } from "@/components/ui/use-toast";
import { t } from "@/lib/i18n";
import { useAuth } from "@/contexts/AuthContext";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  User,
  Mail,
  Phone,
  Building2,
  Lock,
  Globe,
  Sun,
  Moon,
  Monitor,
  Bell,
  Shield,
  LogOut,
  Edit2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function Profile() {
  const [activeTab, setActiveTab] = useState("profile");
  const [editing, setEditing] = useState(false);
  const { user, updateProfile, changePassword, logout } = useAuth();
  const { language, setLanguage } = useLanguage();
  const { theme, setTheme, resolvedTheme } = useTheme();
  const { toast } = useToast();

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget as HTMLFormElement);
    try {
      await updateProfile({
        name: formData.get("name") as string,
        email: formData.get("email") as string,
        phone: formData.get("phone") as string,
      });
      setEditing(false);
      toast({ title: "Success", description: "Profile updated" });
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget as HTMLFormElement);
    try {
      await changePassword({
        current_password: formData.get("current_password") as string,
        new_password: formData.get("new_password") as string,
      });
      toast({ title: "Success", description: "Password changed" });
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const TABS = [
    { id: "profile", label: "Profile", icon: User },
    { id: "settings", label: "Settings", icon: Monitor },
    { id: "security", label: "Security", icon: Shield },
    { id: "notifications", label: "Notifications", icon: Bell },
  ];

  const getTabClass = (active: boolean) =>
    active
      ? "bg-electric-blue-600 text-white shadow-lg shadow-electric-blue-500/25"
      : "bg-muted text-muted-foreground hover:bg-muted/50";

  return (
    <div className="min-h-screen bg-background p-4 pb-24">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Profile</h1>
        <p className="text-muted-foreground text-sm">
          Manage your account and preferences
        </p>
      </div>

      {/* Profile Header */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row md:items-center gap-6">
            <div className="flex-shrink-0">
              <Avatar className="h-24 w-24">
                <AvatarImage src={user?.avatar_url} />
                <AvatarFallback>{user?.name?.charAt(0) || "U"}</AvatarFallback>
              </Avatar>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h2 className="text-xl font-bold text-foreground">{user?.name}</h2>
                <Badge variant="outline" className="text-xs">
                  {user?.role?.replace("_", " ").toUpperCase() || "USER"}
                </Badge>
              </div>
              <p className="text-muted-foreground text-sm">{user?.email}</p>
              <p className="text-muted-foreground text-sm mt-1">
                {user?.organization_id ? "Organization Member" : "No Organization"}
              </p>
            </div>
            <div className="flex gap-2">
              {editing ? (
                <Button
                  onClick={() => setEditing(false)}
                  variant="outline"
                  size="sm"
                >
                  Cancel
                </Button>
              ) : (
                <Button onClick={() => setEditing(true)} size="sm">
                  <Edit2 className="w-4 h-4 mr-2" />
                  Edit Profile
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {editing ? (
        <Card>
          <CardHeader>
            <CardTitle>Edit Profile</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleProfileUpdate} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Full Name</Label>
                  <Input name="name" defaultValue={user?.name || ""} required />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input type="email" name="email" defaultValue={user?.email || ""} required />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input name="phone" defaultValue={user?.phone || ""} placeholder="+8801712345678" />
              </div>
              <CardFooter>
                <Button type="button" onClick={() => setEditing(false)} variant="outline">
                  Cancel
                </Button>
                <Button type="submit" className="bg-electric-blue-600 hover:bg-electric-blue-500 text-white">
                  Save Changes
                </Button>
              </CardFooter>
            </form>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="text-center p-4">
              <div className="text-electric-blue-500 mb-2">
                <User className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-medium text-foreground">Account</h3>
              <p className="text-xs text-muted-foreground">Manage profile</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="text-center p-4">
              <div className="text-violet-500 mb-2">
                <Building2 className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-medium text-foreground">Organization</h3>
              <p className="text-xs text-muted-foreground">Org settings</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="text-center p-4">
              <div className="text-emerald-500 mb-2">
                <Shield className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-medium text-foreground">Security</h3>
              <p className="text-xs text-muted-foreground">Password & 2FA</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="text-center p-4">
              <div className="text-rose-500 mb-2">
                <Bell className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-medium text-foreground">Notifications</h3>
              <p className="text-xs text-muted-foreground">Alert preferences</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Settings Tabs */}
      {!editing && (
        <>
          <div className="flex gap-1 mb-6">
            {TABS.map((tab) => {
              const cls = getTabClass(activeTab === tab.id);
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${cls}`}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {activeTab === "profile" && (
            <Card>
              <CardHeader>
                <CardTitle>Language & Theme</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Language</Label>
                  <Select value={language} onValueChange={setLanguage}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select language" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="bn">বাংলা (Bengali)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Theme</Label>
                  <Select value={theme} onValueChange={setTheme}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select theme" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="light">Light Mode</SelectItem>
                      <SelectItem value="dark">Dark Mode</SelectItem>
                      <SelectItem value="system">System Theme</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    Current: {resolvedTheme === "dark" ? "Dark Mode" : "Light Mode"}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "security" && (
            <Card>
              <CardHeader>
                <CardTitle>Change Password</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handlePasswordChange} className="space-y-4">
                  <div className="space-y-2">
                    <Label>Current Password</Label>
                    <Input type="password" name="current_password" required />
                  </div>
                  <div className="space-y-2">
                    <Label>New Password</Label>
                    <Input type="password" name="new_password" required />
                  </div>
                  <div className="space-y-2">
                    <Label>Confirm New Password</Label>
                    <Input type="password" name="confirm_password" required />
                  </div>
                  <Button type="submit" className="bg-electric-blue-600 hover:bg-electric-blue-500 text-white w-full">
                    Change Password
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}

          {activeTab === "notifications" && (
            <Card>
              <CardHeader>
                <CardTitle>Notification Preferences</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-medium text-foreground">Upload Completed</h3>
                    <p className="text-xs text-muted-foreground">Notify when answer sheet upload completes</p>
                  </div>
                  <Switch checked defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-medium text-foreground">OCR Completed</h3>
                    <p className="text-xs text-muted-foreground">Notify when OCR text extraction completes</p>
                  </div>
                  <Switch checked defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-medium text-foreground">AI Evaluation Completed</h3>
                    <p className="text-xs text-muted-foreground">Notify when AI grading completes</p>
                  </div>
                  <Switch checked defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-medium text-foreground">Teacher Review Required</h3>
                    <p className="text-xs text-muted-foreground">Notify when teacher review is needed</p>
                  </div>
                  <Switch checked defaultChecked />
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "settings" && (
            <Card>
              <CardHeader>
                <CardTitle>Application Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-medium text-foreground">Auto-save Drafts</h3>
                    <p className="text-xs text-muted-foreground">Automatically save scanning drafts</p>
                  </div>
                  <Switch checked defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-medium text-foreground">Image Enhancement</h3>
                    <p className="text-xs text-muted-foreground">Enhance scanned images automatically</p>
                  </div>
                  <Switch checked defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-medium text-foreground">Push Notifications</h3>
                    <p className="text-xs text-muted-foreground">Receive push notifications on device</p>
                  </div>
                  <Switch checked defaultChecked />
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}

      <div className="mt-8">
        <Button
          onClick={logout}
          variant="destructive"
          className="w-full"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </Button>
      </div>
    </div>
  );
}