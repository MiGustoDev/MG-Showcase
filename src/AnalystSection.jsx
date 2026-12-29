import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  isSupabaseEnabled,
  supabaseFetchSlides,
  supabaseSaveSlides,
  supabaseUploadImage,
} from './supabaseAnalyst';

const STORAGE_KEY = 'mg_analyst_slides_v1';

const COLOR_PRESETS = [
  { label: 'Rojo', value: '#ff4d4d' },
  { label: 'Ámbar', value: '#ffb020' },
  { label: 'Esmeralda', value: '#3dd6a5' },
  { label: 'Celeste', value: '#38bdf8' },
  { label: 'Violeta', value: '#b070ff' },
];

export const MILESTONE_TEMPLATES = [
  {
    id: 'analyst-rack',
    match: /rack|nas|cableado|estante/i,
    category: 'INFRAESTRUCTURA & REDES',
    emoji: '🖥️',
    color: '#38bdf8',
    year: '2025',
    badge: '100% Estandarizado',
    title: 'Armado de Rack',
    tagline: 'Mejora e identificación de equipos y acceso',
    desc: 'Ordenamiento integral del equipamiento de red (switch, NAS, router y enlaces), peinado de cableado e identificación de bocas para lograr escalabilidad, fácil mantenimiento y estabilidad de conectividad.',
    impactLabel: 'ESTABILIDAD DE RED',
    impactMetric: '100%',
    impactSub: 'Infraestructura ordenada',
    impactText: 'Estandarización de conectividad, accesos limpios y base escalable para el crecimiento de la empresa.',
    images: [],
  },
  {
    id: 'analyst-soporte',
    match: /soporte|bot|minuto|guardia/i,
    category: 'SOPORTE A LOCALES & IA',
    emoji: '🤖',
    color: '#3dd6a5',
    year: '2025 – 2026',
    badge: 'Bot de Guardia IA · 24/7',
    title: 'Soporte Ágil + Bot de Guardia IA',
    tagline: 'De 5–15 minutos a menos de 1 minuto de respuesta',
    desc: 'Transformamos la atención a sucursales, planta y oficinas incorporando un Bot de Guardia con IA que resuelve consultas en 1° nivel y avisa por privado ante incidentes críticos. Pasamos de tiempos de respuesta de 5 a 15 minutos a responder siempre en menos de 1 minuto.',
    impactLabel: 'TIEMPO DE RESPUESTA',
    impactMetric: '< 1 min',
    impactSub: 'Antes: 5 a 15 minutos',
    impactText: 'Atención inmediata 24/7 en locales y planta con resolución en 1° nivel y escalamiento automático por privado.',
    images: [],
  },
  {
    id: 'analyst-equipos',
    match: /equipo|planta|computadora|recambio/i,
    category: 'EQUIPAMIENTO & PLANTA',
    emoji: '💻',
    color: '#ffb020',
    year: '2026',
    badge: 'Relevamiento Integral',
    title: 'Relevamiento y Mejora de Equipos en Toda la Planta',
    tagline: 'Evaluación sector por sector y mejora integral del parque informático',
    desc: 'Se llevó a cabo un relevamiento general recorriendo sector por sector de toda la planta para evaluar el estado actual y las posibilidades de cambio de equipamiento. A partir de ese diagnóstico, mejoramos las computadoras y optimizamos la operatividad diaria en planta.',
    impactLabel: 'OPERATIVIDAD EN PLANTA',
    impactMetric: '100% Planta',
    impactSub: 'Sector por sector',
    impactText: 'Mejora concreta en rendimiento de computadoras, recambio planificado y mayor fluidez operativa en cada sector.',
    images: [],
  },
  {
    id: 'analyst-sistema-propio',
    match: /sistema propio|campaña|compra|precio|objetivo/i,
    category: 'GESTIÓN INTERNA IT',
    emoji: '🧩',
    color: '#b070ff',
    year: '2026',
    badge: 'Plataforma Propia',
    title: 'Sistema Propio del Equipo de Sistemas',
    tagline: 'Centro operativo unificado para el día a día del área',
    desc: 'Plataforma desarrollada a medida para el equipo de Sistemas donde se guardan y verifican las guardias, se da seguimiento a las campañas de marketing, se mantiene la lista de precios actualizada, se gestionan objetivos a corto y largo plazo, control de bases de datos, pedidos a compras y tareas internas.',
    impactLabel: 'CONTROL & TRAZABILIDAD',
    impactMetric: '100% Centralizado',
    impactSub: 'Todo en un solo lugar',
    impactText: 'Orden total del área: guardias auditables, campañas y precios al día, bases de datos controladas y seguimiento de compras.',
    images: [],
  },
  {
    id: 'analyst-inventario',
    match: /inventario|componente|fábrica|fabrica/i,
    category: 'INVENTARIO & CONTROL IT',
    emoji: '📋',
    color: '#ff4d4d',
    year: '2026',
    badge: 'Planta y Oficinas',
    title: 'Inventario Total de Fábrica',
    tagline: 'Relevamiento completo de cada PC y sus componentes',
    desc: 'Relevamos todos los equipos informáticos de la fábrica, tanto en planta como en oficinas, armando un inventario detallado con todos los componentes de cada PC para tener trazabilidad real, mantenimiento preventivo y mayor seguimiento.',
    impactLabel: 'SEGUIMIENTO DE ACTIVOS',
    impactMetric: '100% Inventariado',
    impactSub: 'Planta + Oficinas',
    impactText: 'Control exacto de hardware y componentes en toda la fábrica para agilizar recambios, garantías y soporte.',
    images: [],
  },
];

