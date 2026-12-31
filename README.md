# NexoKora — Sitio Web Oficial

Sitio web estático de **NexoKora** (`nexokora.com`), desarrollado con HTML, CSS y JavaScript puro (sin dependencias ni paso de compilación).

## Estructura del proyecto

```text
kora-digital/
├── index.html                  # Página principal (/)
├── styles.css                  # Estilos principales
├── script.js                   # Interactividad principal
├── invitaciones/               # Landing de invitaciones digitales (/invitaciones/)
├── invitaciones-bodas/         # Invitaciones de bodas (/invitaciones-bodas/)
├── invitaciones-15-anos/       # Invitaciones de 15 años (/invitaciones-15-anos/)
├── web-clinicas/               # Landing para clínicas (/web-clinicas/)
├── CNAME                       # Dominio personalizado para GitHub Pages (nexokora.com)
├── robots.txt                  # Reglas para buscadores
└── sitemap.xml                 # Mapa del sitio
```

## Cómo correr el servidor local

### Opción 1: Python (recomendada)

Asegúrate de tener Python 3 instalado y ejecuta desde la raíz del proyecto:

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

Luego abre en tu navegador:

- Página principal: `http://127.0.0.1:8000/`
- Invitaciones: `http://127.0.0.1:8000/invitaciones/`
- Invitaciones bodas: `http://127.0.0.1:8000/invitaciones-bodas/`
- Invitaciones 15 años: `http://127.0.0.1:8000/invitaciones-15-anos/`
- Web clínicas: `http://127.0.0.1:8000/web-clinicas/`

Para detener el servidor, presiona `Ctrl + C` en la terminal.

> Si el puerto `8000` está ocupado, cámbialo por otro (por ejemplo `8080`):
> ```powershell
> python -m http.server 8080 --bind 127.0.0.1
> ```

### Opción 2: Node.js (`npx`)

Si prefieres usar Node.js:

```powershell
npx serve .
```

### Opción 3: VS Code (Live Server)

1. Instala la extensión **Live Server** en VS Code.
2. Haz clic derecho sobre `index.html` y selecciona **Open with Live Server**.

## Despliegue

El proyecto está configurado para publicarse directamente como sitio estático (por ejemplo, en **GitHub Pages** usando el archivo `CNAME` con el dominio `nexokora.com`). Cualquier cambio subido a la rama publicada se refleja automáticamente sin pasos de build.
