
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BoltIcon, QrCodeIcon, ChartBarIcon, TrashIcon, PlusIcon } from './Icons';

const InfoIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const CalendarIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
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
  const [successLink, setSuccessLink] = useState<{ code: string; url: string; expiresAt?: string; customParamsCount?: number } | null>(null);
  const [hasExpiration, setHasExpiration] = useState(false);
  
  // State for current form
  const [customParams, setCustomParams] = useState<CustomParam[]>([]);
  const [formData, setFormData] = useState({
    url: '',
    alias: '',
    utmSource: '',
    utmMedium: '',
    utmCampaign: '',
    expiresAt: ''
  });

  // Load presets on mount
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
        // Deep copy custom params to avoid reference issues
        setCustomParams(presets.customParams?.map(p => ({ ...p })) || []);
      } catch (e) {
        console.error("Failed to parse presets", e);
      }
    }
  }, []);

  const handleSavePresets = () => {
    const presets: Presets = {
      utmSource: formData.utmSource,
      utmMedium: formData.utmMedium,
      utmCampaign: formData.utmCampaign,
      customParams: customParams.filter(p => p.key.trim() !== '')
    };
    localStorage.setItem(PRESETS_KEY, JSON.stringify(presets));
    alert("Configurations enregistrées comme modèles par défaut ! Ces paramètres seront appliqués à vos prochains liens.");
  };

  const handleClearPresets = () => {
    localStorage.removeItem(PRESETS_KEY);
    setFormData(prev => ({ ...prev, utmSource: '', utmMedium: '', utmCampaign: '' }));
    setCustomParams([]);
    alert("Modèles par défaut supprimés.");
  };

  const handleAddParam = () => {
    setCustomParams([...customParams, { key: '', value: '' }]);
  };

  const handleRemoveParam = (index: number) => {
    setCustomParams(customParams.filter((_, i) => i !== index));
  };

  const handleParamChange = (index: number, field: 'key' | 'value', value: string) => {
    const updated = [...customParams];
    updated[index][field] = value;
    setCustomParams(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    const validParams = customParams.filter(p => p.key.trim() !== '');
    // In a real app, this is where we'd hit the API with merged params
    await new Promise(r => setTimeout(r, 1200));
    
    const code = formData.alias || Math.random().toString(36).substring(7);
    setSuccessLink({ 
      code, 
      url: `https://lsw.ft/${code}`,
      expiresAt: hasExpiration ? formData.expiresAt : undefined,
      customParamsCount: validParams.length + (formData.utmSource ? 1 : 0) + (formData.utmCampaign ? 1 : 0)
    });
    setIsLoading(false);
  };

  const downloadQR = (format: 'png' | 'svg') => {
    if (!successLink) return;
    const baseUrl = `https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=${successLink.url}`;
    const finalUrl = format === 'svg' ? `${baseUrl}&format=svg` : baseUrl;
    window.open(finalUrl, '_blank');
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
          <p className="text-slate-500 mb-4">Votre URL optimisée incluant vos paramètres est prête.</p>
          
          <div className="flex flex-wrap justify-center gap-2 mb-6">
            {successLink.expiresAt && (
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-50 text-amber-700 rounded-full text-[10px] font-bold uppercase border border-amber-100">
                <CalendarIcon className="w-3 h-3" />
                Expire le : {new Date(successLink.expiresAt).toLocaleDateString()}
              </div>
            )}
            {successLink.customParamsCount ? (
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-[10px] font-bold uppercase border border-blue-100">
                <BoltIcon className="w-3 h-3" />
                {successLink.customParamsCount} Paramètre(s) injecté(s)
              </div>
            ) : null}
          </div>
          
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 mb-8 flex items-center justify-between">
            <span className="font-bold text-blue-600 text-xl truncate mr-4">{successLink.url}</span>
            <button 
              onClick={() => navigator.clipboard.writeText(successLink.url)}
              className="px-4 py-2 bg-white text-slate-700 rounded-lg text-sm font-bold border border-slate-200 shadow-sm hover:bg-slate-50 flex-shrink-0"
            >
              Copier
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 text-left">
            <div className="p-6 bg-slate-50 rounded-xl border border-slate-100 flex flex-col items-center">
              <QrCodeIcon className="w-12 h-12 text-slate-400 mb-4" />
              <h3 className="font-bold text-slate-900 mb-3">QR Code</h3>
              <div className="flex gap-2 w-full">
                <button onClick={() => downloadQR('png')} className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-colors">PNG</button>
                <button onClick={() => downloadQR('svg')} className="flex-1 px-4 py-2 bg-white text-blue-600 border border-blue-200 rounded-lg text-sm font-bold hover:bg-blue-50 transition-colors">SVG</button>
              </div>
            </div>

            <div className="p-6 bg-slate-50 rounded-xl border border-slate-100 flex flex-col items-center justify-center">
              <ChartBarIcon className="w-12 h-12 text-slate-400 mb-4" />
              <h3 className="font-bold text-slate-900 mb-3">Analytiques</h3>
               <button onClick={() => navigate(`/analytics/${successLink.code}`)} className="w-full px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-bold hover:bg-slate-800 flex items-center justify-center gap-2 transition-colors shadow-sm">
                 Voir Statistiques
               </button>
            </div>
          </div>

          <button onClick={() => setSuccessLink(null)} className="text-slate-400 font-medium hover:text-slate-600 transition-colors">Créer un autre lien</button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto pb-20">
      <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Raccourcir une URL</h1>
          <p className="text-slate-500">Configurez vos paramètres globaux pour gagner du temps.</p>
        </div>
        <div className="flex gap-2">
          <button 
            type="button"
            onClick={handleSavePresets}
            className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-700 hover:bg-blue-50 hover:border-blue-200 transition-all flex items-center gap-2 shadow-sm"
            title="Définir ces UTMs et paramètres comme configuration par défaut"
          >
            <SaveIcon className="w-3.5 h-3.5" />
            Sauver comme défaut
          </button>
          <button 
            type="button"
            onClick={handleClearPresets}
            className="p-2 bg-white border border-slate-200 rounded-lg text-slate-400 hover:text-red-500 hover:border-red-100 transition-all shadow-sm"
            title="Effacer les réglages globaux"
          >
            <TrashIcon className="w-4 h-4" />
          </button>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-2">URL de destination</label>
              <input
                type="url"
                required
                className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                placeholder="https://votre-site-web.com/page"
                value={formData.url}
                onChange={(e) => setFormData({ ...formData, url: e.target.value })}
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-2">Alias personnalisé</label>
              <div className="flex shadow-sm rounded-lg overflow-hidden">
                <span className="inline-flex items-center px-4 border border-r-0 border-slate-200 bg-slate-50 text-slate-500 text-sm font-medium">lsw.ft/</span>
                <input
                  type="text"
                  className="flex-1 px-4 py-3 border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                  placeholder="promo-ete-2025"
                  value={formData.alias}
                  onChange={(e) => setFormData({ ...formData, alias: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Paramètres Personnalisés</h3>
                <div className="group relative">
                  <InfoIcon className="text-slate-400 cursor-help" />
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-slate-900 text-white text-[10px] rounded shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 leading-relaxed">
                    Ces paramètres sont injectés dans l'URL. Enregistrez-les comme défaut pour les appliquer à chaque nouveau lien.
                    <div className="absolute top-full left-1/2 -translate-x-1/2 border-8 border-transparent border-t-slate-900"></div>
                  </div>
                </div>
              </div>
              <button type="button" onClick={handleAddParam} className="text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5">
                <PlusIcon className="w-3 h-3" /> Ajouter un champ
              </button>
            </div>
            
            <div className="space-y-3">
              {customParams.length > 0 ? (
                customParams.map((param, index) => (
                  <div key={index} className="flex gap-2 animate-in slide-in-from-left-2 fade-in duration-200">
                    <input
                      type="text"
                      placeholder="Clé (ex: ref_id)"
                      className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all bg-slate-50/50"
                      value={param.key}
                      onChange={(e) => handleParamChange(index, 'key', e.target.value)}
                    />
                    <input
                      type="text"
                      placeholder="Valeur"
                      className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all bg-slate-50/50"
                      value={param.value}
                      onChange={(e) => handleParamChange(index, 'value', e.target.value)}
                    />
                    <button type="button" onClick={() => handleRemoveParam(index)} className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all">
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>
                ))
              ) : (
                <div className="py-8 border-2 border-dashed border-slate-100 rounded-xl text-center">
                  <p className="text-xs text-slate-400 italic">Aucun paramètre personnalisé actif.</p>
                </div>
              )}
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">Tracking UTM (Marketing)</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative group">
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 tracking-widest flex justify-between">
                  UTM Source
                  {localStorage.getItem(PRESETS_KEY) && <span className="text-blue-500 lowercase font-medium">Auto-rempli</span>}
                </label>
                <input
                  type="text"
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none text-sm transition-all"
                  placeholder="ex: newsletter"
                  value={formData.utmSource}
                  onChange={(e) => setFormData({ ...formData, utmSource: e.target.value })}
                />
              </div>
              <div className="relative">
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 tracking-widest">UTM Campagne</label>
                <input
                  type="text"
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none text-sm transition-all"
                  placeholder="ex: launch_event"
                  value={formData.utmCampaign}
                  onChange={(e) => setFormData({ ...formData, utmCampaign: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Expiration (Edge Config)</h3>
              <button 
                type="button"
                onClick={() => setHasExpiration(!hasExpiration)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${hasExpiration ? 'bg-blue-600' : 'bg-slate-200'}`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${hasExpiration ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
            {hasExpiration && (
              <div className="animate-in slide-in-from-top-2 duration-200 mb-6">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><CalendarIcon className="text-slate-400" /></div>
                  <input
                    type="datetime-local"
                    required={hasExpiration}
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none text-sm text-slate-700"
                    value={formData.expiresAt}
                    onChange={(e) => setFormData({ ...formData, expiresAt: e.target.value })}
                  />
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-4 rounded-xl shadow-xl transition-all disabled:opacity-50 flex justify-center items-center gap-2 group"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <>
                <BoltIcon className="text-blue-400 transition-transform group-hover:scale-125" />
                <span>Générer le lien optimisé</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateLink;