const DEFAULT_ANALYST_SLIDES = MILESTONE_TEMPLATES.map(({ match, ...slide }) => slide);

export function createEmptyAnalystSlide() {
  return {
    id: `analyst-${Date.now()}`,
    category: 'ANALISTA DE SISTEMAS',
    emoji: '🧠',
    color: '#38bdf8',
    year: '2026',
    badge: 'Nueva Tarea',
    title: 'Título de la Diapositiva',
    tagline: 'Subtítulo o resumen corto',
    desc: 'Escribí acá la descripción de la tarea, relevamiento o mejora realizada...',
    impactLabel: 'IMPACTO & RESULTADOS',
    impactMetric: '+100%',
    impactSub: 'Resultado clave',
    impactText: 'Describí el impacto operativo o beneficio logrado.',
    images: [],
  };
}

export function loadAnalystSlides() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_ANALYST_SLIDES;
}

export async function fetchAnalystSlides() {
  const remote = await supabaseFetchSlides();
  if (remote) return remote;
  try {
    const res = await fetch('/analyst-slides.json', { cache: 'no-store' });
    if (res.ok) {
      const parsed = await res.json();
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore fetch errors
  }
  return loadAnalystSlides();
}

export function saveAnalystSlides(slides) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(slides));
  } catch {
    // ignore quota errors
  }
  supabaseSaveSlides(slides);
  fetch('/api/analyst/slides', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(slides),
  }).catch(() => {});
}

