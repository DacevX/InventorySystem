# Sistema de Inventario para Barbería

Aplicación full-stack de gestión de inventario diseñada para la operación diaria de una barbería local en Colombia. Permite registrar productos, monitorear existencias mínimas, ajustar cantidades en tiempo real y trabajar en entorno local (`localhost`) sin depender de hosting pago.

> **Estado actual del proyecto:** actualmente el sistema se ejecuta en entorno local (`localhost`). Aún **no** está empaquetado como ejecutable o programa nativo independiente de Windows.

---

## Características principales

- **Control operativo de productos:** registro de productos con código SKU, nombre, categoría, stock actual, stock mínimo y precio en Pesos Colombianos (`COP`).
- **Ajuste rápido de inventario (`+` / `−`):** actualización directa de unidades desde la tabla con bloqueo individual por fila para evitar dobles envíos.
- **Alertas de stock bajo:** detección automática de productos cuyo inventario actual es igual o inferior al mínimo configurado.
- **Diagnóstico de estado de API:** verificación de disponibilidad del backend antes y durante las operaciones.
- **Interfaz flat y responsiva:** diseño minimalista enfocado en lectura rápida, con estados de carga mediante _skeletons_ en la tabla y microinteracciones CSS.
- **Ejecución en `localhost`:** desarrollo y pruebas en local conectando React (Vite), Express y Firestore.

---

## Stack tecnológico

- **Frontend:** React, Vite, JavaScript (ES6+), CSS3 (Flat Design & Custom Animations).
- **Backend:** Node.js, Express.
- **Base de datos:** Firebase Firestore.

---

## Estructura del proyecto

```text
SistemaInventarios-v1/
├── backend/                # API REST en Express y conexión con Firestore
│   ├── src/                # Rutas, controladores, validaciones y servicios
│   ├── .env.example        # Plantilla de variables de entorno del backend
│   └── package.json
├── frontend/               # Aplicación cliente en React + Vite
│   ├── src/
│   │   ├── components/     # ProductForm, ProductTable y estilos
│   │   ├── pages/          # InventoryPage
│   │   └── services/       # Cliente HTTP para consumo de la API
│   ├── .env.example        # Plantilla de variables de entorno del frontend
│   └── package.json
└── README.md
```

---

## Requisitos previos

- **Node.js** v18 o superior.
- **npm** (incluido con Node.js).
- Credenciales configuradas de un proyecto de **Firebase / Firestore** en el backend.

---

## Instalación y ejecución en `localhost`

### 1. Clonar el repositorio

```bash
git clone [https://github.com/DacevX/SistemaInventarios-v1.git](https://github.com/DacevX/SistemaInventarios-v1.git)
cd SistemaInventarios-v1
```

### 2. Configurar y levantar el backend

```bash
cd backend
npm install
```

Crea un archivo `.env` en `backend/` (tomando como base `.env.example`):

```env
PORT=4000
GOOGLE_APPLICATION_CREDENTIALS=./serviceAccountKey.json
```

Asegúrate de colocar tu `serviceAccountKey.json` dentro de `backend/` (este archivo y `.env` están ignorados en Git por seguridad).

Inicia el servidor en local:

```bash
npm run dev
```

La API quedará escuchando en `http://localhost:4000`.

### 3. Configurar y levantar el frontend

En otra terminal, desde la raíz del proyecto:

```bash
cd frontend
npm install
```

Crea un archivo `.env` en `frontend/` (tomando como base `.env.example`):

```env
VITE_API_URL=http://localhost:4000
```

Inicia el servidor de desarrollo:

```bash
npm run dev
```

Abre la URL local que muestra Vite (por defecto `http://localhost:5173`).

---

## Próximos pasos planificados

- Empaquetar o automatizar el arranque como programa/servicio local en Windows para uso cotidiano sin abrir terminales.
- Evaluar persistencia local autónoma para escenarios con conectividad limitada o nula.

---

## Endpoints principales de la API

| Método          | Endpoint            | Descripción                                           |
| :-------------- | :------------------ | :---------------------------------------------------- |
| `GET`           | `/api/health`       | Verifica la disponibilidad del servidor               |
| `GET`           | `/api/products`     | Obtiene el listado completo de productos              |
| `POST`          | `/api/products`     | Crea un nuevo producto con validación y normalización |
| `PUT` / `PATCH` | `/api/products/:id` | Actualiza datos o stock de un producto existente      |
| `DELETE`        | `/api/products/:id` | Elimina un producto del inventario                    |

---

## Autor

Desarrollado por **Isaac Daniel León Acevedo** ([GitHub](https://github.com/DacevX) · [LinkedIn](https://linkedin.com/in/dacevx-leon)).
