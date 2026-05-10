# Financial Tracker App

> Proyecto final · **UC3M · Aplicaciones Móviles** · Miguel Prieto Lezana

Aplicación web financiera en **Angular 20** que permite consultar cotizaciones
de acciones y criptomonedas en tiempo real mediante **Financial Modeling Prep**,
guardar activos favoritos y acceder desde móvil y escritorio.

---

## 🎯 Requisitos cubiertos

| Requisito evaluación | ✅ |
|----------------------|---|
| Aplicación Angular accesible por internet | Sí — desplegada en Vercel |
| Consulta de datos externos | Sí — API Financial Modeling Prep (JSON) |
| Persistencia (LocalStorage válida como BBDD) | Sí — favoritos, última búsqueda, historial, tema |
| Mínimo 2 niveles de navegación | Sí — Home → Detalle, Home → Favoritos → Detalle |
| Diseño responsive | Sí — mobile-first, Angular Material |

---

## 🧱 Stack tecnológico

- **Frontend**: Angular 20 (standalone components + Signals + lazy loading)
- **UI**: Angular Material (paleta *azure-blue*) + SCSS
- **API**: [Financial Modeling Prep](https://site.financialmodelingprep.com/) (REST / JSON)
- **Persistencia**: `LocalStorage` (sin backend)
- **Despliegue**: Vercel (hosting estático + SPA rewrites)
- **IDE**: Visual Studio Code

---

## 🚀 Cómo ejecutar en local

```bash
npm install
npm start
```

La app arranca en `http://localhost:4200`.

> La API key está en `src/environments/environment.ts`.
> Para usar una clave propia regístrate en:
> https://site.financialmodelingprep.com/developer/docs

---

## 📦 Build de producción

```bash
npm run build
```

El bundle se genera en `dist/financial-tracker/browser/`.

---

## 🧭 Estructura

```
src/app/
├── app.config.ts              # HttpClient, router, animations
├── app.routes.ts              # 3 rutas con lazy loading
├── app.ts / .html / .scss     # Shell: toolbar + router-outlet + footer
├── core/
│   ├── models/asset.ts
│   └── services/
│       ├── finance-api.service.ts     # FMP API + cache 15 min
│       ├── favorites.service.ts       # LocalStorage + Signals
│       ├── search-history.service.ts  # Última búsqueda + historial
│       └── theme.service.ts           # Preferencia claro/oscuro
├── features/
│   ├── home/         # Buscador, chips de populares, historial
│   ├── detail/       # Cotización completa + favorito + refresh
│   └── favorites/    # Grid de tarjetas con cotización actualizada
└── shared/
    └── confirm-dialog/
```

---

## 🔐 Decisiones sobre datos y privacidad

- **No se recogen datos personales** (nombre, email, ubicación…).
- **LocalStorage** se usa solo para:
  - `ft_favorites_v1` — lista de tickers favoritos
  - `ft_last_search_v1` — último ticker consultado
  - `ft_history_v1` — 10 últimos tickers consultados
  - `ft_theme_v1` — preferencia claro/oscuro
- **No se usan cookies de seguimiento ni analíticas.**
- Cumple **RGPD / LO 3/2018**: no hay tratamiento de datos personales.

---

## 🌐 API externa — Financial Modeling Prep

| Campo | Valor |
|-------|-------|
| URL base | `https://financialmodelingprep.com/stable/` |
| Autenticación | API Key por query param (`apikey`) |
| Formato respuesta | JSON |
| Frecuencia de consulta | Bajo demanda (solo al buscar / refrescar) |
| Cache cliente | 15 minutos en memoria (reduce consumo de cuota) |
| Limitaciones plan gratuito | 250 req/día |
| Endpoint usado | `/stable/quote?symbol=AAPL` (stocks + crypto con sufijo USD) |

---

## ☁️ Despliegue en Vercel

1. Subir el proyecto a GitHub.
2. En Vercel: **New Project → Import repo**.
3. Vercel detecta `vercel.json` automáticamente.
4. Deploy. URL pública generada al instante.

Configuración (en `vercel.json`):
- `buildCommand`: `npm run build -- --configuration=production`
- `outputDirectory`: `dist/financial-tracker/browser`
- `rewrites`: todas las rutas → `index.html` (necesario para el SPA router)