export function AnalystSlideView({
  slide,
  index,
  total,
  isEditing,
  onToggleEdit,
  onUpdateSlide,
  onNewSlide,
  onDeleteSlide,
}) {
  const shots = slide.images || [];
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isPaused, setIsPaused] = useState(false);
  const [zoomIndex, setZoomIndex] = useState(null);
  const [urlInput, setUrlInput] = useState('');

  useEffect(() => {
    setStep(0);
    setDirection(1);
    setZoomIndex(null);
  }, [slide.id]);

  useEffect(() => {
    if (shots.length <= 1 || isPaused || isEditing) return;
    const id = setInterval(() => {
      setDirection(1);
      setStep((s) => s + 1);
    }, 4500);
    return () => clearInterval(id);
  }, [shots.length, isPaused, isEditing]);

  const updateField = (key, val) => {
    onUpdateSlide({ ...slide, [key]: val });
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files || []);
    files.forEach(async (file) => {
      if (isSupabaseEnabled) {
        const publicUrl = await supabaseUploadImage(file);
        if (publicUrl) {
          onUpdateSlide((prev) => ({
            ...prev,
            images: [...(prev.images || []), publicUrl],
          }));
          return;
        }
      }
      const reader = new FileReader();
      reader.onload = async () => {
        if (typeof reader.result !== 'string') return;
        let imgUrl = reader.result;
        try {
          const res = await fetch('/api/analyst/upload', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ filename: file.name, dataUrl: reader.result }),
          });
          if (res.ok) {
            const data = await res.json();
            if (data?.url) imgUrl = data.url;
          }
        } catch {
          // fallback to dataUrl when running without dev server
        }
        onUpdateSlide((prev) => ({
          ...prev,
          images: [...(prev.images || []), imgUrl],
        }));
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const handleAddUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    onUpdateSlide((prev) => ({
      ...prev,
      images: [...(prev.images || []), trimmed],
    }));
    setUrlInput('');
  };

  const removeImage = (idxToRemove) => {
    onUpdateSlide((prev) => ({
      ...prev,
      images: (prev.images || []).filter((_, i) => i !== idxToRemove),
    }));
  };

  const handleWheel = (e) => {
    if (shots.length <= 1) return;
    if (e.deltaY > 0) {
      setDirection(1);
      setStep((s) => s + 1);
    } else if (e.deltaY < 0) {
      setDirection(-1);
      setStep((s) => s - 1);
    }
  };

  const getSlotProps = (slot, paused) => {
    switch (slot) {
      case 'top':
        return {
          x: paused ? 32 : 24,
          y: paused ? -480 : -445,
          rotate: paused ? 5.5 : 4,
          scale: paused ? 0.88 : 0.84,
          opacity: paused ? 0.72 : 0.45,
          zIndex: 2,
        };
      case 'center':
        return {
          x: 8,
          y: 0,
          rotate: 1,
          scale: paused ? 1.02 : 1,
          opacity: 1,
          zIndex: 10,
        };
      case 'bottom':
        return {
          x: paused ? -8 : -4,
          y: paused ? 480 : 445,
          rotate: paused ? -3 : -2,
          scale: paused ? 0.88 : 0.84,
          opacity: paused ? 0.72 : 0.45,
          zIndex: 2,
        };
      default:
        return {};
    }
  };

  const visibleItems = useMemo(() => {
    if (shots.length === 0) return [];
    const makeItem = (shotIdx, virtualIdx, slot) => ({
      virtualIndex: virtualIdx,
      shotIndex: shotIdx,
      src: shots[shotIdx],
      slot,
    });
    if (shots.length === 1) return [makeItem(0, 0, 'center')];
    if (shots.length === 2) {
      const currIdx = ((step % 2) + 2) % 2;
      const otherIdx = (currIdx + 1) % 2;
      return [makeItem(currIdx, step, 'center'), makeItem(otherIdx, step + 1, 'bottom')];
    }
    const len = shots.length;
    const prevIdx = (((step - 1) % len) + len) % len;
    const currIdx = ((step % len) + len) % len;
    const nextIdx = (((step + 1) % len) + len) % len;
    return [
      makeItem(prevIdx, step - 1, 'top'),
      makeItem(currIdx, step, 'center'),
      makeItem(nextIdx, step + 1, 'bottom'),
    ];
  }, [shots, step]);

  const numStr = String(index + 1).padStart(2, '0');

  return (
    <section
      className={`slide project analyst-slide ${isEditing ? 'is-editing' : ''}`}
      style={{ '--c': slide.color || '#38bdf8' }}
    >
      <div className="num">{numStr}</div>

      {/* Floating Toolbar */}
      <div className="analyst-toolbar">
        <span className="analyst-role-pill">
          🧠 Analista · {index + 1}/{total}{isSupabaseEnabled ? ' · ☁️' : ''}
        </span>
        <button type="button" className="analyst-tool-btn" onClick={onNewSlide} title="Crear nueva diapositiva">
          ＋ Nueva
        </button>
        <button
          type="button"
          className={`analyst-tool-btn ${isEditing ? 'active-save' : ''}`}
          onClick={onToggleEdit}
          title={isEditing ? 'Terminar edición' : 'Editar directamente en la diapositiva'}
        >
          {isEditing ? '✅ Listo' : '✏️ Editar'}
        </button>
        {isEditing && (
          <div className="analyst-toolbar-colors" title="Color de acento">
            {COLOR_PRESETS.map((c) => (
              <button
                key={c.value}
                type="button"
                className={`color-dot-btn sm ${slide.color === c.value ? 'active' : ''}`}
                style={{ background: c.value }}
                onClick={() => updateField('color', c.value)}
                title={c.label}
              />
            ))}
          </div>
        )}
        {total > 1 && (
          <button
            type="button"
            className="analyst-tool-btn danger"
            onClick={onDeleteSlide}
            title="Eliminar esta diapositiva"
          >
            🗑️
          </button>
        )}
      </div>

      {/* Left Column: Inline Editable Info */}
      <motion.div
        className="info"
        initial={{ opacity: 0, x: -24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="proj-meta-row">
          {isEditing ? (
            <>
              <span className="cat-pill inline-edit-pill">
                <input
                  className="inline-input emoji-input"
                  value={slide.emoji || ''}
                  onChange={(e) => updateField('emoji', e.target.value)}
                  placeholder="🧠"
                  aria-label="Emoji"
                />
                <input
                  className="inline-input cat-input"
                  value={slide.category || ''}
                  onChange={(e) => updateField('category', e.target.value)}
                  placeholder="CATEGORÍA"
                  aria-label="Categoría"
                />
              </span>
              <input
                className="inline-input year-pill inline-year-input"
                value={slide.year || ''}
                onChange={(e) => updateField('year', e.target.value)}
                placeholder="2026"
                aria-label="Año"
              />
              <input
                className="inline-input duration-pill inline-badge-input"
                value={slide.badge || ''}
                onChange={(e) => updateField('badge', e.target.value)}
                placeholder="Etiqueta destacada"
                aria-label="Etiqueta destacada"
              />
            </>
          ) : (
            <>
              <span className="cat-pill">
                <span>{slide.emoji || '🧠'}</span> {slide.category || 'ANALISTA DE SISTEMAS'}
              </span>
              {slide.year && <span className="year-pill">{slide.year}</span>}
              {slide.badge && (
                <span className="duration-pill">
                  ⚡ <strong>{slide.badge}</strong>
                </span>
              )}
            </>
          )}
        </div>

        {isEditing ? (
          <input
            className="inline-input inline-h2"
            value={slide.title || ''}
            onChange={(e) => updateField('title', e.target.value)}
            placeholder="Título de la diapositiva..."
          />
        ) : (
          <h2>{slide.title}</h2>
        )}

        {isEditing ? (
          <input
            className="inline-input inline-tagline"
            value={slide.tagline || ''}
            onChange={(e) => updateField('tagline', e.target.value)}
            placeholder="Subtítulo o tagline..."
          />
        ) : (
          slide.tagline && <p className="tagline">{slide.tagline}</p>
        )}

        {isEditing ? (
          <textarea
            className="inline-input inline-desc"
            rows={4}
            value={slide.desc || ''}
            onChange={(e) => updateField('desc', e.target.value)}
            placeholder="Descripción detallada de la tarea..."
          />
        ) : (
          slide.desc && <p className="desc">{slide.desc}</p>
        )}

        {(isEditing || slide.impactText || slide.impactMetric) && (
          <div className="impact-box">
            <div className="impact-box-head">
              {isEditing ? (
                <>
                  <input
                    className="inline-input inline-impact-label"
                    value={slide.impactLabel || ''}
                    onChange={(e) => updateField('impactLabel', e.target.value)}
                    placeholder="IMPACTO & RESULTADOS"
                  />
                  <input
                    className="inline-input inline-impact-sub"
                    value={slide.impactSub || ''}
                    onChange={(e) => updateField('impactSub', e.target.value)}
                    placeholder="Etiqueta breve"
                  />
                </>
              ) : (
                <>
                  <span className="impact-head-label">
                    📈 {slide.impactLabel || 'IMPACTO & RESULTADOS'}:
                  </span>
                  {slide.impactSub && <span className="impact-sub-badge">{slide.impactSub}</span>}
                </>
              )}
            </div>
            <div className="impact-box-body">
              <div className="impact-text-col">
                {isEditing ? (
                  <>
                    <div className="impact-metric-row">
                      <input
                        className="inline-input inline-metric-pill"
                        value={slide.impactMetric || ''}
                        onChange={(e) => updateField('impactMetric', e.target.value)}
                        placeholder="Ej: 99.9%"
                      />
                    </div>
                    <input
                      className="inline-input inline-impact-desc"
                      value={slide.impactText || ''}
                      onChange={(e) => updateField('impactText', e.target.value)}
                      placeholder="Texto de impacto o resultado logrado..."
                    />
                  </>
                ) : (
                  <>
                    {slide.impactMetric && (
                      <div className="impact-metric-row">
                        <span className="impact-metric-pill">{slide.impactMetric}</span>
                      </div>
                    )}
                    {slide.impactText && <p className="impact-desc-text">{slide.impactText}</p>}
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </motion.div>

      {/* Right Column: Interactive 3D Stacked Gallery + Inline Photo Controls */}
      <motion.div
        className="visual project-deck-visual"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: 0.12 }}
      >
        {isEditing ? (
          <div className="inline-photos-panel">
            <div className="inline-photos-top">
              <label className="analyst-upload-btn">
                📁 ＋ Subir fotos
                <input type="file" accept="image/*" multiple onChange={handleFileUpload} hidden />
              </label>
              <div className="inline-url-group">
                <input
                  type="text"
                  className="inline-url-input"
                  placeholder="O pegar URL / ruta (/shots/...)"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddUrl();
                    }
                  }}
                />
                <button type="button" className="analyst-tool-btn" onClick={handleAddUrl}>
                  ＋
                </button>
              </div>
            </div>

            {shots.length > 0 ? (
              <div className="inline-photos-grid">
                {shots.map((src, i) => (
                  <div key={i} className="inline-photo-card">
                    <img src={src} alt={`Foto ${i + 1}`} />
                    <span className="inline-photo-num">{i + 1}</span>
                    <button
                      type="button"
                      className="inline-photo-del"
                      onClick={() => removeImage(i)}
                      title="Quitar foto"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <label className="inline-photos-dropzone">
                <span className="dropzone-icon">🖼️</span>
                <strong>Subí tus fotos acá</strong>
                <span>Podés seleccionar varias imágenes a la vez</span>
                <input type="file" accept="image/*" multiple onChange={handleFileUpload} hidden />
              </label>
            )}
          </div>
        ) : shots.length > 0 ? (
          <div
            className="project-stack-wrapper"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onWheel={handleWheel}
          >
            <div className="project-stack-deck">
              <AnimatePresence initial={false}>
                {visibleItems.map((item) => (
                  <motion.div
                    key={item.virtualIndex}
                    className={`stack-card is-horizontal ${
                      item.slot === 'center'
                        ? 'card-layer-center'
                        : item.slot === 'top'
                        ? 'card-layer-top'
                        : 'card-layer-bottom'
                    }`}
                    initial={
                      direction > 0
                        ? { x: 36, y: -380, rotate: 6, scale: 0.72, opacity: 0 }
                        : { x: -14, y: 380, rotate: -4, scale: 0.72, opacity: 0 }
                    }
                    animate={getSlotProps(item.slot, isPaused)}
                    exit={
                      direction > 0
                        ? { x: -14, y: 380, rotate: -4, scale: 0.72, opacity: 0 }
                        : { x: 36, y: -380, rotate: 6, scale: 0.72, opacity: 0 }
                    }
                    whileHover={
                      item.slot !== 'center'
                        ? { scale: 0.88, opacity: 0.85, transition: { duration: 0.2 } }
                        : undefined
                    }
                    transition={{ type: 'spring', stiffness: 220, damping: 24, mass: 0.8 }}
                    onClick={() => {
                      if (item.slot === 'top') {
                        setDirection(1);
                        setStep((s) => s + 1);
                      } else if (item.slot === 'bottom') {
                        setDirection(-1);
                        setStep((s) => s - 1);
                      } else {
                        setZoomIndex(item.shotIndex);
                      }
                    }}
                    title={
                      item.slot === 'center'
                        ? 'Clic para pantalla completa'
                        : 'Clic para rotar al centro'
                    }
                  >
                    <img
                      className="hero-shot-stacked"
                      src={item.src}
                      alt={`${slide.title} - Imagen ${item.shotIndex + 1}`}
                    />
                    {item.slot !== 'center' && <div className="card-layer-sheen" />}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        ) : (
          <div className="analyst-empty-visual" onClick={onToggleEdit} title="Clic para editar y agregar fotos">
            <div className="orb">{slide.emoji || '🧠'}</div>
            <span className="analyst-add-photo-hint">＋ Clic para agregar fotos</span>
          </div>
        )}
      </motion.div>

      {/* Lightbox */}
      <AnimatePresence>
        {zoomIndex !== null && shots[zoomIndex] && (
          <motion.div
            className="lightbox-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomIndex(null)}
          >
            <button
              type="button"
              className="lightbox-close-btn"
              onClick={() => setZoomIndex(null)}
              aria-label="Cerrar"
            >
              ✕
            </button>
            <div className="lightbox-image-wrapper" onClick={(e) => e.stopPropagation()}>
              <img src={shots[zoomIndex]} alt={slide.title} className="lightbox-img" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}


/* ============================================================
   Analista de Sistemas — Full Parallel Deck Slides (Projector-Ready)
   ============================================================ */

export function AnalystCover({ slidesCount, onGo }) {
  return (
    <section className="slide cover">
      <motion.div
        className="cover-content"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="brand-badge">
          <span className="brand-dot-pulse">
            <span className="brand-dot-core" style={{ background: '#38bdf8', boxShadow: '0 0 8px #38bdf8' }} />
            <span className="brand-dot-ring" style={{ background: 'rgba(56, 189, 248, 0.45)' }} />
          </span>
          <span className="brand-badge-company">Mi Gusto</span>
          <span className="brand-badge-divider">·</span>
          <span className="brand-badge-label">Analista de Sistemas & Infraestructura</span>
        </div>

        <h1>
          Sistemas &amp; <span>Continuidad Operativa.</span>
        </h1>
        <p className="lead">
          Infraestructura, redes, soporte técnico y relevamiento funcional para sostener la operación diaria de planta, oficinas y sucursales.
        </p>

        <div className="cover-quick-actions">
          <button className="btn-brand" onClick={() => onGo(3)}>
            📋 Ver Tareas ({slidesCount})
          </button>
          <button className="btn-secondary" onClick={() => onGo(1)}>
            📊 Timeline
          </button>
          <button className="btn-secondary" onClick={() => onGo(2)}>
            🎯 Hitos
          </button>
        </div>

        <div className="stats">
          <div className="stat" style={{ '--c': '#38bdf8' }}>
            <div className="stat-top"><strong>24/7</strong><span className="stat-icon">🖥️</span></div>
            <div className="stat-info">
              <span className="stat-label">Soporte &amp; Redes</span>
              <span className="stat-desc">Planta, oficinas y locales</span>
            </div>
          </div>
          <div className="stat" style={{ '--c': '#3dd6a5' }}>
            <div className="stat-top"><strong>99.9%</strong><span className="stat-icon">🔌</span></div>
            <div className="stat-info">
              <span className="stat-label">Infraestructura</span>
              <span className="stat-desc">Racks, NAS, routers y enlaces</span>
            </div>
          </div>
          <div className="stat" style={{ '--c': '#ffb020' }}>
            <div className="stat-top"><strong>+10</strong><span className="stat-icon">📊</span></div>
            <div className="stat-info">
              <span className="stat-label">Áreas Asistidas</span>
              <span className="stat-desc">Relevamiento y procesos</span>
            </div>
          </div>
          <div className="stat" style={{ '--c': '#b070ff' }}>
            <div className="stat-top"><strong>{slidesCount}</strong><span className="stat-icon">📋</span></div>
            <div className="stat-info">
              <span className="stat-label">Casos Cargados</span>
              <span className="stat-desc">Diapositivas editables</span>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="cover-visual">
        <div className="cover-logo-wrapper">
          <img src="/logo.png" alt="Mi Gusto Sistemas" className="cover-logo" />
        </div>
      </div>
    </section>
  );
}

export function AnalystTimeline({ slides, onGo }) {
  const items = [
    { period: 'Q2 2025', title: 'Diagnóstico & Relevamiento Inicial', sub: 'Mapeo de redes, equipos y puntos críticos', color: '#38bdf8', icon: '🔍' },
    { period: 'Q3 2025', title: 'Ordenamiento de Infraestructura', sub: 'Armado de rack, NAS, switch y cableado', color: '#3dd6a5', icon: '🖥️' },
    { period: 'Q4 2025', title: 'Estandarización de Soporte', sub: 'Protocolos de respuesta en sucursales y planta', color: '#ffb020', icon: '🛠️' },
    { period: 'Q1–Q2 2026', title: 'Escalabilidad & Continuidad', sub: 'Soporte en eventos masivos y nuevas aperturas', color: '#b070ff', icon: '📡' },
    { period: 'Q3–Q4 2026', title: 'Optimización & Gobierno IT', sub: 'Documentación, backups y prevención de incidentes', color: '#ff4d4d', icon: '🛡️' },
  ];

  return (
    <section className="slide milestones-slide milestones-projector">
      <header className="milestones-header">
        <h1>Timeline <span>Analista de Sistemas</span></h1>
      </header>

      <div className="milestones-grid">
        {items.map((it, idx) => (
          <motion.article
            key={idx}
            className="milestone-card milestone-card-clean"
            style={{ '--c': it.color }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08 + idx * 0.07 }}
          >
            <div className="milestone-clean-top">
              <span className="milestone-clean-icon">{it.icon}</span>
              <span className="milestone-clean-phase">{it.period}</span>
            </div>
            <div className="milestone-clean-main">
              <h3 className="milestone-clean-title">{it.title}</h3>
              <p className="milestone-clean-sub">{it.sub}</p>
            </div>
            <div className="milestone-clean-kpi" style={{ color: it.color }}>
              Etapa 0{idx + 1}
            </div>
          </motion.article>
        ))}
      </div>

      <div className="roi-clean-footer">
        <div className="milestones-takeaway">
          <strong>{slides.length} casos documentados</strong> · Evolución continua de infraestructura y soporte
        </div>
        <button className="btn-brand" onClick={() => onGo(3)}>
          📋 Ver Tareas →
        </button>
      </div>
    </section>
  );
}

export function AnalystMilestones({ slides = [], onGo, onEnsureSlide }) {
  const hitos = [
    { templateId: 'analyst-rack', phase: '01 · 2025', icon: '🖥️', color: '#38bdf8', title: 'Armado de Rack', sub: 'Orden de red, NAS y enlaces', kpi: '100% Estandarizado' },
    { templateId: 'analyst-soporte', phase: '02 · 2025–2026', icon: '🤖', color: '#3dd6a5', title: 'Soporte Ágil + Bot IA', sub: 'De 5–15 min a < 1 min · Bot de guardia en 1° nivel y aviso por privado', kpi: '< 1 min · 24/7' },
    { templateId: 'analyst-equipos', phase: '03 · 2026', icon: '💻', color: '#ffb020', title: 'Equipos en Toda la Planta', sub: 'Relevamiento sector por sector y recambio', kpi: 'Planta Optimizada' },
    { templateId: 'analyst-sistema-propio', phase: '04 · 2026', icon: '🧩', color: '#b070ff', title: 'Sistema Propio de Sistemas', sub: 'Guardias, campañas, precios, objetivos, DB y compras', kpi: 'Gestión Centralizada' },
    { templateId: 'analyst-inventario', phase: '05 · 2026', icon: '📋', color: '#ff4d4d', title: 'Inventario Total de Fábrica', sub: 'Planta y oficinas: relevamiento de cada PC y componentes', kpi: '100% Inventariado' },
  ];

  const openMilestoneSlide = (hito) => {
    const tpl = MILESTONE_TEMPLATES.find((t) => t.id === hito.templateId);
    if (!tpl) return;
    const foundIdx = slides.findIndex(
      (s) => s.id === tpl.id || tpl.match.test(`${s.title || ''} ${s.tagline || ''}`)
    );
    if (foundIdx !== -1) {
      if (onGo) onGo(3 + foundIdx);
      return;
    }
    if (onEnsureSlide) {
      const { match, ...newSlide } = tpl;
      onEnsureSlide(newSlide);
    }
  };

  return (
    <section className="slide milestones-slide milestones-projector">
      <header className="milestones-header">
        <h1>Hitos Clave <span>Analista de Sistemas</span></h1>
      </header>

      <div className="milestones-grid">
        {hitos.map((h, idx) => (
          <motion.article
            key={idx}
            className="milestone-card milestone-card-clean"
            style={{ '--c': h.color, cursor: 'pointer' }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08 + idx * 0.07 }}
            onClick={() => openMilestoneSlide(h, idx)}
            title={`Clic para ver detalle de ${h.title}`}
          >
            <div className="milestone-clean-top">
              <span className="milestone-clean-icon">{h.icon}</span>
              <span className="milestone-clean-phase">{h.phase}</span>
            </div>
            <div className="milestone-clean-main">
              <h3 className="milestone-clean-title">{h.title}</h3>
              <p className="milestone-clean-sub">{h.sub}</p>
            </div>
            <div className="milestone-clean-kpi" style={{ color: h.color }}>
              {h.kpi}
            </div>
          </motion.article>
        ))}
      </div>

      <div className="milestones-takeaway">
        <strong>Base operativa sólida</strong> · Infraestructura ordenada · Respuesta inmediata
      </div>
    </section>
  );
}

export function AnalystRoi({ onGoSeniority }) {
  const kpis = [
    { color: '#3dd6a5', icon: '🛡️', metric: '-70%', title: 'Menos Caídas', sub: 'Prevención y orden de red' },
    { color: '#38bdf8', icon: '🤖', metric: '< 1 min', title: 'Soporte + Bot IA', sub: 'Antes 5–15 min · Resuelve en 1° nivel' },
    { color: '#ffb020', icon: '💼', metric: '$0', title: 'Sin Abonos Externos', sub: 'Gestión IT 100% in-house' },
    { color: '#ff4d4d', icon: '📈', metric: '99.9%', title: 'Continuidad', sub: 'Planta y sucursales activas' },
  ];

  return (
    <section className="slide roi-slide roi-projector">
      <header className="roi-header">
        <h1>Retorno &amp; Ahorro <span>Sistemas</span></h1>
      </header>

      <div className="roi-clean-grid">
        {kpis.map((k, idx) => (
          <motion.article
            key={idx}
            className="roi-clean-card"
            style={{ '--c': k.color }}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08 + idx * 0.07 }}
          >
            <span className="roi-clean-icon">{k.icon}</span>
            <div className="roi-clean-metric" style={{ color: k.color }}>{k.metric}</div>
            <h3 className="roi-clean-title">{k.title}</h3>
            <p className="roi-clean-sub">{k.sub}</p>
          </motion.article>
        ))}
      </div>

      <div className="roi-clean-compare">
        <div className="roi-compare-col external">
          <h4>Soporte Tercerizado</h4>
          <ul>
            <li><span className="cross-icon">✕</span> Abonos mensuales en USD por visita</li>
            <li><span className="cross-icon">✕</span> Demoras de 24 a 48 hs ante fallas</li>
            <li><span className="cross-icon">✕</span> Desconocimiento de la operación interna</li>
          </ul>
        </div>
        <div className="roi-compare-col inhouse">
          <h4>Analista In-House Mi Gusto</h4>
          <ul>
            <li><span className="check-icon">✓</span> Atención inmediata en planta y locales</li>
            <li><span className="check-icon">✓</span> Mantenimiento preventivo y orden real</li>
            <li><span className="check-icon">✓</span> Control total de equipos, red y datos</li>
          </ul>
        </div>
      </div>

      <div className="roi-clean-footer">
        <div className="milestones-takeaway">
          <strong>Operación sin frenos</strong> · Ahorro en soporte externo · Control total
        </div>
        <button className="btn-brand" onClick={onGoSeniority}>
          ⭐ Ver Seniority →
        </button>
      </div>
    </section>
  );
}

export function AnalystSeniority() {
  const phases = [
    {
      phase: 'FASE 01 · 2025',
      icon: '🛠️',
      color: '#38bdf8',
      role: 'Soporte Técnico & Diagnóstico',
      items: ['Resolución de incidentes diarios', 'Relevamiento de red y equipos', 'Atención directa a usuarios'],
    },
    {
      phase: 'FASE 02 · 2025–2026',
      icon: '🖥️',
      color: '#3dd6a5',
      role: 'Analista de Sistemas & Infraestructura',
      items: ['Armado y ordenamiento de racks', 'Relevamiento funcional inter-áreas', 'Estandarización de accesos y redes'],
    },
    {
      phase: 'FASE 03 · 2026',
      icon: '⭐',
      color: '#b070ff',
      role: 'Referente de Sistemas & Continuidad',
      items: ['Autonomía plena en infraestructura', 'Soporte crítico en eventos y aperturas', 'Planificación tecnológica 2027'],
    },
  ];

  return (
    <section className="slide seniority-slide seniority-projector">
      <div className="seniority-header">
        <div className="seniority-header-left">
          <h1>Evolución <span>Analista de Sistemas</span></h1>
        </div>
      </div>

      <div className="seniority-clean-grid">
        {phases.map((p, idx) => (
          <motion.article
            key={idx}
            className="seniority-clean-card"
            style={{ '--c': p.color }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08 + idx * 0.08 }}
          >
            <div className="milestone-clean-top">
              <span className="milestone-clean-icon">{p.icon}</span>
              <span className="milestone-clean-phase">{p.phase}</span>
            </div>
            <h3 className="seniority-clean-role">{p.role}</h3>
            <ul className="seniority-clean-list">
              {p.items.map((it, i) => (
                <li key={i}><span style={{ color: p.color }}>✓</span><span>{it}</span></li>
              ))}
            </ul>
          </motion.article>
        ))}
      </div>

      <div className="milestones-takeaway">
        <strong>De soporte reactivo a referente de sistemas</strong> · Autonomía y prevención
      </div>
    </section>
  );
}

export function AnalystVision() {
  const pillars = [
    { num: '01', horizon: 'Q1–Q2 2027', icon: '📡', color: '#38bdf8', title: 'Monitoreo Proactivo', sub: 'Alertas antes de que falle un servicio', kpi: '24/7 Visible' },
    { num: '02', horizon: 'Q2–Q3 2027', icon: '🔌', color: '#3dd6a5', title: 'Alta Disponibilidad', sub: 'Redundancia de internet y energía', kpi: '0 Cortes' },
    { num: '03', horizon: 'Q3–Q4 2027', icon: '🛡️', color: '#ffb020', title: 'Seguridad & Backups', sub: 'Respaldos automáticos y accesos seguros', kpi: '100% Protegido' },
    { num: '04', horizon: '2027 Continuo', icon: '📋', color: '#b070ff', title: 'Estándar de Locales', sub: 'Kit técnico replicable en cada apertura', kpi: 'Escala Rápida' },
  ];

  return (
    <section className="slide vision-slide vision-projector">
      <header className="vision-header">
        <h1>Visión 2027: <span>Sistemas &amp; Infraestructura</span></h1>
      </header>

      <div className="vision-clean-grid">
        {pillars.map((p, idx) => (
          <motion.article
            key={p.num}
            className="milestone-card milestone-card-clean"
            style={{ '--c': p.color }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08 + idx * 0.07 }}
          >
            <div className="milestone-clean-top">
              <span className="milestone-clean-icon">{p.icon}</span>
              <span className="milestone-clean-phase">{p.num} · {p.horizon}</span>
            </div>
            <div className="milestone-clean-main">
              <h3 className="milestone-clean-title">{p.title}</h3>
              <p className="milestone-clean-sub">{p.sub}</p>
            </div>
            <div className="milestone-clean-kpi" style={{ color: p.color }}>
              {p.kpi}
            </div>
          </motion.article>
        ))}
      </div>

      <div className="milestones-takeaway">
        <strong>Infraestructura preparada para crecer</strong> · Cero improvisación · Control total
      </div>
    </section>
  );
}
