import React, { useState, useEffect } from 'react';
import axios from 'axios';
// import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';

import '../App.css';

const sampleDoctors = ['Dr. John Doe', 'Dr. Jane Smith', 'Dr. Emily Johnson', 'Dr. Michael Brown'];

const Appointment = ({ token, user }) => {
  const [appointments, setAppointments] = useState([]); 
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [doctors, setDoctors] = useState(sampleDoctors); 
  const [showAppointments, setShowAppointments] = useState(false); 
  const [filters, setFilters] = useState({ date: '', status: '', name: '', sort: '' });
  
  // const stripe = useStripe();
  // const elements = useElements();

  useEffect(() => {
    if (!token) return;


    axios.get('http://localhost:5000/api/appointments', {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(response => setAppointments(response.data))
    .catch(error => alert('Error fetching appointments'));

    axios.get('http://localhost:5000/api/doctors')
      .then(response => {
        if (response.data.length > 0) {
          setDoctors(response.data); 
        }
      })
      .catch(() => console.error('Error fetching doctors, using static list.'));
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!doctorName) {
      alert('Please select a doctor!');
      return;
    }

    const newAppointment = { name, email, date, time, doctor_name: doctorName };

    try {
      const response = await axios.post('http://localhost:5000/api/appointments', newAppointment, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAppointments([...appointments, response.data]);
      setName('');
      setEmail('');
      setDate('');
      setTime('');
      setDoctorName('');
    } catch (error) {
      alert(error.response?.data?.error || 'Error creating appointment');
    }
  };
  const handleReschedule = (appointmentId, existingEmail) => {
    let userEmail = prompt('Enter your registered email:');
    if (!userEmail) {
      alert('Email is required to reschedule.');
      return;
    }
  
    if (userEmail !== existingEmail) {
      alert('Unauthorized: The email does not match our records.');
      return;
    }
  
    let newDate = prompt('Enter new date (YYYY-MM-DD):');
    let newTime = prompt('Enter new time (HH:MM):');  
  
    if (!newDate || !newTime) {
      alert('Date and time are required.');
      return;
    }
  
    axios.put(`http://localhost:5000/api/appointments/${appointmentId}/reschedule`, {
      date: newDate,
      time: newTime,
      email: userEmail, 
    })
    .then(() => {
      alert('Appointment rescheduled successfully');
      setAppointments(prev =>
        prev.map(app => app.id === appointmentId ? { ...app, date: newDate, time: newTime } : app)
      );
    })
    .catch(err => {
      console.error('Error rescheduling appointment:', err);
      alert(err.response?.data?.error || 'Error rescheduling appointment');
    });
  };


  const handleCancel = (appointmentId, existingEmail) => {
    let userEmail = prompt('Enter your registered email to confirm cancellation:');
    
    if (!userEmail) {
      alert('Email is required to cancel the appointment.');
      return;
    }
  
    if (userEmail !== existingEmail) {
      alert('Unauthorized: The email does not match our records.');
      return;
    }
  
    if (window.confirm('Are you sure you want to cancel this appointment?')) {
      axios.put(
        `http://localhost:5000/api/appointments/${appointmentId}/cancel`,
        { email: userEmail }, 
        { headers: { Authorization: `Bearer ${token}` } }
      )
        .then(() => {
          alert('Appointment cancelled successfully.');
          setAppointments(prev =>
            prev.map(app => app.id === appointmentId ? { ...app, status: 'Cancelled' } : app)
          );
        })
        .catch(err => {
          console.error('Error cancelling appointment:', err);
          alert(err.response?.data?.error || 'Error cancelling appointment');
        });
    }
  };
  
  // const Payment = ({ appointmentId, amount, userId }) => {
  //   const handlePayment = () => {
  //     alert(`Payment of $${amount} for Appointment ID ${appointmentId} by User ${userId}`);
      
  //   };
  
  //   return (
  //     <button onClick={handlePayment}>Pay ${amount}</button>
  //   );
  // };

 

  const fetchFilteredAppointments = () => {
    const query = new URLSearchParams(filters).toString();
    axios.get(`http://localhost:5000/api/appointments/filtered?${query}`, {
      headers: { Authorization: `Bearer ${token}` }
    }).then(response => setAppointments(response.data))
      .catch(() => alert('Error fetching filtered appointments'));
  };

  // const handlePayment = async (appointmentId, amount) => {
  //   try {
  //     const { data } = await axios.post('http://localhost:5000/api/payments/create-payment-intent', {
  //       // user_id: user.id,
  //       appointment_id: appointmentId,
  //       amount
  //     });

  //     const result = await stripe.confirmCardPayment(data.clientSecret, {
  //       payment_method: {
  //         card: elements.getElement(CardElement),
  //       },
  //     });

  //     if (result.error) {
  //       alert(result.error.message);
  //     } else {
  //       await axios.post('http://localhost:5000/api/payments/confirm-payment', {
  //         paymentId: data.paymentId
  //       });

  //       alert('Payment successful!');
  //       setAppointments(prev =>
  //         prev.map(app =>
  //           app.id === appointmentId ? { ...app, payment_status: 'paid' } : app
  //         )
  //       );
  //     }
  //   } catch (err) {
  //     console.error('Payment error:', err);
  //     alert('Payment failed. Please try again.');
  //   }
  // };

  return (
    <div className="container">
      <h1>Appointment Management</h1>

      <form onSubmit={handleSubmit} className="appointment-form">
        <input type="text" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required />
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        <input type="time" value={time} onChange={(e) => setTime(e.target.value)} required />

        <select value={doctorName} onChange={(e) => setDoctorName(e.target.value)} required>
          <option value="">Select Doctor</option>
          {doctors?.map((doctor, index) => (
            <option key={index} value={doctor}>{doctor}</option>
          ))}
        </select>

        <button type="submit">Create Appointment</button>
      </form>

      <div className="filters">
        <input type="date" onChange={(e) => setFilters({ ...filters, date: e.target.value })} />
        <input type="text" placeholder="Search by Name" onChange={(e) => setFilters({ ...filters, name: e.target.value })} />
        <button onClick={fetchFilteredAppointments}>Apply Filters</button>
      </div>

      <button className="toggle-button" onClick={() => setShowAppointments((prev) => !prev)}>
        {showAppointments ? 'Hide Upcoming Appointments' : 'Show Upcoming Appointments'}
      </button>

      {showAppointments && (
        <div className="appointment-table-container">
          <h2>Upcoming Appointments</h2>
          <table className="appointment-table">
            <thead>
              <tr>
                <th>Name</th>
                {/* <th>Email</th> */}
                <th>Date</th>
                <th>Time</th>
                <th>Doctor</th>
                <th>Status</th>
                {/* <th>Payment</th> */}
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {appointments.length > 0 ? (
                appointments.map((appointment) => (
                  <tr key={appointment.id}>
                    <td>{appointment.name}</td>
                    {/* <td>{appointment.email}</td> */}
                    <td>{appointment.date}</td>
                    <td>{appointment.time}</td>
                    <td>{appointment.doctor_name}</td>
                    <td>{appointment.status}</td>
                    {/* <td>
                      {appointment.payment_status === 'paid' ? (
                        <span style={{ color: 'green' }}>Paid</span>
                      ) : (
                        <form onSubmit={(e) => { e.preventDefault(); handlePayment(appointment.id, 50); }}>
                          <CardElement />
                          <button type="submit" style={{ marginTop: 10 }}>
                            Pay $50
                          </button>
                        </form>
                      )}
                    </td> */}
                    <td>
                      {appointment.status !== 'Cancelled' && (
                        <>
                          <button onClick={() => handleReschedule(appointment.id,appointment.email)}>Reschedule</button>
                          <button onClick={() => handleCancel(appointment.id,appointment.email)}>Cancel</button>
                          {/* <Payment appointmentId={appointment.id} amount={50} userId={user?.id} />  */}
                        </>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="no-appointments">No upcoming appointments</td>
                </tr>
              )}
            </tbody>
          </table>
          </div>
        )
      }
    </div>
  );
};

export default Appointment;


