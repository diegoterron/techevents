const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Event = require('./models/Event');
const Reservation = require('./models/Reservation');

dotenv.config();

// conectar db
mongoose.connect(process.env.MONGODB_URI);

const users = [
    {
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'password123',
        role: 'admin'
    },
    {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123',
        role: 'user'
    },
    {
        name: 'Jane Smith',
        email: 'jane@example.com',
        password: 'password123',
        role: 'user'
    }
];

const events = [
    {
        title: 'Evento seedeado 1',
        description: 'Descripción para el evento seedeado 1',
        date: new Date('2026-05-10'),
        location: 'Aula 1.10 - ETSII',
        capacity: 20,
        price: 0,
        category: 'Workshop',
        tags: ['tag1', 'tag2', 'tag3']
    },
    {
        title: 'Evento seedeado 2',
        description: 'Descripción para el evento seedeado 2',
        date: new Date('2026-06-15'),
        location: 'Salón de Actos',
        capacity: 50,
        price: 15,
        category: 'Conference',
        tags: ['tag4', 'tag5', 'tag6']
    },
    {
        title: 'Evento seedeado 3',
        description: 'Descripción para el evento seedeado 3',
        date: new Date('2026-07-20'),
        location: 'Feria de Abril',
        capacity: 100,
        price: 5,
        category: 'Networking',
        tags: ['tag7', 'tag8', 'tag9']
    }
];

// importar datos
const importData = async () => {
    try {
        await Reservation.deleteMany();
        await Event.deleteMany();
        await User.deleteMany();

        const createdUsers = await User.create(users);
        const adminId = createdUsers[0]._id;

        const sampleEvents = events.map(event => {
            return { ...event, organizer: adminId };
        });

        await Event.create(sampleEvents);

        console.log('Datos importados!');
        process.exit();
    } catch (error) {
        console.error(`${error}`);
        process.exit(1);
    }
};

// borrar todo
const destroyData = async () => {
    try {
        await Reservation.deleteMany();
        await Event.deleteMany();
        await User.deleteMany();

        console.log('Datos borrados!');
        process.exit();
    } catch (error) {
        console.error(`${error}`);
        process.exit(1);
    }
};

if (process.argv[2] === '-d') {
    destroyData();
} else {
    importData();
}
