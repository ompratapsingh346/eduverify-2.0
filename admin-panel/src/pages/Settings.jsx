import React, { useState } from 'react';
import { Save } from 'lucide-react';
import { Btn, FormField, Input, Select, SectionCard, TabBar } from '../components/ui';
import { toast } from '../components/Toast';
import { mockSettings } from '../data/mockData';

function Toggle({ checked, onChange, disabled = false }) {
  return (
    <button type="button" onClick={() => !disabled && onChange(!checked)} disabled={disabled}
      className={`w-10 h-5.5 rounded-full border-2 transition-all cursor-pointer relative ${checked ? 'bg-indigo-600 border-indigo-600' : 'bg-slate-200 border-slate-300'} ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
      style={{ height: 22 }}>
      <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${checked ? 'translate-x-4.5' : ''}`} style={{ transform: checked ? 'translateX(18px)' : 'translateX(0)' }} />
    </button>
  );
}

function ToggleRow({ label, desc, checked, onChange, disabled }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-slate-100 last:border-0">
      <div>
        <p className="text-xs font-semibold text-slate-900">{label}</p>
        {desc && <p className="text-[11px] text-slate-400 font-medium mt-0.5">{desc}</p>}
      </div>
      <Toggle checked={checked} onChange={onChange} disabled={disabled} />
    </div>
  );
}

const TABS = [
  { key: 'general', label: 'General' },
  { key: 'attendance', label: 'Attendance Rules' },
  { key: 'notifications', label: 'Notifications' },
  { key: 'security', label: 'Security' },
];

export default function Settings() {
  const [tab, setTab] = useState('general');
  const [settings, setSettings] = useState({ ...mockSettings });

  const save = () => toast({ type: 'success', message: 'Settings saved successfully' });

  const set = (section, key, value) => {
    setSettings(p => ({ ...p, [section]: { ...p[section], [key]: value } }));
  };

  return (
    <div className="space-y-5 page-enter max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight m-0">Settings</h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">System configuration & attendance rules</p>
        </div>
        <Btn icon={Save} onClick={save}>Save Changes</Btn>
      </div>

      <TabBar tabs={TABS} active={tab} onChange={setTab} />

      {tab === 'general' && (
        <SectionCard title="University Information" subtitle="Basic university configuration">
          <div className="space-y-4">
            <FormField label="University Name">
              <Input value={settings.general.universityName} onChange={e => set('general','universityName',e.target.value)} />
            </FormField>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Timezone">
                <Select value={settings.general.timezone} onChange={e => set('general','timezone',e.target.value)}>
                  <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                  <option value="UTC">UTC</option>
                  <option value="America/New_York">America/New_York</option>
                </Select>
              </FormField>
              <FormField label="Academic Year">
                <Input value={settings.general.academicYear} onChange={e => set('general','academicYear',e.target.value)} placeholder="2026-27" />
              </FormField>
            </div>
            <FormField label="Current Semester">
              <Select value={settings.general.semester} onChange={e => set('general','semester',e.target.value)}>
                <option value="Odd Semester">Odd Semester</option>
                <option value="Even Semester">Even Semester</option>
              </Select>
            </FormField>
          </div>
        </SectionCard>
      )}

      {tab === 'attendance' && (
        <SectionCard title="Attendance Configuration" subtitle="Rules applied to all QR + GPS verification sessions">
          <div className="space-y-5">
            {[
              { key: 'defaultRadius', label: 'Default GPS Radius', unit: 'meters', hint: 'Students must be within this distance from the classroom', type: 'number' },
              { key: 'qrExpiration', label: 'QR Code Expiration', unit: 'seconds', hint: 'QR code refreshes after this duration', type: 'number' },
              { key: 'minAttendance', label: 'Minimum Attendance', unit: '%', hint: 'Students below this threshold receive automatic alerts', type: 'number' },
              { key: 'latenessGracePeriod', label: 'Lateness Grace Period', unit: 'minutes', hint: 'Time window after session start for late arrivals', type: 'number' },
            ].map(f => (
              <div key={f.key}>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">{f.label}</label>
                <div className="flex items-center gap-2">
                  <input type={f.type} value={settings.attendance[f.key]} onChange={e => set('attendance', f.key, Number(e.target.value))}
                    className="w-24 px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-900 font-mono font-bold focus:outline-none focus:border-indigo-500 text-center" />
                  <span className="text-xs font-semibold text-slate-500">{f.unit}</span>
                </div>
                {f.hint && <p className="text-[11px] text-slate-400 mt-1">{f.hint}</p>}
              </div>
            ))}
            <ToggleRow label="Allow Manual Override" desc="Faculty can manually mark absent students as present" checked={settings.attendance.allowManualOverride} onChange={v => set('attendance','allowManualOverride',v)} />
          </div>
        </SectionCard>
      )}

      {tab === 'notifications' && (
        <SectionCard title="Notification Configuration">
          <ToggleRow label="Email Alerts" desc="Send email notifications for attendance alerts" checked={settings.notifications.emailAlerts} onChange={v => set('notifications','emailAlerts',v)} />
          <ToggleRow label="Low Attendance Alerts" desc="Notify when students fall below minimum threshold" checked={settings.notifications.lowAttendanceThreshold} onChange={v => set('notifications','lowAttendanceThreshold',v)} />
          <ToggleRow label="Weekly Report" desc="Automated summary email every Monday morning" checked={settings.notifications.weeklyReport} onChange={v => set('notifications','weeklyReport',v)} />
          <ToggleRow label="SMS Alerts" desc="Send SMS for critical attendance issues" checked={settings.notifications.smsSMS} onChange={v => set('notifications','smsSMS',v)} />
        </SectionCard>
      )}

      {tab === 'security' && (
        <SectionCard title="Security Configuration">
          <div className="space-y-4">
            <FormField label="Session Timeout" hint="Admin sessions expire after this duration of inactivity">
              <Select value={settings.security.sessionTimeout} onChange={e => set('security','sessionTimeout',Number(e.target.value))}>
                <option value={15}>15 minutes</option>
                <option value={30}>30 minutes</option>
                <option value={60}>60 minutes</option>
              </Select>
            </FormField>
          </div>
          <div className="mt-4">
            <ToggleRow label="Require 2FA" desc="Mandatory two-factor authentication for all admin logins" checked={settings.security.require2FA} onChange={v => set('security','require2FA',v)} />
            <ToggleRow label="IP Whitelist" desc="Restrict admin access to specific IP addresses" checked={settings.security.ipWhitelist} onChange={v => set('security','ipWhitelist',v)} />
            <ToggleRow label="Audit Logging" desc="Log all admin actions and user events" checked={settings.security.auditLogs} onChange={() => {}} disabled />
          </div>
        </SectionCard>
      )}

      <div className="flex justify-end">
        <Btn icon={Save} onClick={save}>Save Changes</Btn>
      </div>
    </div>
  );
}
