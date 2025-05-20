

// Fetch all appointments (Admin)
exports.getAllAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.findAll();
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch appointments' });
  }
};

// Update appointment status (Admin)
exports.updateAppointmentStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    await Appointment.update({ status }, { where: { id } });
    res.json({ message: 'Appointment status updated' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update appointment status' });
  }
};
