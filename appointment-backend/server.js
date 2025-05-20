const express = require('express');


const cors = require('cors');


const authRoutes = require('./routes/authRoutes');

const appointmentRoutes = require('./routes/appointmentRoutes');
const adminAppointmentRoutes = require('./routes/adminAppointmentRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const userRoutes = require("./routes/userRoutes");
const reminderRoutes = require("./routes/reminderRoutes");

const app = express();

const port = 5000;

const paymentRoutes = require('./routes/paymentRoutes');

const faqRoutes = require('./routes/faqRoutes');




app.use(cors());

app.use(express.json());
app.use('/api/payments', paymentRoutes);

// Register API Routes
app.use("/api", reminderRoutes);

app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/admin', adminAppointmentRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/faq', faqRoutes);
app.listen(port, () => {


  console.log(`Server is running at http://localhost:${port}`);


});
