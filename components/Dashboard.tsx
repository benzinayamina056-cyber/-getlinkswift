
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShortLink } from '../types';
import { ChartBarIcon, QrCodeIcon, CopyIcon, TrashIcon, LockIcon, LinkIcon } from './Icons';

const MOCK_LINKS: ShortLink[] = [
  {
    id: '1',
    originalUrl: 'https://google.com/search?q=cloudflare+workers+best+practices+and+implementation+guide+2025+edition',
    shortCode: 'cf-wp',
    createdAt: '2024-05-15T10:30:00Z',
    expiresAt: '2025-05-15T10:30:00Z',
    clicks: 1240,
    qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=https://lsw.ft/cf-wp',
    status: 'active',
    params: { utm_source: 'twitter', utm_campaign: 'launch' },
    password: 'encrypted_password_mock'
  },
  {
    id: '2',
    originalUrl: 'https://github.com/reactjs/react-router/blob/main/packages/react-router-dom/index.tsx',
    shortCode: 'react-r',
    createdAt: '2024-05-14T14:20:00Z',
    clicks: 856,
    qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=https://lsw.ft/react-r',
    status: 'active',
    params: {}
  },
  {
    id: '3',
    originalUrl: 'https://linear.app/workspace/issue/LS-123/enhance-dashboard-url-visibility-for-better-user-experience',
    shortCode: 'dash-up',
    createdAt: '2024-05-16T09:00:00Z',
    clicks: 42,
    qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=https://lsw.ft/dash-up',
    status: 'disabled',
    params: {}
  }
];

