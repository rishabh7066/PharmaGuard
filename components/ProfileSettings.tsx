import React, { useState, useEffect, useRef } from 'react';
import { 
  Save, ArrowLeft, CheckCircle, Shield, Stethoscope, 
  Building2, BadgeCheck, Mail, Phone, Hash, Camera,
  AlertCircle, BellRing, Smartphone, FileJson, Award,
  UserCircle
} from 'lucide-react';
import { User, UserProfile } from '../services/supabase';
import { motion } from 'framer-motion';

interface ProfileSettingsProps {
  user: User | null;
  profile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => Promise<void>;
  onBack: () => void;
}

export const MedicalAvatar = ({ name, className = "w-24 h-24", size = 128 }: { name: string; className?: string; size?: number }) => {
  const seed = encodeURIComponent(name || "Provider");
  const avatarUrl = `https://api.dicebear.com/7.x/notionists/svg?seed=${seed}&backgroundColor=fdf4ff&size=${size}`;

  return (
    <div className={`${className} flex-shrink-0 rounded-full bg-zinc-900 border-2 border-fuchsia-500 shadow-[0_0_20px_rgba(217,70,239,0.3)] overflow-hidden relative ring-4 ring-white/5`}>
      <img 
        src={avatarUrl} 
        alt={`Avatar for ${name}`}
        className="w-full h-full object-cover opacity-90 hover:opacity-100 transition-opacity"
      />
    </div>
  );
};

