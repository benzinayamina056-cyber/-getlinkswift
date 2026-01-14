
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { BoltIcon, QrCodeIcon, ChartBarIcon, TrashIcon, PlusIcon, ShieldIcon, LockIcon, LinkIcon } from './Icons';

const CalendarIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2-2v12a2 2 0 002 2z" />
  </svg>
);

const SaveIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
  </svg>
);

interface CustomParam {
  key: string;
  value: string;
}

interface Presets {
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  customParams: CustomParam[];
}

const PRESETS_KEY = 'linkswift_global_presets';

const CreateLink: React.FC = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [successLink, setSuccessLink] = useState<{ code: string; url: string; expiresAt?: string; customParamsCount?: number; isProtected?: boolean } | null>(null);
  
  const [urlError, setUrlError] = useState('');
  const [aliasStatus, setAliasStatus] = useState<'idle' | 'checking' | 'available' | 'taken'>('idle');
  const [passwordStrength, setPasswordStrength] = useState({ score: 0, label: 'Très faible' });

  const [hasExpiration, setHasExpiration] = useState(false);
  const [hasPassword, setHasPassword] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(true);
  
  const [customParams, setCustomParams] = useState<CustomParam[]>([]);
  const [formData, setFormData] = useState({
    url: '',
    alias: '',
    utmSource: '',
    utmMedium: '',
    utmCampaign: '',
    expiresAt: '',
    password: ''
  });

  useEffect(() => {
    const saved = localStorage.getItem(PRESETS_KEY);
    if (saved) {
      try {
        const presets: Presets = JSON.parse(saved);
        setFormData(prev => ({
          ...prev,
          utmSource: presets.utmSource || '',
          utmMedium: presets.utmMedium || '',
          utmCampaign: presets.utmCampaign || '',
        }));
        setCustomParams(presets.customParams?.map(p => ({ ...p })) || []);
      } catch (e) {
        console.error("Failed to parse presets", e);
      }
    }
  }, []);

  useEffect(() => {
    if (!formData.url) {
      setUrlError('');
      return;
    }
    try {
      new URL(formData.url);
      setUrlError('');
    } catch {
      setUrlError('Veuillez entrer une URL valide (ex: https://site.com)');
    }
  }, [formData.url]);

  useEffect(() => {
    if (!formData.alias) {
      setAliasStatus('idle');
      return;
    }
    setAliasStatus('checking');
    const timer = setTimeout(() => {
      const isTaken = ['admin', 'google', 'login', 'api'].includes(formData.alias.toLowerCase());
      setAliasStatus(isTaken ? 'taken' : 'available');
    }, 600);
    return () => clearTimeout(timer);
  }, [formData.alias]);

  useEffect(() => {
    const pwd = formData.password;
    if (!pwd) {
      setPasswordStrength({ score: 0, label: 'Très faible' });
      return;
    }
    let score = 0;
    if (pwd.length > 6) score++;
    if (pwd.length > 10) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;
    const labels = ['Trés faible', 'Faible', 'Moyen', 'Fort', 'Très fort', 'Invulnérable'];
    setPasswordStrength({ score, label: labels[score] || 'Inconnu' });
  }, [formData.password]);

  const isFormValid = useMemo(() => {
    return (
      formData.url && 
      !urlError && 
      (formData.alias === '' || aliasStatus === 'available') &&
      (!hasPassword || (formData.password.length >= 4))
    );
  }, [formData.url, urlError, formData.alias, aliasStatus, hasPassword, formData.password]);

  const handleSaveAsPresets = () => {
    const presets: Presets = {
      utmSource: formData.utmSource,
      utmMedium: formData.utmMedium,
      utmCampaign: formData.utmCampaign,
      customParams: customParams.filter(p => p.key.trim() !== '')
    };
    localStorage.setItem(PRESETS_KEY, JSON.stringify(presets));
    alert("Configurations mémorisées !");
  };

  const handleAddParam = () => setCustomParams([...customParams, { key: '', value: '' }]);
  const handleRemoveParam = (index: number) => setCustomParams(customParams.filter((_, i) => i !== index));
  const handleParamChange = (index: number, field: 'key' | 'value', value: string) => {
    const updated = [...customParams];
    updated[index][field] = value;
    setCustomParams(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return;
    
    setIsLoading(true);
    setSubmissionError(null);

    try {
      // Simulate API Call
      await new Promise((resolve, reject) => {
        setTimeout(() => {
          // Simulation of a 10% chance of failure for robust error testing
          if (Math.random() < 0.1) {
            reject(new Error("Le service Cloudflare est temporairement indisponible. Veuillez réessayer."));
          } else {
            resolve(true);
          }
        }, 1500);
      });

      const code = formData.alias || Math.random().toString(36).substring(7);
      setSuccessLink({ 
        code, 
        url: `https://lsw.ft/${code}`,
        expiresAt: hasExpiration ? formData.expiresAt : undefined,
        customParamsCount: customParams.filter(p => p.key.trim() !== '').length + 
                          (formData.utmSource ? 1 : 0) + 
                          (formData.utmMedium ? 1 : 0) + 
                          (formData.utmCampaign ? 1 : 0),
        isProtected: hasPassword && !!formData.password
      });
    } catch (err: any) {
      setSubmissionError(err.message || "Une erreur inattendue est survenue lors de la création du lien.");
    } finally {
      setIsLoading(false);
    }
  };

  if (successLink) {
    return (
      <div className="max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="bg-white p-10 rounded-2xl shadow-xl border border-blue-100 text-center">
          <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Lien créé !</h1>
          <p className="text-slate-500 mb-8">Votre URL avec tracking est prête.</p>
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 mb-8 flex items-center justify-between">
            <span className="font-bold text-blue-600 text-xl truncate mr-4">{successLink.url}</span>
            <button 
              onClick={() => navigator.clipboard.writeText(successLink.url)}
              className="px-4 py-2 bg-white text-slate-700 rounded-lg text-sm font-bold border border-slate-200 shadow-sm hover:bg-slate-50 flex-shrink-0"
            >
              Copier
            </button>
          </div>
          <div className="grid grid-cols-2 gap-4">
             <button onClick={() => navigate(`/analytics/${successLink.code}`)} className="px-4 py-3 bg-slate-900 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2">
                <ChartBarIcon className="w-4 h-4" /> Analytics
             </button>
             <button onClick={() => setSuccessLink(null)} className="px-4 py-3 bg-white border border-slate-200 text-slate-600 rounded-xl text-sm font-bold">
                Nouveau lien
             </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto pb-20">
      <header className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Raccourcir une URL</h1>
          <p className="text-slate-500 text-sm">Créez des liens optimisés en un clic.</p>
        </div>
        <button 
          type="button" 
          onClick={handleSaveAsPresets} 
          className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-600 hover:text-blue-600 hover:border-blue-200 transition-all shadow-sm text-xs font-bold"
        >
          <SaveIcon className="w-3.5 h-3.5" />
          <span>Sauvegarder modèle</span>
        </button>
      </header>

      {submissionError && (
        <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3 text-red-700 animate-in slide-in-from-top-2">
          <div className="bg-red-100 p-1.5 rounded-lg">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div className="flex-1">
            <p className="text-sm font-bold">Erreur de création</p>
            <p className="text-xs opacity-80">{submissionError}</p>
          </div>
          <button onClick={() => setSubmissionError(null)} className="text-red-400 hover:text-red-600">✕</button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 space-y-6">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">URL de destination</label>
            <div className="relative">
              <input
                type="url"
                required
                className={`w-full pl-11 pr-4 py-3 rounded-xl border outline-none transition-all ${urlError ? 'border-red-300 ring-2 ring-red-50' : 'border-slate-200 focus:ring-2 focus:ring-blue-500'}`}
                placeholder="https://votre-site.com/marketing"
                value={formData.url}
                onChange={(e) => setFormData({ ...formData, url: e.target.value })}
              />
              <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            </div>
            {urlError && <p className="mt-2 text-xs font-medium text-red-500">{urlError}</p>}
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Alias personnalisé (Optionnel)</label>
            <div className={`flex rounded-xl overflow-hidden border transition-all ${aliasStatus === 'taken' ? 'border-red-300' : 'border-slate-200'}`}>
              <span className="inline-flex items-center px-4 bg-slate-50 text-slate-400 text-sm font-medium border-r border-slate-200">lsw.ft/</span>
              <input
                type="text"
                className="flex-1 px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="custom-link"
                value={formData.alias}
                onChange={(e) => setFormData({ ...formData, alias: e.target.value.replace(/\s+/g, '-') })}
              />
            </div>
            {aliasStatus === 'taken' && <p className="mt-2 text-xs font-medium text-red-500">Cet alias est déjà utilisé.</p>}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <button 
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="w-full px-8 py-5 flex items-center justify-between hover:bg-slate-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <ChartBarIcon className="w-5 h-5 text-blue-600" />
              <h3 className="text-sm font-bold text-slate-800">Tracking & UTM</h3>
            </div>
            <svg className={`w-5 h-5 text-slate-400 transition-transform ${showAdvanced ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {showAdvanced && (
            <div className="px-8 pb-8 space-y-4 animate-in slide-in-from-top-2">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <TrackingInput label="Source" value={formData.utmSource} onChange={(v) => setFormData({...formData, utmSource: v})} />
                <TrackingInput label="Medium" value={formData.utmMedium} onChange={(v) => setFormData({...formData, utmMedium: v})} />
                <TrackingInput label="Campaign" value={formData.utmCampaign} onChange={(v) => setFormData({...formData, utmCampaign: v})} />
              </div>
              
              <div className="pt-4">
                <button type="button" onClick={handleAddParam} className="text-xs font-bold text-blue-600 flex items-center gap-1">
                  <PlusIcon className="w-3 h-3" /> Paramètre personnalisé
                </button>
                {customParams.map((param, index) => (
                  <div key={index} className="flex gap-2 mt-3">
                    <input className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm" placeholder="Clé" value={param.key} onChange={(e) => handleParamChange(index, 'key', e.target.value)} />
                    <input className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm" placeholder="Valeur" value={param.value} onChange={(e) => handleParamChange(index, 'value', e.target.value)} />
                    <button type="button" onClick={() => handleRemoveParam(index)} className="text-slate-300 hover:text-red-500">✕</button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <OptionCard icon={<ShieldIcon className="text-purple-600"/>} title="Protection" active={hasPassword} onToggle={() => setHasPassword(!hasPassword)}>
            <input type="password" required className="w-full px-4 py-2 text-sm rounded-lg border border-slate-200" placeholder="Mot de passe" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} />
          </OptionCard>
          <OptionCard icon={<CalendarIcon className="text-amber-500"/>} title="Expiration" active={hasExpiration} onToggle={() => setHasExpiration(!hasExpiration)}>
            <input type="datetime-local" className="w-full px-4 py-2 text-sm rounded-lg border border-slate-200" value={formData.expiresAt} onChange={(e) => setFormData({ ...formData, expiresAt: e.target.value })} />
          </OptionCard>
        </div>

        <button
          type="submit"
          disabled={isLoading || !isFormValid}
          className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-4 rounded-xl shadow-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed flex justify-center items-center gap-2 group"
        >
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
          ) : (
            <>
              <BoltIcon className="text-blue-400 group-hover:scale-125 transition-transform" />
              <span>Générer LinkSwift</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
};

const TrackingInput = ({ label, value, onChange }: any) => (
  <div>
    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{label}</label>
    <input type="text" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm" value={value} onChange={(e) => onChange(e.target.value)} />
  </div>
);

const OptionCard = ({ icon, title, active, onToggle, children }: any) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-2">
        {icon}
        <span className="text-sm font-bold text-slate-700">{title}</span>
      </div>
      <button type="button" onClick={onToggle} className={`w-10 h-5 rounded-full relative transition-colors ${active ? 'bg-slate-900' : 'bg-slate-200'}`}>
        <span className={`absolute top-1 left-1 w-3 h-3 bg-white rounded-full transition-transform ${active ? 'translate-x-5' : ''}`} />
      </button>
    </div>
    {active && <div className="animate-in fade-in zoom-in-95">{children}</div>}
  </div>
);

export default CreateLink;
