import { useState } from 'react';
import { Palette, Save, Store, Truck, Phone, Sparkles, Eye, RotateCcw } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { useStore } from '../../context/StoreContext';

const THEME_PRESETS = [
  { name: 'Razer Green', primary: '#00FF88', accent: '#3B82F6' },
  { name: 'Cyberpunk Cyan', primary: '#00F0FF', accent: '#7C3AED' },
  { name: 'Emerald Matrix', primary: '#10B981', accent: '#06B6D4' },
  { name: 'Crimson Fury', primary: '#EF4444', accent: '#F97316' },
  { name: 'Gold Luxury', primary: '#F59E0B', accent: '#EAB308' },
  { name: 'Synthwave Pink', primary: '#EC4899', accent: '#8B5CF6' },
];

const TABS = [
  { id: 'branding', label: 'Visual & Marca', icon: Palette },
  { id: 'storefront', label: 'Vitrine & Banners', icon: Store },
  { id: 'commerce', label: 'Frete & Pagamento', icon: Truck },
  { id: 'contact', label: 'Contato & Redes', icon: Phone },
];

const inputStyle = {
  width: '100%',
  padding: '0.75rem',
  borderRadius: 'var(--radius-md)',
  background: 'var(--bg-color)',
  border: '1px solid var(--border-color)',
  color: 'var(--text-main)',
};

