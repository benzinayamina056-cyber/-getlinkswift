
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShortLink } from '../types';
import { ChartBarIcon, QrCodeIcon, CopyIcon, TrashIcon } from './Icons';

// Extending the Mock interface locally to demonstrate expiration
interface ExtendedShortLink extends ShortLink {
  expiresAt?: string;
}

const MOCK_LINKS: ExtendedShortLink[] = [
  {
    id: '1',
    originalUrl: 'https://google.com/search?q=cloudflare+workers+best+practices',
    shortCode: 'cf-wp',
    createdAt: '2024-05-15T10:30:00Z',
    expiresAt: '2025-05-15T10:30:00Z',
    clicks: 1240,
    qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=https://lsw.ft/cf-wp',
    status: 'active',
    params: { utm_source: 'twitter', utm_campaign: 'launch' }
  },
  {
    id: '2',
    originalUrl: 'https://github.com/reactjs/react-router',
    shortCode: 'react-r',
    createdAt: '2024-05-14T14:20:00Z',
    clicks: 856,
    qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=https://lsw.ft/react-r',
    status: 'active',
    params: {}
  }
];

const Dashboard: React.FC = () => {
  const [links, setLinks] = useState<ExtendedShortLink[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [qrModalLink, setQrModalLink] = useState<ExtendedShortLink | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  useEffect(() => {
    setLinks(MOCK_LINKS);
  }, []);

  const handleCopy = (code: string, id: string) => {
    navigator.clipboard.writeText(`https://lsw.ft/${code}`);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDelete = (id: string) => {
    setLinks(prev => prev.filter(link => link.id !== id));
    setDeleteConfirmId(null);
  };

  const formatDate = (dateStr: string) => {
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }).format(new Date(dateStr));
  };

  const downloadQR = async (link: ExtendedShortLink, format: 'png' | 'svg') => {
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
    <div className="max-w-6xl mx-auto">
      <header className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Mes Liens</h1>
          <p className="text-slate-500">Gérez vos redirections optimisées à l'edge.</p>
        </div>
        <Link 
          to="/create" 
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-medium shadow-sm transition-all flex items-center gap-2"
        >
          <span className="text-lg">+</span> Créer un lien
        </Link>
      </header>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Lien Court</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Créé le</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Expiration</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Performance</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {links.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400 italic">
                    Aucun lien trouvé. Créez votre premier lien pour commencer.
                  </td>
                </tr>
              ) : (
                links.map((link) => (
                  <tr key={link.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-blue-600">lsw.ft/{link.shortCode}</span>
                          <button 
                            onClick={() => handleCopy(link.shortCode, link.id)}
                            className="p-1 hover:bg-slate-200 rounded text-slate-400 transition-colors"
                          >
                            <CopyIcon />
                          </button>
                          {copiedId === link.id && <span className="text-[10px] text-green-500 font-bold uppercase tracking-tighter animate-bounce">Copié!</span>}
                        </div>
                        <p className="text-xs text-slate-400 mt-1 truncate max-w-[180px]" title={link.originalUrl}>
                          {link.originalUrl}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-slate-600 font-medium">
                        {formatDate(link.createdAt)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {link.expiresAt ? (
                        <div className="flex flex-col">
                          <span className="text-sm text-amber-600 font-semibold">
                            {formatDate(link.expiresAt)}
                          </span>
                          <span className="text-[10px] text-slate-400 uppercase font-bold tracking-tighter">Temporaire</span>
                        </div>
                      ) : (
                        <span className="px-2 py-1 bg-slate-100 text-slate-500 rounded-md text-[10px] font-bold uppercase tracking-wider">
                          Permanent
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{link.clicks.toLocaleString()}</span>
                        <span className="text-slate-400 text-[10px] uppercase font-bold tracking-tight">clics</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Link to={`/analytics/${link.id}`} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all" title="Statistiques">
                          <ChartBarIcon className="w-5 h-5" />
                        </Link>
                        <button 
                          onClick={() => setQrModalLink(link)}
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all" 
                          title="QR Code"
                        >
                          <QrCodeIcon className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={() => setDeleteConfirmId(link.id)}
                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all" 
                          title="Supprimer"
                        >
                          <TrashIcon className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-8 animate-in fade-in zoom-in duration-200">
            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <TrashIcon className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 text-center mb-2">Supprimer ce lien ?</h3>
            <p className="text-slate-500 text-center text-sm mb-8 leading-relaxed">
              Cette action est irréversible. Toutes les statistiques associées à ce lien seront définitivement perdues.
            </p>
            <div className="flex gap-3">
              <button 
                onClick={() => setDeleteConfirmId(null)}
                className="flex-1 px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-sm transition-colors"
              >
                Annuler
              </button>
              <button 
                onClick={() => handleDelete(deleteConfirmId)}
                className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-sm shadow-lg shadow-red-200 transition-colors"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QR Download Modal */}
      {qrModalLink && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-slate-900">QR Code</h3>
              <button onClick={() => setQrModalLink(null)} className="text-slate-400 hover:text-slate-600">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="bg-slate-50 p-6 rounded-xl flex justify-center mb-6 border border-slate-100">
              <img 
                src={qrModalLink.qrCodeUrl} 
                alt="QR Preview" 
                className="w-40 h-40 shadow-sm bg-white p-2 rounded-lg"
              />
            </div>

            <div className="space-y-3">
              <p className="text-sm font-medium text-slate-500 mb-2">Format de téléchargement :</p>
              <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={() => downloadQR(qrModalLink, 'png')}
                  className="flex flex-col items-center justify-center p-4 border-2 border-slate-100 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all group"
                >
                  <span className="font-bold text-slate-900 group-hover:text-blue-600">PNG</span>
                  <span className="text-[10px] text-slate-400">Web & Social</span>
                </button>
                <button 
                  onClick={() => downloadQR(qrModalLink, 'svg')}
                  className="flex flex-col items-center justify-center p-4 border-2 border-slate-100 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all group"
                >
                  <span className="font-bold text-slate-900 group-hover:text-blue-600">SVG</span>
                  <span className="text-[10px] text-slate-400">Impression</span>
                </button>
              </div>
            </div>

            <p className="mt-6 text-center text-[10px] text-slate-400 uppercase tracking-widest font-bold">
              Cible : lsw.ft/{qrModalLink.shortCode}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