const ProfileSettings: React.FC<ProfileSettingsProps> = ({ user, profile, onUpdateProfile, onBack }) => {
  const [formData, setFormData] = useState<UserProfile>({
    full_name: '',
    role: '',
    contact_email: '',
    contact_phone: '',
    degree: '',
    specialty: '',
    license_number: '',
    npi_number: '',
    institution: '',
    department: '',
    access_level: 'Full Prescribing Authority',
    notifications_sms: false,
    export_format: 'JSON',
    avatar_url: '',
    ...profile
  });

  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setFormData(prev => ({ ...prev, ...profile }));
    }
  }, [profile]);

  const handleChange = (field: keyof UserProfile, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    setSaveMessage(null);
    try {
      await onUpdateProfile(formData);
      setSaveMessage("Profile updated successfully");
      setTimeout(() => setSaveMessage(null), 3000);
    } catch (error) {
      console.error("Failed to update profile", error);
      setSaveMessage("Error saving profile");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button 
            onClick={onBack}
            className="p-2 rounded-full hover:bg-white/10 transition-all text-zinc-400 hover:text-white"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">Provider Configuration</h1>
            <p className="text-sm text-zinc-500 font-medium uppercase tracking-widest">Identity & Access Control</p>
          </div>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleSave}
          disabled={isSaving}
          className="flex items-center px-6 py-2.5 bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white font-bold rounded-full shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
        >
          <Save className="w-4 h-4 mr-2" />
          {isSaving ? "Writing to Ledger..." : "Save Config"}
        </motion.button>
      </div>

      {saveMessage && (
        <div className={`p-4 rounded-xl border flex items-center shadow-lg backdrop-blur-md ${
          saveMessage.includes('Error') ? 'bg-rose-500/20 border-rose-500/50 text-rose-300' : 'bg-teal-500/20 border-teal-500/50 text-teal-300'
        }`}>
          {saveMessage.includes('Error') ? <AlertCircle className="w-5 h-5 mr-3"/> : <CheckCircle className="w-5 h-5 mr-3"/>}
          <span className="font-bold">{saveMessage}</span>
        </div>
      )}

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* --- IDENTITY CARD --- */}
        <div className="lg:col-span-3 glass-panel rounded-3xl border border-white/10 overflow-hidden">
          <div className="bg-white/5 px-8 py-5 border-b border-white/5 flex items-center">
            <UserCircle className="w-5 h-5 text-fuchsia-400 mr-2" />
            <h3 className="text-sm font-bold text-zinc-300 uppercase tracking-widest">Biometric ID</h3>
          </div>
          
          <div className="p-8">
            <div className="flex flex-col md:flex-row gap-10 items-start">
              {/* Avatar Section */}
              <div className="flex-shrink-0 relative group mx-auto md:mx-0">
                <MedicalAvatar name={formData.full_name || "Doctor"} className="w-32 h-32" size={128} />
                <div className="absolute -bottom-2 -right-2 bg-teal-500 text-black p-1.5 rounded-full border-2 border-zinc-900 shadow-lg" title="Verified Provider">
                   <CheckCircle className="w-5 h-5" />
                </div>
              </div>

              {/* Identity Inputs */}
              <div className="flex-grow grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Full Name</label>
                  <input 
                    type="text" 
                    value={formData.full_name}
                    onChange={(e) => handleChange('full_name', e.target.value)}
                    className="w-full px-5 py-3 bg-black/20 border border-white/10 rounded-full text-zinc-200 focus:border-fuchsia-500 focus:ring-1 focus:ring-fuchsia-500 outline-none transition-colors"
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Designation</label>
                  <div className="relative">
                    <Stethoscope className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" />
                    <input 
                      type="text" 
                      value={formData.role}
                      onChange={(e) => handleChange('role', e.target.value)}
                      className="w-full pl-11 pr-5 py-3 bg-black/20 border border-white/10 rounded-full text-zinc-200 focus:border-fuchsia-500 focus:ring-1 focus:ring-fuchsia-500 outline-none transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Comms</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" />
                    <input 
                      type="tel" 
                      value={formData.contact_phone}
                      onChange={(e) => handleChange('contact_phone', e.target.value)}
                      className="w-full pl-11 pr-5 py-3 bg-black/20 border border-white/10 rounded-full text-zinc-200 focus:border-fuchsia-500 focus:ring-1 focus:ring-fuchsia-500 outline-none transition-colors"
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Email Uplink</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" />
                    <input 
                      type="email" 
                      value={formData.contact_email || user?.email || ''}
                      onChange={(e) => handleChange('contact_email', e.target.value)}
                      className="w-full pl-11 pr-5 py-3 bg-black/20 border border-white/10 rounded-full text-zinc-200 focus:border-fuchsia-500 focus:ring-1 focus:ring-fuchsia-500 outline-none transition-colors"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* --- CREDENTIALS CARD --- */}
        <div className="lg:col-span-1 glass-panel rounded-3xl border border-white/10 flex flex-col h-full">
          <div className="bg-white/5 px-6 py-4 border-b border-white/5 flex items-center">
            <BadgeCheck className="w-5 h-5 text-purple-400 mr-2" />
            <h3 className="text-sm font-bold text-zinc-300 uppercase tracking-widest">Auth Tokens</h3>
          </div>
          <div className="p-6 space-y-6 flex-grow">
            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Degree</label>
              <input 
                type="text" 
                value={formData.degree}
                onChange={(e) => handleChange('degree', e.target.value)}
                className="w-full px-5 py-2.5 bg-black/20 border border-white/10 rounded-full text-zinc-200 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none"
              />
            </div>
            <div>
               <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider">NPI Key</label>
                {formData.npi_number && formData.npi_number.length === 10 && (
                  <span className="flex items-center text-[10px] font-bold text-teal-300 bg-teal-500/20 border border-teal-500/30 px-2 py-0.5 rounded-full">
                    VALID
                  </span>
                )}
               </div>
              <div className="relative">
                <Hash className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" />
                <input 
                  type="text" 
                  value={formData.npi_number}
                  onChange={(e) => handleChange('npi_number', e.target.value)}
                  maxLength={10}
                  className="w-full pl-11 pr-5 py-2.5 bg-black/20 border border-white/10 rounded-full text-zinc-200 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none font-mono"
                />
              </div>
            </div>
          </div>
        </div>

        {/* --- INSTITUTION CARD --- */}
        <div className="lg:col-span-1 glass-panel rounded-3xl border border-white/10 flex flex-col h-full">
          <div className="bg-white/5 px-6 py-4 border-b border-white/5 flex items-center">
            <Building2 className="w-5 h-5 text-amber-400 mr-2" />
            <h3 className="text-sm font-bold text-zinc-300 uppercase tracking-widest">Affiliation</h3>
          </div>
          <div className="p-6 space-y-6 flex-grow">
             <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Facility</label>
              <input 
                type="text" 
                value={formData.institution}
                onChange={(e) => handleChange('institution', e.target.value)}
                className="w-full px-5 py-2.5 bg-black/20 border border-white/10 rounded-full text-zinc-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Access Level</label>
              <div className="flex items-center p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl">
                <Shield className="w-5 h-5 text-amber-400 mr-3" />
                <div>
                  <p className="text-sm font-bold text-amber-300">{formData.access_level}</p>
                  <p className="text-[10px] text-amber-500/80 uppercase">Clearance Granted</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* --- SETTINGS CARD --- */}
        <div className="lg:col-span-1 glass-panel rounded-3xl border border-white/10 flex flex-col h-full">
          <div className="bg-white/5 px-6 py-4 border-b border-white/5 flex items-center">
            <BellRing className="w-5 h-5 text-teal-400 mr-2" />
            <h3 className="text-sm font-bold text-zinc-300 uppercase tracking-widest">Preferences</h3>
          </div>
          <div className="p-6 space-y-6">
            
            <div className="flex items-center justify-between">
               <div className="flex items-start">
                  <Smartphone className="w-4 h-4 text-zinc-500 mr-3 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-zinc-300">SMS Alerts</p>
                  </div>
               </div>
               <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={formData.notifications_sms}
                    onChange={(e) => handleChange('notifications_sms', e.target.checked)}
                    className="sr-only peer" 
                  />
                  <div className="w-10 h-6 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-500"></div>
               </label>
            </div>

            <div className="pt-4 border-t border-white/5 flex items-center justify-between">
               <div className="flex items-start">
                  <FileJson className="w-4 h-4 text-zinc-500 mr-3 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-zinc-300">Export Format</p>
                  </div>
               </div>
               <div className="flex bg-black/30 p-1 rounded-lg">
                  <button 
                    onClick={() => handleChange('export_format', 'JSON')}
                    className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${formData.export_format === 'JSON' ? 'bg-zinc-700 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
                  >
                    JSON
                  </button>
                  <button 
                    onClick={() => handleChange('export_format', 'PDF')}
                    className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${formData.export_format === 'PDF' ? 'bg-zinc-700 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
                  >
                    PDF
                  </button>
               </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

export default ProfileSettings;