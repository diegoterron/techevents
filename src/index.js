const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorMiddleware');

// variables de entorno
dotenv.config();

// conectar base de datos
connectDB();

// archivos de rutas
const users = require('./routes/users');
const events = require('./routes/events');
const reservations = require('./routes/reservations');

const app = express();

// parser de json
app.use(express.json());

// habilitar cors
app.use(cors());

// carpeta publica para el front
app.use('/api/v1/users', users);
app.use('/api/v1/events', events);
app.use('/api/v1/reservations', reservations);

// manejador de errores
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
    console.log(`Error: ${err.message}`);
    // Close server & exit process
    server.close(() => process.exit(1));
});
