# TechEvents API - Guía de Instalación

Este proyecto es una API RESTful desarrollada para la asignatura de **Complementos de Bases de Datos (CBD)**. Incluye gestión de eventos, reservas y usuarios utilizando Node.js, Express y MongoDB.

Además del backend en Node.js/Express/Mongoose, el frontend se ha migrado a React con Vite y se encuentra en `frontend/`.

## 1. Requisitos Previos

Antes de empezar, asegúrate de tener instalado:
*   [Node.js](https://nodejs.org/) (versión 16 o superior)
*   [MongoDB Community Server](https://www.mongodb.com/try/download/community) (en ejecución en el puerto 27017)

## 2. Instalación

1.  Clona o descarga este repositorio en tu máquina local.
2.  Abre una terminal en la carpeta del proyecto.
3.  Instala las dependencias del backend:
    ```bash
    npm install
    ```
4.  Instala las dependencias del frontend:
    ```bash
    cd frontend
    npm install
    cd ..
    ```

## 3. Configuración

El proyecto utiliza un archivo `.env` en la raíz con las siguientes variables:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/cbd_events
JWT_SECRET=supersecretkey_for_cbd_project
```

## 4. Inicialización de Datos (Seeder)

Para poblar la base de datos con datos de prueba:

```bash
npm run data:import
```

Para limpiar la base de datos de prueba:

```bash
npm run data:destroy
```

## 5. Ejecución en desarrollo

Para iniciar el backend y el frontend juntos en modo desarrollo:

```bash
npm run dev
```

Esto arranca:
* el backend en `http://localhost:5000`
* el frontend de React en `http://localhost:5173` (proxy configurado para `/api`)

También puedes ejecutar solo el frontend o solo el backend:

```bash
npm run client
cd frontend && npm run dev
```

## 7. Probar la aplicación

Abre el navegador en `http://localhost:5173` durante el desarrollo.

Credenciales de prueba:
* Email: `admin@example.com`
* Contraseña: `password123`


