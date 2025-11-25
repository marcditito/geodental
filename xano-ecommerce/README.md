# 🛒 E-Commerce Xano - Proyecto Full Stack

[![React](https://img.shields.io/badge/React-19.1-blue)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue)](https://www.typescriptlang.org/)
[![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3-purple)](https://getbootstrap.com/)
[![Vite](https://img.shields.io/badge/Vite-7.1-yellow)](https://vitejs.dev/)

## 📋 Descripción General

Aplicación web de comercio electrónico desarrollada con **React**, **TypeScript**, **Vite**, **Bootstrap 5** y **React Router DOM**, conectada a un backend REST de **Xano**. La aplicación incluye dos tipos de usuario (Cliente y Admin) y permite la gestión completa de productos, usuarios y pagos simulados.

> **✅ VERIFICACIÓN DE REQUISITOS:**  
> Este proyecto cumple con el **100% de los requisitos funcionales y técnicos** especificados.  
> 📄 Ver [Verificación Completa de Cumplimiento](./REQUIREMENTS_COMPLIANCE.md) | ⚡ [Verificación Rápida](./QUICK_COMPLIANCE_CHECK.md)

## 📚 Documentación Adicional

- ⚡ **[Verificación Rápida de Cumplimiento](./QUICK_COMPLIANCE_CHECK.md)** - Estado de requisitos
- 📋 **[Verificación Completa](./REQUIREMENTS_COMPLIANCE.md)** - Cumplimiento detallado
- 📖 [Guía de Inicio Rápido](./QUICK_START.md) - Comienza en 3 minutos
- ✅ [Checklist del Proyecto](./CHECKLIST.md) - Estado del desarrollo
- 🧪 [Guía de Testing](./TESTING_GUIDE.md) - Cómo probar todo
- 🚀 [Guía de Despliegue](./DEPLOYMENT.md) - Deploy a producción
- 📊 [Resumen del Proyecto](./PROJECT_SUMMARY.md) - Métricas y evaluación
- 📁 [Estructura del Proyecto](./PROJECT_STRUCTURE.md) - Organización de archivos

## 🚀 Tecnologías Utilizadas

- **Frontend:**
  - React 19 con TypeScript
  - Vite (build tool)
  - React Router DOM v7
  - Bootstrap 5.3
  - Bootstrap Icons
  - Context API para manejo de estado global

- **Backend:**
  - Xano (Backend as a Service)
  - API REST con autenticación JWT
  - Almacenamiento de imágenes

## 📁 Estructura del Proyecto

```
src/
├── pages/              # Páginas principales
│   ├── admin/         # Páginas de administración
│   │   ├── AdminProductsPage.jsx
│   │   ├── AdminUsersPage.jsx
│   │   └── AdminOrdersPage.jsx
│   ├── HomePage.jsx
│   ├── ProductsPage.jsx
│   ├── CartPage.jsx
│   ├── ProfilePage.jsx
│   └── OrdersPage.jsx
├── components/         # Componentes reutilizables
│   ├── auth/          # Componentes de autenticación
│   │   ├── Login.jsx
│   │   └── Register.jsx
│   ├── layout/        # Componentes de diseño
│   │   ├── Header.jsx
│   │   └── Footer.jsx
│   ├── products/      # Componentes de productos
│   └── profile/       # Componentes de perfil
├── context/           # Context API
│   └── AuthContext.jsx
├── services/          # Servicios de API
│   └── api.js
├── assets/            # Recursos estáticos
├── App.tsx            # Componente principal
└── main.tsx           # Punto de entrada
```

## ⚙️ Instalación y Ejecución

### Prerrequisitos

- Node.js (versión 16 o superior)
- npm o yarn
- Git

### Pasos de Instalación

1. **Clonar el repositorio:**
   ```bash
   git clone <URL_DEL_REPOSITORIO>
   cd xano-ecommerce
   ```

2. **Instalar dependencias:**
   ```bash
   npm install
   ```

3. **Ejecutar en modo desarrollo:**
   ```bash
   npm run dev
   ```
   La aplicación estará disponible en `http://localhost:5173`

4. **Compilar para producción:**
   ```bash
   npm run build
   ```

5. **Vista previa de la compilación:**
   ```bash
   npm run preview
   ```

## 🔐 Usuarios de Prueba

### Usuario Administrador
- **Email:** admin@example.com
- **Password:** admin123
- **Rol:** Administrador

### Usuario Cliente
- **Email:** cliente@example.com
- **Password:** cliente123
- **Rol:** Cliente

## 🌐 Backend - Xano

### API Groups Utilizadas

El proyecto utiliza dos API Groups de Xano:

1. **Authentication API** (`api:8P9P9l8s`)
   - Base URL: `https://x8ki-letl-twmt.n7.xano.io/api:8P9P9l8s`
   - Endpoints:
     - `POST /auth/login` - Iniciar sesión
     - `POST /auth/signup` - Registrar usuario
     - `GET /auth/me` - Obtener perfil del usuario
     - `GET /auth/user` - Listar todos los usuarios (Admin)
     - `PATCH /user/{id}` - Actualizar usuario
     - `PATCH /user/me` - Actualizar perfil propio

2. **Store API** (`api:KFm0Cm0r`)
   - Base URL: `https://x8ki-letl-twmt.n7.xano.io/api:KFm0Cm0r`
   - Endpoints:
     - `GET /product` - Listar productos
     - `GET /product/{id}` - Obtener un producto
     - `POST /product` - Crear producto (Admin)
     - `PATCH /product/{id}` - Actualizar producto (Admin)
     - `DELETE /product/{id}` - Eliminar producto (Admin)
     - `POST /upload_image` - Subir imagen
     - `GET /cart_item` - Obtener items del carrito
     - `POST /cart_item` - Agregar al carrito
     - `PATCH /cart_item/{id}` - Actualizar cantidad
     - `DELETE /cart_item/{id}` - Eliminar del carrito
     - `GET /order` - Listar órdenes
     - `POST /order` - Crear orden
     - `PATCH /order/{id}` - Actualizar estado de orden (Admin)

### Configuración de Proxy (Desarrollo)

El archivo `vite.config.ts` incluye configuración de proxy para evitar problemas de CORS en desarrollo:

```typescript
server: {
  proxy: {
    '/api/auth': {
      target: 'https://x8ki-letl-twmt.n7.xano.io/api:8P9P9l8s',
      changeOrigin: true,
      secure: false,
      rewrite: (path) => path.replace(/^\/api\/auth/, '')
    },
    '/api/store': {
      target: 'https://x8ki-letl-twmt.n7.xano.io/api:KFm0Cm0r',
      changeOrigin: true,
      secure: false,
      rewrite: (path) => path.replace(/^\/api\/store/, '')
    }
  }
}
```

## ✨ Funcionalidades Principales

### 🔒 Autenticación y Sesión
- ✅ Inicio y cierre de sesión con JWT
- ✅ Persistencia de sesión en LocalStorage
- ✅ Redirección automática según rol (Cliente/Admin)
- ✅ Rutas protegidas con PrivateRoute y AdminRoute
- ✅ Cierre de sesión elimina datos y redirige al login

### 👤 Vista Cliente
- ✅ **Catálogo de Productos:**
  - Buscar y filtrar productos
  - Ver detalles del producto
  - Visualización de múltiples imágenes
- ✅ **Carrito de Compras:**
  - Agregar productos al carrito
  - Editar cantidades
  - Eliminar productos
  - Ver total
- ✅ **Proceso de Pago:**
  - Pago simulado
  - Solicitud de envío
  - Ver estado de órdenes
- ✅ **Perfil de Usuario:**
  - Ver datos personales
  - Editar información personal

### 🛠️ Vista Admin
- ✅ **Gestión de Productos:**
  - Crear productos con **múltiples imágenes** (hasta 5 por producto)
  - Editar productos existentes
  - Buscar y listar productos
  - Eliminar productos
  - Galería de imágenes con vista previa
  - Navegación entre imágenes con miniaturas
  - Carga y gestión de imágenes individuales
- ✅ **Gestión de Usuarios:**
  - Listar todos los usuarios
  - Buscar usuarios
  - Editar información de usuarios
  - Bloquear/Desbloquear usuarios
- ✅ **Gestión de Órdenes/Pagos:**
  - Ver todas las órdenes pendientes
  - Aceptar pago → marcar como "enviado"
  - Rechazar pago → marcar como "rechazado"
  - Filtrar órdenes por estado

## 🎨 UI/UX

- ✅ Diseño responsive con Bootstrap 5
- ✅ Navegación fluida con React Router DOM
- ✅ Estados visuales: Cargando, Vacío, Error
- ✅ Mensajería de usuario con toasts y modales
- ✅ Control de acceso según rol
- ✅ Iconos de Bootstrap Icons
- ✅ Tema limpio y profesional

## 🔄 Flujo de Navegación

### Flujo Cliente
1. Login → Catálogo de productos
2. Explorar y buscar productos
3. Agregar productos al carrito
4. Editar carrito (cantidades)
5. Procesar pago (simulado)
6. Ver estado de órdenes
7. Editar perfil personal
8. Logout

### Flujo Admin
1. Login → Panel de administración
2. Gestionar productos (CRUD completo)
3. Subir múltiples imágenes por producto
4. Gestionar usuarios (listar, buscar, editar, bloquear)
5. Revisar órdenes pendientes
6. Aprobar/Rechazar pagos
7. Marcar como enviado
8. Logout

## 🧪 Testing

Para ejecutar el proyecto:

```bash
# Modo desarrollo
npm run dev

# Verificar build
npm run build

# Preview de producción
npm run preview

# Linting
npm run lint
```

## 📦 Dependencias Principales

```json
{
  "dependencies": {
    "bootstrap": "^5.3.8",
    "react": "^19.1.1",
    "react-dom": "^19.1.1",
    "react-router-dom": "^7.9.4"
  },
  "devDependencies": {
    "@types/react": "^19.1.16",
    "@types/react-dom": "^19.1.9",
    "@vitejs/plugin-react": "^5.0.4",
    "typescript": "~5.9.3",
    "vite": "^7.1.7"
  }
}
```

## 🚀 Despliegue

### Opciones de Despliegue:
- **Vercel** (Recomendado para Vite)
- **Netlify**
- **Render**
- **GitHub Pages**

### Variables de Entorno (Producción):

Las URLs de la API están configuradas en `src/services/api.js` y se seleccionan automáticamente según el entorno:
- Desarrollo: usa proxy local
- Producción: usa URLs directas de Xano

## 📝 Criterios Cumplidos

### Requisitos Funcionales ✅
- [x] Autenticación con persistencia
- [x] Redirección automática por rol
- [x] CRUD completo de productos
- [x] Múltiples imágenes por producto
- [x] CRUD de usuarios con bloqueo
- [x] Gestión de órdenes/pagos
- [x] Catálogo y búsqueda
- [x] Carrito editable
- [x] Pago simulado
- [x] Perfil de usuario editable

### Requisitos Técnicos ✅
- [x] React con Hooks y componentes funcionales
- [x] React Router DOM
- [x] Bootstrap 5
- [x] Estructura de carpetas correcta
- [x] Async/await con Fetch
- [x] Componentes reutilizables
- [x] Diseño responsive
- [x] Manejo de errores
- [x] Validación de formularios
- [x] Autenticación custom
- [x] Ícono y título personalizados

### Bonos Implementados 🎁
- [x] Filtrado y búsqueda avanzada
- [x] Estado persistente del carrito en sesión
- [x] TypeScript para mayor seguridad de tipos
- [x] Context API para estado global
- [x] Mensajes de feedback al usuario

## 📄 Licencia

Este proyecto fue desarrollado como parte de la asignatura Full Stack.

---

**Fecha de Entrega:** Última semana de noviembre 2025  
**Framework:** React JS + Bootstrap + React Router DOM  
**Backend:** Xano REST API