const Dashboard: React.FC = () => {
  const [links, setLinks] = useState<ShortLink[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedType, setCopiedType] = useState<'short' | 'long' | null>(null);
  const [qrModalLink, setQrModalLink] = useState<ShortLink | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  useEffect(() => {
    setLinks(MOCK_LINKS);
  }, []);

  const handleCopy = (text: string, id: string, type: 'short' | 'long') => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setCopiedType(type);
    setTimeout(() => {
      setCopiedId(null);
      setCopiedType(null);
    }, 2000);
  };

  const handleDelete = (id: string) => {
    setLinks(prev => prev.filter(link => link.id !== id));
    setDeleteConfirmId(null);
  };

  const toggleStatus = (id: string) => {
    setLinks(prev => prev.map(link => {
      if (link.id === id) {
        return {
          ...link,
          status: link.status === 'active' ? 'disabled' : 'active'
        };
      }
      return link;
    }));
  };

  const formatDate = (dateStr: string) => {
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }).format(new Date(dateStr));
  };

  const downloadQR = async (link: ShortLink, format: 'png' | 'svg') => {
    const baseUrl = `https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=https://lsw.ft/${link.shortCode}`;
    const finalUrl = format === 'svg' ? `${baseUrl}&format=svg` : baseUrl;
    
    try {
      const response = await fetch(finalUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `qr-${link.shortCode}.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      console.error('Failed to download QR code', err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-0">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Mes Liens</h1>
          <p className="text-slate-500 text-sm">Gérez et suivez vos redirections en temps réel.</p>
        </div>
        <Link 
          to="/create" 
          className="bg-slate-900 hover:bg-slate-800 text-white px-6 py-3 rounded-xl font-bold shadow-lg transition-all flex items-center gap-2 group"
        >
          <span className="text-blue-400 group-hover:rotate-90 transition-transform">+</span> 
          Nouveau lien
        </Link>
      </header>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest">Lien & Destination</th>
                <th className="px-6 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest">Création</th>
                <th className="px-6 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest">Statut</th>
                <th className="px-6 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest text-right">Performance</th>
                <th className="px-6 py-5 text-xs font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {links.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-20 text-center text-slate-400 italic">
                    Aucun lien disponible. Commencez par en créer un !
                  </td>
                </tr>
              ) : (
                links.map((link) => {
                  const isActive = link.status === 'active';
                  return (
                    <tr key={link.id} className={`hover:bg-blue-50/30 transition-all group ${!isActive ? 'opacity-60 bg-slate-50/50' : ''}`}>
                      <td className="px-6 py-5 min-w-[320px] max-w-md">
                        <div className="flex flex-col gap-1.5">
                          <div className="flex items-center gap-2">
                            <span className={`font-bold text-base transition-colors ${isActive ? 'text-slate-900' : 'text-slate-500'}`}>
                              lsw.ft/{link.shortCode}
                            </span>
                            {link.password && (
                              <div className="relative group/lock">
                                <LockIcon className="w-3.5 h-3.5 text-purple-500" />
                                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-slate-900 text-white text-[10px] rounded opacity-0 group-hover/lock:opacity-100 pointer-events-none transition-opacity whitespace-nowrap font-bold uppercase tracking-wider">
                                  Mot de passe requis
                                </div>
                              </div>
                            )}
                            <button 
                              onClick={() => handleCopy(`https://lsw.ft/${link.shortCode}`, link.id, 'short')}
                              className="p-1 hover:bg-slate-200 rounded text-slate-400 transition-colors"
                              title="Copier le lien court"
                            >
                              <CopyIcon className="w-3.5 h-3.5" />
                            </button>
                            {copiedId === link.id && copiedType === 'short' && (
                              <span className="text-[10px] text-green-500 font-bold uppercase tracking-widest animate-in fade-in duration-300">Copié!</span>
                            )}
                          </div>
                          
                          <div className="flex items-center gap-2 text-slate-500 group/dest">
                            <LinkIcon className="w-3.5 h-3.5 flex-shrink-0 text-slate-300" />
                            <div className="relative flex-1 min-w-0">
                              <p 
                                className="text-xs truncate hover:text-blue-600 transition-colors cursor-help"
                                title={link.originalUrl}
                              >
                                {link.originalUrl}
                              </p>
                            </div>
                            <button 
                              onClick={() => handleCopy(link.originalUrl, link.id, 'long')}
                              className="opacity-0 group-hover/dest:opacity-100 p-1 hover:bg-slate-200 rounded text-slate-400 transition-all"
                              title="Copier l'URL originale"
                            >
                              <CopyIcon className="w-3 h-3" />
                            </button>
                            {copiedId === link.id && copiedType === 'long' && (
                               <span className="text-[9px] text-green-500 font-bold uppercase">URL Copiée</span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap">
                        <span className="text-sm text-slate-600 font-medium">
                          {formatDate(link.createdAt)}
                        </span>
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap">
                        <div className="flex flex-col gap-2">
                          <div className="flex items-center gap-3">
                            <button
                              onClick={() => toggleStatus(link.id)}
                              className={`w-9 h-5 rounded-full relative transition-all duration-300 ease-in-out ${isActive ? 'bg-green-500' : 'bg-slate-300'}`}
                              title={isActive ? "Désactiver le lien" : "Activer le lien"}
                            >
                              <span className={`absolute top-1 left-1 w-3 h-3 bg-white rounded-full transition-transform duration-300 ${isActive ? 'translate-x-4' : ''}`} />
                            </button>
                            <span className={`text-[10px] font-bold uppercase tracking-wider ${isActive ? 'text-green-600' : 'text-slate-400'}`}>
                              {isActive ? 'Actif' : 'Désactivé'}
                            </span>
                          </div>
                          {link.expiresAt && isActive && (
                            <span className="px-2 py-0.5 bg-amber-50 text-amber-600 rounded-md text-[9px] font-bold uppercase border border-amber-100 w-fit">
                              Expire {formatDate(link.expiresAt)}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-5 text-right whitespace-nowrap">
                        <div className="inline-flex flex-col items-end">
                          <span className={`text-lg font-bold leading-none ${isActive ? 'text-slate-900' : 'text-slate-400'}`}>{link.clicks.toLocaleString()}</span>
                          <span className="text-[10px] text-slate-400 uppercase font-bold tracking-tighter mt-1">clics totaux</span>
                        </div>
                      </td>
                      <td className="px-6 py-5 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1">
                          <Link to={`/analytics/${link.shortCode}`} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all" title="Analytiques">
                            <ChartBarIcon className="w-5 h-5" />
                          </Link>
                          <button 
                            onClick={() => setQrModalLink(link)}
                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all" 
                            title="Générer QR"
                          >
                            <QrCodeIcon className="w-5 h-5" />
                          </button>
                          <button 
                            onClick={() => setDeleteConfirmId(link.id)}
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all" 
                            title="Supprimer"
                          >
                            <TrashIcon className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-8 border border-slate-100">
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <TrashIcon className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 text-center mb-2">Supprimer le lien ?</h3>
            <p className="text-slate-500 text-center text-sm mb-8">Cette action est irréversible. Toutes les données analytiques seront perdues.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirmId(null)} className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 rounded-xl font-bold text-sm text-slate-600 transition-colors">Annuler</button>
              <button onClick={() => handleDelete(deleteConfirmId)} className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-sm transition-colors shadow-lg shadow-red-200">Supprimer</button>
            </div>
          </div>
        </div>
      )}

      {/* QR Code Modal */}
      {qrModalLink && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in zoom-in-95 duration-200">
          <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-8 border border-slate-100">
            <div className="flex justify-between items-center mb-6">
               <h3 className="text-xl font-bold text-slate-900">Code QR</h3>
               <button onClick={() => setQrModalLink(null)} className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 transition-colors">✕</button>
            </div>
            <div className="bg-slate-50 p-8 rounded-2xl flex justify-center mb-8 border border-slate-100">
              <img src={qrModalLink.qrCodeUrl} className="w-48 h-48 bg-white p-3 rounded-xl shadow-inner" alt="QR Code" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <button onClick={() => downloadQR(qrModalLink, 'png')} className="py-3 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 transition-colors">Export PNG</button>
              <button onClick={() => downloadQR(qrModalLink, 'svg')} className="py-3 border border-slate-200 text-slate-700 rounded-xl font-bold text-sm hover:bg-slate-50 transition-colors">Export SVG</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