export default function AdminSettings() {
  const { addToast } = useToast();
  const { storeSettings, refreshStoreSettings } = useStore();
  const [form, setForm] = useState(() => storeSettings);
  const [activeTab, setActiveTab] = useState('branding');
  const [saving, setSaving] = useState(false);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const applyPreset = (preset) => {
    setForm((prev) => ({
      ...prev,
      primaryColor: preset.primary,
      accentColor: preset.accent,
    }));
  };

  const handleReset = () => {
    setForm(storeSettings);
    addToast('Alterações descartadas.', 'info');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await fetch('/api/store/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        throw new Error('Falha ao salvar');
      }
      await refreshStoreSettings();
      addToast('Personalização salva e aplicada na loja!', 'success');
    } catch {
      addToast('Não foi possível salvar as configurações.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ maxWidth: '1040px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.75rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.25rem' }}>Personalização da Loja</h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Personalize cores, marca, vitrine, frete e canais de atendimento — tudo aplicado ao vivo.
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="btn btn-outline"
          style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', padding: '0.6rem 1rem' }}
        >
          <RotateCcw size={16} /> Reverter
        </button>
      </div>

      {/* Live Preview */}
      <section
        className="glass-panel"
        style={{
          padding: '1.25rem',
          borderRadius: 'var(--radius-lg)',
          marginBottom: '1.5rem',
          border: `1px solid ${form.primaryColor}`,
          boxShadow: `0 0 24px ${form.primaryColor}22`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          <Eye size={15} /> Pré-visualização ao vivo da loja
        </div>
        {form.announcementText && (
          <div
            style={{
              background: form.accentColor,
              color: '#fff',
              textAlign: 'center',
              padding: '0.35rem 0.75rem',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.8rem',
              fontWeight: 600,
              marginBottom: '0.85rem',
            }}
          >
            {form.announcementText}
          </div>
        )}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            {form.logoUrl && (
              <img
                src={form.logoUrl}
                alt="Logo preview"
                style={{ width: 44, height: 44, borderRadius: 'var(--radius-sm)', objectFit: 'contain', border: `1px solid ${form.primaryColor}` }}
              />
            )}
            <div>
              <div style={{ fontSize: '1.35rem', fontWeight: 800, color: form.primaryColor }}>{form.name || 'RTX Shop'}</div>
              <div style={{ fontSize: '1.05rem', fontWeight: 600, marginTop: '0.15rem' }}>{form.heroTitle}</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{form.heroSubtitle}</div>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.4rem' }}>
            <span
              style={{
                background: form.primaryColor,
                color: '#050816',
                padding: '0.5rem 1.1rem',
                borderRadius: 'var(--radius-md)',
                fontWeight: 700,
                fontSize: '0.85rem',
              }}
            >
              Ver Produtos
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Frete grátis acima de R$ {Number(form.freeShippingThreshold || 0).toFixed(2)} • Pix {form.pixDiscountPercent || 0}% OFF
            </span>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.5rem' }}>
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={`btn ${activeTab === id ? 'btn-primary' : 'btn-outline'}`}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1.1rem' }}
          >
            <Icon size={16} />
            {label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {activeTab === 'branding' && (
          <>
            <section className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
              <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', fontSize: '1.15rem' }}>
                <Sparkles size={18} /> Paletas Prontas
              </h2>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                {THEME_PRESETS.map((preset) => {
                  const selected = form.primaryColor?.toLowerCase() === preset.primary.toLowerCase();
                  return (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => applyPreset(preset)}
                      className="btn btn-outline"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.55rem 0.95rem',
                        borderColor: selected ? preset.primary : 'var(--border-color)',
                        boxShadow: selected ? `0 0 12px ${preset.primary}44` : 'none',
                      }}
                    >
                      <span style={{ width: 12, height: 12, borderRadius: '50%', background: preset.primary }} />
                      <span style={{ width: 12, height: 12, borderRadius: '50%', background: preset.accent }} />
                      {preset.name}
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
              <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', fontSize: '1.15rem' }}>
                <Palette size={18} /> Identidade Visual
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.875rem' }}>Nome da Loja</label>
                  <input type="text" value={form.name} onChange={(e) => handleChange('name', e.target.value)} required style={inputStyle} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.875rem' }}>Tema Padrão</label>
                  <select value={form.defaultTheme} onChange={(e) => handleChange('defaultTheme', e.target.value)} style={inputStyle}>
                    <option value="dark">Escuro (Dark)</option>
                    <option value="light">Claro (Light)</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.875rem' }}>
                    Cor Primária <span style={{ color: 'var(--text-muted)', fontFamily: 'monospace' }}>{form.primaryColor}</span>
                  </label>
                  <input
                    type="color"
                    value={form.primaryColor}
                    onChange={(e) => handleChange('primaryColor', e.target.value)}
                    style={{ width: '100%', height: '42px', padding: '0.25rem', borderRadius: 'var(--radius-md)', background: 'var(--bg-color)', border: '1px solid var(--border-color)' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.875rem' }}>
                    Cor de Destaque <span style={{ color: 'var(--text-muted)', fontFamily: 'monospace' }}>{form.accentColor}</span>
                  </label>
                  <input
                    type="color"
                    value={form.accentColor}
                    onChange={(e) => handleChange('accentColor', e.target.value)}
                    style={{ width: '100%', height: '42px', padding: '0.25rem', borderRadius: 'var(--radius-md)', background: 'var(--bg-color)', border: '1px solid var(--border-color)' }}
                  />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.875rem' }}>Slogan / Tagline</label>
                  <input type="text" value={form.tagline} onChange={(e) => handleChange('tagline', e.target.value)} style={inputStyle} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.875rem' }}>URL do Logo (opcional)</label>
                  <input type="url" value={form.logoUrl} onChange={(e) => handleChange('logoUrl', e.target.value)} placeholder="https://..." style={inputStyle} />
                </div>
              </div>
            </section>
          </>
        )}

        {activeTab === 'storefront' && (
          <section className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', fontSize: '1.15rem' }}>
              <Store size={18} /> Vitrine & Banners
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.875rem' }}>Barra de Aviso (topo da loja)</label>
                <input
                  type="text"
                  value={form.announcementText}
                  onChange={(e) => handleChange('announcementText', e.target.value)}
                  placeholder="Ex: Frete grátis acima de R$ 499,90!"
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.875rem' }}>Título Principal (Hero)</label>
                <input type="text" value={form.heroTitle} onChange={(e) => handleChange('heroTitle', e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.875rem' }}>Subtítulo (Hero)</label>
                <textarea rows={3} value={form.heroSubtitle} onChange={(e) => handleChange('heroSubtitle', e.target.value)} style={inputStyle} />
              </div>
            </div>
          </section>
        )}

        {activeTab === 'commerce' && (
          <section className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', fontSize: '1.15rem' }}>
              <Truck size={18} /> Frete & Pagamento
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.875rem' }}>Frete Grátis a partir de (R$)</label>
                <input type="number" step="0.01" min="0" value={form.freeShippingThreshold} onChange={(e) => handleChange('freeShippingThreshold', e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.875rem' }}>Frete Fixo (R$)</label>
                <input type="number" step="0.01" min="0" value={form.flatShippingRate} onChange={(e) => handleChange('flatShippingRate', e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.875rem' }}>Desconto no Pix (%)</label>
                <input type="number" min="0" max="50" value={form.pixDiscountPercent} onChange={(e) => handleChange('pixDiscountPercent', e.target.value)} style={inputStyle} />
              </div>
            </div>
          </section>
        )}

        {activeTab === 'contact' && (
          <section className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', fontSize: '1.15rem' }}>
              <Phone size={18} /> Contato & Redes Sociais
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.875rem' }}>E-mail de Suporte</label>
                <input type="email" value={form.contactEmail} onChange={(e) => handleChange('contactEmail', e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.875rem' }}>WhatsApp / Telefone</label>
                <input type="text" value={form.supportPhone} onChange={(e) => handleChange('supportPhone', e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.875rem' }}>Instagram URL</label>
                <input type="url" value={form.instagramUrl} onChange={(e) => handleChange('instagramUrl', e.target.value)} placeholder="https://instagram.com/..." style={inputStyle} />
              </div>
            </div>
          </section>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-primary" disabled={saving} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.85rem 1.75rem' }}>
            <Save size={18} />
            {saving ? 'Salvando...' : 'Salvar e Aplicar na Loja'}
          </button>
        </div>
      </form>
    </div>
  );
}
