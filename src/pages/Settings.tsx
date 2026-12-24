import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, User } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTheme } from '@/contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { PageHeader, useCopy } from '@/components/WorkflowUI';

export default function Settings() {
  const { user, updateProfile, changePassword } = useAuth();
  const { language, setLanguage } = useLanguage();
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const tr = useCopy();
  const navigate = useNavigate();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const bn = language === 'bn';

  const run = async (work: () => Promise<void>, success: string) => {
    setBusy(true); setMessage(''); setError('');
    try { await work(); setMessage(success); toast({ title: success }); } catch (e) { setError((e as Error).message); toast({ title: (e as Error).message, variant: 'destructive' }); } finally { setBusy(false); }
  };

  const saveProfile = async () => {
    const name = document.getElementById('settings-profile-name') as HTMLInputElement;
    const email = document.getElementById('settings-profile-email') as HTMLInputElement;
    const phone = document.getElementById('settings-profile-phone') as HTMLInputElement;
    await run(async () => {
      await updateProfile({ name: name.value.trim(), email: email.value.trim(), phone: phone.value.trim() || undefined });
    }, 'Profile saved.');
  };

  const savePassword = async () => {
    const current = document.getElementById('settings-password-current') as HTMLInputElement;
    const newPass = document.getElementById('settings-password-new') as HTMLInputElement;
    await run(async () => {
      await changePassword({ current_password: current.value, new_password: newPass.value });
      (document.getElementById('settings-password-current') as HTMLInputElement).value = '';
      (document.getElementById('settings-password-new') as HTMLInputElement).value = '';
    }, 'Password changed; other sessions were revoked.');
  };

  const saveLanguage = async () => {
    const select = document.getElementById('settings-language') as HTMLSelectElement;
    setLanguage(select.value as 'en' | 'bn');
    setMessage(tr('Language updated','ভাষা আপডেট করা হয়েছে'));
  };

  const saveTheme = async () => {
    const select = document.getElementById('settings-theme') as HTMLSelectElement;
    setTheme(select.value as typeof theme);
    setMessage(tr('Appearance updated','দৃশ্য রূপ আপডেট করা হয়েছে'));
  };

  return (
    <div className="grid gap-5">
      <PageHeader
        label={tr('Settings','সেটিংস')}
        title={tr('Account & preferences','অ্যাকাউন্ট ও পছন্দ')}
        description={tr('Manage your profile, language, theme, organization, and provider settings.','প্রোফাইল, ভাষা, থিম, প্রতিষ্ঠান ও প্রদানকারী সেটিংস পরিচালনা করুন।')}
      />

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 gap-1 rounded-xl border bg-muted p-1">
          <TabsTrigger value="profile" className="rounded-lg px-3 py-2 text-sm font-medium transition-colors">{tr('Profile','প্রোফাইল')}</TabsTrigger>
          <TabsTrigger value="appearance" className="rounded-lg px-3 py-2 text-sm font-medium transition-colors">{tr('Appearance','দৃশ্য রূপ')}</TabsTrigger>
          <TabsTrigger value="organization" className="rounded-lg px-3 py-2 text-sm font-medium transition-colors">{tr('Organization','প্রতিষ্ঠান')}</TabsTrigger>
          <TabsTrigger value="providers" className="rounded-lg px-3 py-2 text-sm font-medium transition-colors">{tr('Providers','প্রদানকারী')}</TabsTrigger>
          <TabsTrigger value="grading" className="rounded-lg px-3 py-2 text-sm font-medium transition-colors">{tr('Grading','মূল্যায়ন')}</TabsTrigger>
          <TabsTrigger value="notifications" className="rounded-lg px-3 py-2 text-sm font-medium transition-colors">{tr('Notifications','নোটিফিকেশন')}</TabsTrigger>
          <TabsTrigger value="privacy" className="rounded-lg px-3 py-2 text-sm font-medium transition-colors">{tr('Privacy','গোপনীয়তা')}</TabsTrigger>
          <TabsTrigger value="security" className="rounded-lg px-3 py-2 text-sm font-medium transition-colors">{tr('Security','নিরাপত্তা')}</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="mt-4 space-y-4">
          <Card className="rounded-2xl p-5">
            <h3 className="font-bold mb-4">{tr('Profile information','প্রোফাইল তথ্য')}</h3>
            <form onSubmit={e => { e.preventDefault(); void saveProfile(); }} className="grid gap-3">
              <label className="grid gap-1.5 text-sm font-medium">{tr('Full name','পূর্ণ নাম')}<Input id="settings-profile-name" defaultValue={user?.name} required maxLength={120} /></label>
              <label className="grid gap-1.5 text-sm font-medium">{tr('Email','ইমেইল')}<Input id="settings-profile-email" type="email" defaultValue={user?.email} required maxLength={254} /></label>
              <label className="grid gap-1.5 text-sm font-medium">{tr('Phone (optional)','ফোন (ঐচ্ছিক)')}<Input id="settings-profile-phone" type="tel" defaultValue={user?.phone} maxLength={20} /></label>
              <Button type="submit" disabled={busy} className="rounded-xl">{busy ? tr('Saving…','সংরক্ষণ হচ্ছে…') : tr('Save profile','প্রোফাইল সংরক্ষণ')}</Button>
            </form>
          </Card>

          {error && <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
          {message && <p role="status" className="rounded-xl bg-primary/10 p-3 text-sm">{message}</p>}
        </TabsContent>

        <TabsContent value="appearance" className="mt-4 space-y-4">
          <Card className="rounded-2xl p-5">
            <h3 className="font-bold mb-4">{tr('Language','ভাষা')}</h3>
            <p className="text-sm text-muted-foreground mb-4">{tr('Choose the interface language.','ইন্টারফেসের ভাষা বেছে নিন।')}</p>
            <label className="grid gap-2 text-sm font-medium">{tr('Interface language','ইন্টারফেসের ভাষা')}<select id="settings-language" className="h-10 rounded-xl border bg-background px-2" defaultValue={language} onChange={e => setLanguage(e.target.value as 'en' | 'bn')}>
              <option value="en">English</option>
              <option value="bn">বাংলা</option>
            </select></label>
            <Button onClick={() => void saveLanguage()} className="rounded-xl">{tr('Save language','ভাষা সংরক্ষণ')}</Button>
          </Card>

          <Card className="rounded-2xl p-5">
            <h3 className="font-bold mb-4">{tr('Appearance','দৃশ্য রূপ')}</h3>
            <p className="text-sm text-muted-foreground mb-4">{tr('Choose light, dark, or system theme.','লাইট, ডার্ক বা সিস্টেম থিম বেছে নিন।')}</p>
            <label className="grid gap-2 text-sm font-medium">{tr('Theme','থিম')}<select id="settings-theme" className="h-10 rounded-xl border bg-background px-2" defaultValue={theme} onChange={e => setTheme(e.target.value as typeof theme)}>
              <option value="system">{tr('System','সিস্টেম')}</option>
              <option value="light">{tr('Light','লাইট')}</option>
              <option value="dark">{tr('Dark','ডার্ক')}</option>
            </select></label>
            <Button onClick={() => void saveTheme()} className="rounded-xl">{tr('Save appearance','দৃশ্য রূপ সংরক্ষণ')}</Button>
          </Card>
        </TabsContent>

        <TabsContent value="organization" className="mt-4 space-y-4">
          <Card className="rounded-2xl p-5">
            <h3 className="font-bold mb-4">{tr('Organization','প্রতিষ্ঠান')}</h3>
            <p className="text-sm text-muted-foreground mb-4">{tr('Your school or coaching center workspace.','আপনার স্কুল বা কোচিং সেন্টার কর্মক্ষেত্র।')}</p>
            <div className="grid gap-3">
              <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><User className="size-5" /></div>
              <div className="min-w-0">
                <p className="font-bold">{user?.name}</p>
                <p className="text-sm text-muted-foreground">{user?.email}</p>
                <p className="mt-1 text-xs font-medium capitalize text-primary">{user?.role.replaceAll('_', ' ')}</p>
                {user?.organization_id && <p className="mt-1 text-xs text-muted-foreground">{tr('Organization ID','প্রতিষ্ঠান আইডি')}: {user.organization_id}</p>}
              </div>
            </div>
            <Separator />
            <p className="text-sm text-muted-foreground">{tr('Organization data is isolated. You can only access examinations, students, and answer sheets within your own workspace.','প্রতিষ্ঠানের ডেটা পৃথক। আপনি শুধু আপনার নিজস্ব কর্মক্ষেত্রের পরীক্ষা, শিক্ষার্থী ও উত্তরপত্রে প্রবেশ করতে পারবেন।')}</p>
          </Card>
        </TabsContent>

        <TabsContent value="providers" className="mt-4 space-y-4">
          <Card className="rounded-2xl p-5">
            <h3 className="font-bold mb-4">{tr('OCR provider','OCR প্রদানকারী')}</h3>
            <p className="text-sm text-muted-foreground mb-4">{tr('Handwritten text recognition is powered by Google Vision. API credentials are stored securely on the backend.','হাতে লেখা পাঠ্য শনাক্তকরণ Google Vision দ্বারা পরিচালিত। API ক্রেডেনশিয়াল নিরাপদে ব্যাকএন্ডে সংরক্ষিত থাকে।')}</p>
            <div className="rounded-xl border p-4">
              <p className="text-sm font-semibold">{tr('Google Vision OCR','Google Vision OCR')}</p>
              <p className="text-xs text-muted-foreground">{tr('Supports Bengali and English handwritten text.','বাংলা ও ইংরেজি হাতে লেখা পাঠ্য সমর্থন করে।')}</p>
              <div className="mt-3 flex items-center gap-2">
                <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'}`}>{tr('Configured','কনফিগার করা হয়েছে')}</span>
                <p className="text-xs text-muted-foreground">{tr('Contact your organization administrator to configure API credentials.','API ক্রেডেনশিয়াল কনফিগার করতে প্রতিষ্ঠান প্রশাসকের সাথে যোগাযোগ করুন।')}</p>
              </div>
            </div>
          </Card>

          <Card className="rounded-2xl p-5">
            <h3 className="font-bold mb-4">{tr('AI grading provider','AI গ্রেডিং প্রদানকারী')}</h3>
            <p className="text-sm text-muted-foreground mb-4">{tr('Provisional AI marking uses OpenAI. API credentials are stored securely on the backend — never in this app.','অস্থায়ী AI নম্বরদান OpenAI ব্যবহার করে। API ক্রেডেনশিয়াল নিরাপদে ব্যাকএন্ডে সংরক্ষিত থাকে — এই অ্যাপে কখনো নয়।')}</p>
            <div className="rounded-xl border p-4">
              <p className="text-sm font-semibold">{tr('OpenAI GPT','OpenAI GPT')}</p>
              <p className="text-xs text-muted-foreground">{tr('Semantic answer comparison, partial marks, and concept analysis.','সেমান্টিক উত্তর তুলনা, আংশিক নম্বর ও ধারণা বিশ্লেষণ।')}</p>
              <div className="mt-3 flex items-center gap-2">
                <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'}`}>{tr('Configured','কনফিগার করা হয়েছে')}</span>
                <p className="text-xs text-muted-foreground">{tr('Contact your organization administrator to configure API credentials.','API ক্রেডেনশিয়াল কনফিগার করতে প্রতিষ্ঠান প্রশাসকের সাথে যোগাযোগ করুন।')}</p>
              </div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="grading" className="mt-4 space-y-4">
          <Card className="rounded-2xl p-5">
            <h3 className="font-bold mb-4">{tr('Grading preferences','মূল্যায়নের পছন্দ')}</h3>
            <p className="text-sm text-muted-foreground mb-4">{tr('Configure how marks, grades, and pass/fail are calculated for your examinations.','আপনার পরীক্ষার জন্য নম্বর, গ্রেড ও পাস/ফেল কীভাবে গণনা হবে তা কনফিগার করুন।')}</p>
            <div className="grid gap-3">
              <label className="grid gap-1.5 text-sm font-medium">{tr('Grading system','মূল্যায়ন পদ্ধতি')}<select className="h-10 rounded-xl border bg-background px-2"><option value="percentage">{tr('Percentage','শতকরা')}</option><option value="gpa">{tr('GPA','জিপিএ')}</option><option value="grade_points">{tr('Grade points','গ্রেড পয়েন্ট')}</option><option value="custom">{tr('Custom','কাস্টম')}</option></select></label>
              <label className="grid gap-1.5 text-sm font-medium">{tr('Passing percentage','পাসের শতকরা')}<Input type="number" min="0" max="100" step="0.01" defaultValue="40" /></label>
            </div>
            <p className="text-xs text-muted-foreground">{tr('Grading rules are set per examination when creating the answer key.','মূল্যায়ন নিয়ম উত্তরসূচি তৈরি করার সময় প্রতিটি পরীক্ষার জন্য নির্ধারিত হয়।')}</p>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="mt-4 space-y-4">
          <Card className="rounded-2xl p-5">
            <h3 className="font-bold mb-4">{tr('Notification preferences','নোটিফিকেশনের পছন্দ')}</h3>
            <p className="text-sm text-muted-foreground mb-4">{tr('Choose which updates you receive.','আপনি কোন আপডেট পাবেন তা বেছে নিন।')}</p>
            <div className="space-y-3">
              <label className="flex items-center gap-3"><Switch defaultChecked /><span className="text-sm font-medium">{tr('Upload completed','আপলোড সম্পন্ন')}</span><span className="text-xs text-muted-foreground ml-auto">{tr('When an answer sheet is uploaded','উত্তরপত্র আপলোড হওয়ায়')}</span></label>
              <label className="flex items-center gap-3"><Switch defaultChecked /><span className="text-sm font-medium">{tr('OCR completed','OCR সম্পন্ন')}</span><span className="text-xs text-muted-foreground ml-auto">{tr('When text extraction finishes','পাঠ্য নিষ্কাশন শেষ হওয়ায়')}</span></label>
              <label className="flex items-center gap-3"><Switch defaultChecked /><span className="text-sm font-medium">{tr('AI evaluation completed','AI মূল্যায়ন সম্পন্ন')}</span><span className="text-xs text-muted-foreground ml-auto">{tr('When provisional marks are ready','অস্থায়ী নম্বর প্রস্তুত হওয়ায়')}</span></label>
              <label className="flex items-center gap-3"><Switch defaultChecked /><span className="text-sm font-medium">{tr('Teacher review required','শিক্ষকের পর্যালোচনা প্রয়োজন')}</span><span className="text-xs text-muted-foreground ml-auto">{tr('When a sheet needs your approval','একটি উত্তরপত্র আপনার অনুমোদনের জন্য অপেক্ষা করছে')}</span></label>
              <label className="flex items-center gap-3"><Switch defaultChecked /><span className="text-sm font-medium">{tr('Results approved','ফলাফল অনুমোদিত')}</span><span className="text-xs text-muted-foreground ml-auto">{tr('When final marks are approved','চূড়ান্ত নম্বর অনুমোদিত হওয়ায়')}</span></label>
              <label className="flex items-center gap-3"><Switch defaultChecked /><span className="text-sm font-medium">{tr('Processing failed','প্রক্রিয়াকরণ ব্যর্থ')}</span><span className="text-xs text-muted-foreground ml-auto">{tr('When OCR or AI grading fails','OCR বা AI গ্রেডিং ব্যর্থ হওয়ায়')}</span></label>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="privacy" className="mt-4 space-y-4">
          <Card className="rounded-2xl p-5">
            <h3 className="font-bold mb-4">{tr('Data privacy','ডেটা গোপনীয়তা')}</h3>
            <p className="text-sm text-muted-foreground mb-4">{tr('Your answer sheets and student data are private to your organization.','আপনার উত্তরপত্র ও শিক্ষার্থীর ডেটা আপনার প্রতিষ্ঠানের জন্য ব্যক্তিগত।')}</p>
            <div className="space-y-3">
              <div className="flex items-start gap-3"><Shield className="mt-1 size-4 shrink-0 text-primary" /><div><p className="text-sm font-semibold">{tr('Private storage','ব্যক্তিগত সংরক্ষণ')}</p><p className="text-xs text-muted-foreground">{tr('Answer sheet images are stored privately and only accessible to authorized users in your organization.','উত্তরপত্রের ছবি ব্যক্তিগতভাবে সংরক্ষিত হয় এবং শুধু আপনার প্রতিষ্ঠানের অনুমোদিত ব্যবহারকারীদের কাছে অ্যাক্সেসযোগ্য।')}</p></div></div>
              <div className="flex items-start gap-3"><Shield className="mt-1 size-4 shrink-0 text-primary" /><div><p className="text-sm font-semibold">{tr('No public access','কোনো জনগম্ভের অ্যাক্সেস নেই')}</p><p className="text-xs text-muted-foreground">{tr('Student answer sheets are never exposed publicly.','শিক্ষার্থীর উত্তরপত্র কখনো জনগম্ভের জন্য উন্মুক্ত করা হয় না।')}</p></div></div>
              <div className="flex items-start gap-3"><Shield className="mt-1 size-4 shrink-0 text-primary" /><div><p className="text-sm font-semibold">{tr('Organization isolation','প্রতিষ্ঠান পৃথকীকরণ')}</p><p className="text-xs text-muted-foreground">{tr('You can only see data from your own organization.','আপনি শুধু আপনার নিজস্ব প্রতিষ্ঠানের ডেটা দেখতে পারবেন।')}</p></div></div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="mt-4 space-y-4">
          <Card className="rounded-2xl p-5">
            <h3 className="font-bold mb-4">{tr('Account security','অ্যাকাউন্ট নিরাপত্তা')}</h3>
            <p className="text-sm text-muted-foreground mb-4">{tr('Manage your password and active sessions.','আপনার পাসওয়ার্ড ও সক্রিয় সেশন পরিচালনা করুন।')}</p>
            <form onSubmit={e => { e.preventDefault(); void savePassword(); }} className="grid gap-3">
              <label className="grid gap-1.5 text-sm font-medium">{tr('Current password','বর্তমান পাসওয়ার্ড')}<Input id="settings-password-current" type="password" autoComplete="current-password" required minLength={8} /></label>
              <label className="grid gap-1.5 text-sm font-medium">{tr('New password','নতুন পাসওয়ার্ড')}<Input id="settings-password-new" type="password" autoComplete="new-password" required minLength={8} /></label>
              <Button type="submit" disabled={busy} className="rounded-xl">{busy ? tr('Changing…','বদল করা হচ্ছে…') : tr('Change password','পাসওয়ার্ড পরিবর্তন')}</Button>
            </form>
            <p className="text-xs text-muted-foreground mt-2">{tr('Changing your password revokes all other active sessions.','আপনার পাসওয়ার্ড পরিবর্তন করলে সকল সক্রিয় সেশন বাতিল হয়ে যাবে।')}</p>
          </Card>

          <Card className="rounded-2xl p-5">
            <h3 className="font-bold mb-4">{tr('Sign out','সাইন আউট')}</h3>
            <p className="text-sm text-muted-foreground mb-4">{tr('Sign out of ExamMaster AI on this device.','এই ডিভাইস থেকে ExamMaster AI থেকে সাইন আউট করুন।')}</p>
            <Button variant="outline" className="rounded-xl text-destructive" onClick={() => { localStorage.removeItem('exammaster_token'); localStorage.removeItem('exammaster_user'); navigate('/login'); }}>{tr('Sign out','সাইন আউট')}</Button>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}