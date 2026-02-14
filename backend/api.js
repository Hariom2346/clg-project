const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const nodemailer = require("nodemailer");
const multer = require("multer");
const { Sequelize } = require('sequelize');
const { Patient, Doctor, HealthMetric, Prescription, Prediction, Message } = require("./models");

const JWT_SECRET = "your_secret_key"; // Change this to a secure value
const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Middleware to verify JWT token
const verifyToken = (req, res, next) => {
  const token = req.header("Authorization")?.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "No token provided" });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(401).json({ message: "Expired or invalid token" });
    }
    console.log("User info in token:", user.userID);
    req.user = user; // Attach user info to request object
    next();
  });
};

// Patient Signup
app.post("/patient-signup", async (req, res) => {
  console.log("------Patient Signin Start------");
  try {
    const { email, password, phone_no } = req.body;
    if (!email || !password || !phone_no) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const existingPatient = await Patient.findOne({
      where: { patient_email: email },
    });
    if (existingPatient) {
      return res.status(400).json({ message: "Email already in use" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await Patient.create({
      patient_email: email,
      password: hashedPassword,
      phone_no,
    });

    res.status(201).json({ message: "Patient registered successfully" });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // Folder to store files
  },
  filename: (req, file, cb) => {
    const fileName = `certification-${Date.now()}.pdf`; // Custom name, with .pdf extension
    cb(null, fileName);
  },
});

const upload = multer({ storage: storage });
// Doctor Signup
app.post("/doctor-signup", upload.single("certification"), async (req, res) => {
  console.log("------Doctor Signin Start------");
  try {
    const {
      name,
      phone_no,
      email,
      password,
      medical_license_no,
      specialization,
      experience,
      clinic_name,
    } = req.body;
    const certificationPath = req.file ? req.file.path : null;
    console.log("SignUp data:", { ...req.body, password: "********" });

    if (
      !name ||
      !phone_no ||
      !email ||
      !password ||
      !medical_license_no ||
      !specialization ||
      !experience ||
      !clinic_name ||
      !certificationPath
    ) {
      console.log("Not all paramerts were passed");
      return res
        .status(400)
        .json({ message: "Parameter missing, please fill all the details." });
    }

    const existingDoctor = await Doctor.findOne({
      where: { doctor_email: email },
    });
    if (existingDoctor) {
      return res.status(400).json({ message: "Email already in use" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await Doctor.create({
      doctor_name: name,
      phone_no,
      doctor_email: email,
      password: hashedPassword,
      medical_license_no,
      specialization,
      experience,
      clinic_name,
      certification: certificationPath,
      role: "doctor",
    });

    res.status(201).json({ message: "Doctor registered successfully" });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Function to send OTP via email
let otpCode = "";

const sendOtpEmail = (email) => {
  otpCode = crypto.randomInt(100000, 999999).toString(); // Generate a random 6-digit OTP

  const transporter = nodemailer.createTransport({
    service: "gmail", // You can use other services like SendGrid, etc.
    auth: {
      user: "devanshutak.21.it@iite.indusuni.ac.in",
      pass: "hnfk xbgn dbjn wsgv",
    },
  });

  const mailOptions = {
    from: "devanshutak.21.it@iite.indusuni.ac.in",
    to: email,
    subject: "Your OTP Code",
    text: `Your OTP code is: ${otpCode}`,
  };

  transporter.sendMail(mailOptions, (error, info) => {
    if (error) {
      console.log(error);
    } else {
      console.log("Email successfully sent with response: " + info.response);
    }
  });
};

// Login
app.post("/login", async (req, res) => {
  console.log("------Login Start------");
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and Password required" });
    }

    let user =
      (await Patient.findOne({ where: { patient_email: email } })) ||
      (await Doctor.findOne({ where: { doctor_email: email } }));
    console.log(user);
    if (!user) {
      return res.status(400).json({ message: "Invalid Credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid Password" });
    }

    // If it's a doctor, ensure certificate is verified (checked === true)
    if (user.role === "doctor" && user.checked === false) {
      return res.status(403).json({
        message: "Your certificate is under verification. You will be notified once approved.",
      });
    }

    const role = user.role;
    const token = jwt.sign(
      { userID: user.patient_id || user.doctor_id },
      JWT_SECRET,
      { expiresIn: "4h" }
    );

    sendOtpEmail(email);

    console.log("Login Successful");
    return res.json({
      message: "Login Successful. OTP sent to your email",
      token,
      role,
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

function sendApprovalEmail(email) {
  const mailOptions = {
    from: "devanshutak.21.it@iite.indusuni.ac.in",
    to: email,
    subject: "Certificate Approved - You Can Now Log In",
    text: "Dear Doctor,\n\nYour certificate has been successfully verified. You may now log in to your account.\n\nRegards,\nTeam Vaidyavarta",
  };

  transporter.sendMail(mailOptions, (error, info) => {
    if (error) {
      console.error("Error sending approval email:", error);
    } else {
      console.log("Approval email sent:", info.response);
    }
  });
}

// app.post("/approve-doctor/:id", async (req, res) => {
//   try {
//     const doctorId = req.user.userID;

//     // Find the doctor
//     const doctor = await Doctor.findOne({ where: { doctor_id: doctorId } });

//     if (!doctor) {
//       return res.status(404).json({ message: "Doctor not found" });
//     }

//     // Update the checked status to true
//     await Doctor.update(
//       { checked: true },
//       { where: { doctor_id: doctorId } }
//     );

//     // Send approval email
//     sendApprovalEmail(doctor.doctor_email);

//     res.json({ message: "Doctor approved and email sent." });
//   } catch (error) {
//     console.error("Error approving doctor:", error);
//     res.status(500).json({ message: "Internal server error" });
//   }
// });


app.post("/verify-otp", (req, res) => {
  console.log("------OTP API Trigerred------");
  const { otp } = req.body;
  if (otp === otpCode) {
    return res.json({
      message: "OTP verified successfully, redirecting to dashboard",
    });
  } else {
    return res.status(400).json({ message: "Invalid OTP" });
  }
});

const otpStore = new Map(); // already present

app.post("/forgot-password", async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ message: "Email is required" });
  }

  sendOtpEmail(email);  // Call your existing OTP email function

  otpStore.set(email, otpCode); // Save generated OTP using the same email as key

  res.json({ message: "OTP sent to email" });
});



app.post("/reset-password", async (req, res) => {
  const { email, otp, newPassword } = req.body;

  if (!email || !otp || !newPassword) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  const storedOtp = otpStore.get(email);
  if (!storedOtp || otp !== storedOtp) {
    return res.status(400).json({ message: "Invalid or expired OTP" });
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);

  const patient = await Patient.findOne({ where: { patient_email: email } });
  const doctor = await Doctor.findOne({ where: { doctor_email: email } });

  if (patient) {
    patient.password = hashedPassword;
    await patient.save();
  } else if (doctor) {
    doctor.password = hashedPassword;
    await doctor.save();
  } else {
    return res.status(404).json({ message: "User not found" });
  }

  otpStore.delete(email);
  res.json({ message: "Password successfully updated" });
});





// app.get("/info", (req, res) => {
//   const token = req.header("Authorization")?.split(" ")[1];

//   if (!token) {
//     return res.status(401).json({ message: "No token provided" });
//   }

//   jwt.verify(token, JWT_SECRET, (err, user) => {
//     if (err) {
//       return res.status(401).json({ message: "Expired or invalid token" });
//     }

//     console.log("User info (user ID according to DB):", user.userID);

//     res.json({ user }); // Send user info as JSON
//   });
// });

// Get doctor by ID (from connect after video recording)
app.get("/doctor/:id", async (req, res) => {
  try {
    const doctor = await Doctor.findByPk(req.params.id);
    if (!doctor) return res.status(404).json({ message: "Doctor not found" });
    res.json(doctor);
  } catch (err) {
    console.error("Error fetching doctor:", err);
    res.status(500).json({ message: "Server error" });
  }
});

app.get("/patient-profile",verifyToken, async (req, res) => {
  try {
    const patientId = req.user.userID;
    const patient = await Patient.findByPk(patientId);
    if (!patient) {
      return res.status(404).json({ message: "Patient not found" });
    }

    res.json(patient);
    
  } catch (err) {
    console.error("Error fetching patient:", err);
    res.status(500).json({ message: "Server error" });
  }
});

app.put('/patient-profile', verifyToken, async (req, res) => {
  try {
    const { patient_email, phone_no } = req.body;
    const patientId =req.user.userID;

    if (!patient_email || !phone_no) {
      return res.status(400).json({ message: "Email and phone are required." });
    }

    const patient = await Patient.findByPk(patientId);
    if (!patient) {
      return res.status(404).json({ message: "Patient not found." });
    }

    patient.patient_email = patient_email;
    patient.phone_no = phone_no;

    await patient.save();

    return res.json(patient);
  } catch (err) {
    console.error("Error updating patient:", err);
    return res.status(500).json({ message: "Internal server error." });
  }
});

app.get("/doctor-profile",verifyToken, async (req, res) => {
  try {
    const DoctorId = req.user.userID;
    const doctor = await Doctor.findByPk(DoctorId);
    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    res.json(doctor);
    
  } catch (err) {
    console.error("Error fetching patient:", err);
    res.status(500).json({ message: "Server error" });
  }
});


app.put("/doctor-profile", verifyToken, async (req, res) => {
  try {
    const doctorId = req.user.userID;

    const doctor = await Doctor.findByPk(doctorId);
    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found." });
    }

    const { doctor_email, phone_no, specialization, experience, clinic_name } = req.body;

    doctor.doctor_email = doctor_email ?? doctor.doctor_email;
    doctor.phone_no = phone_no ?? doctor.phone_no;
    doctor.specialization = specialization ?? doctor.specialization;
    doctor.experience = experience ?? doctor.experience;
    doctor.clinic_name = clinic_name ?? doctor.clinic_name;

    await doctor.save();

    res.json({ message: "Doctor profile updated successfully", doctor });
  } catch (error) {
    console.error("Update failed:", error);
    res.status(500).json({ message: "Something went wrong." });
  }
});

//Fetching Doctors based on specialization
app.get("/specialization/doctors", verifyToken, async (req, res) => {
  try {
    console.log("Query Parameters:", req.query);
    const {specialization} = req.query

    const doctor = await Doctor.findAll ({
      attributes: ["doctor_id", "doctor_name", "doctor_email", "specialization", "clinic_name"],
      where: { specialization },
    })

    if (!doctor || doctor.length === 0) {
      return res.status(404).json({ message: "No doctors found" });
    }

    res.json(doctor)
  } catch(error) {
    console.error(error);
    res.status(500).json({ message: "Database error" });
  }
})

// GET all patients
app.get("/patients", async (req, res) => {
  try {
    const patients = await Patient.findAll({
      attributes: ["patient_id", "patient_email"], // Fetch only necessary fields
    });
    res.json(patients);
  } catch (error) {
    console.error("Error fetching patients:", error);
    res.status(500).json({ error: "Failed to fetch patients" });
  }
});

// Get health metrics for a patient
app.get('/patient/health-metrics', verifyToken, async (req, res) => {
  try {
    const patientId = req.user.userID;
    console.log(patientId,"****************************")
    const healthMetrics = await HealthMetric.findAll({
      where: { patient_id: patientId },
      order: [['recorded_date', 'DESC']],
    });

    res.json(healthMetrics);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Database error' });
  }
});

// Add new health metric
app.post('/patient/health-metrics', verifyToken, async (req, res) => {
  try {
    const patientId = req.user.userID;
    console.log(patientId,"********************************")
    const { type, value, unit } = req.body;

    if (!type || !value || !unit) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const newMetric = await HealthMetric.create({
      patient_id: patientId,
      type,
      value,
      unit,
      recorded_date: new Date(),
    });

    res.status(201).json({ message: 'Health metric added successfully', id: newMetric.id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Database error' });
  }
});

//api to update health metrics
app.put("/patient/health-metrics/:id", async (req, res) => {
  try {
    console.log("Request Body:", req.body); // 🔍 Debugging

    const { id } = req.params;
    const { type, value, unit, recorded_date } = req.body;

    if (!type || !value || !unit || !recorded_date) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const metric = await HealthMetric.findByPk(id);
    if (!metric) {
      return res.status(404).json({ error: "Health metric not found" });
    }

    await metric.update({ type, value, unit, recorded_date });

    res.json({ message: "Health metric updated successfully" });
  } catch (error) {
    console.error("Update Error:", error);
    res.status(500).json({ error: "Failed to update health metric" });
  }
});

//api to delete health metrics
app.delete("/patient/health-metrics/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const metric = await HealthMetric.findByPk(id);

    if (!metric) {
      return res.status(404).json({ error: "Health metric not found" });
    }

    await metric.destroy();
    res.json({ message: "Health metric deleted successfully" });
  } catch (error) {
    console.error("Delete Error:", error);
    res.status(500).json({ error: "Failed to delete health metric" });
  }
});

// Add a new prescription
app.post("/prescriptions", async (req, res) => {
  try {
    console.log("Request body:", req.body);

    const { patientEmail, doctorId, medications, time_of_day, before_after_meal, description } = req.body;

    if (!patientEmail || !doctorId || !medications) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Validate new fields
    if (time_of_day && !['morning', 'evening', 'both'].includes(time_of_day)) {
      return res.status(400).json({ error: "Invalid time_of_day value" });
    }

    if (before_after_meal && !['before', 'after', 'none'].includes(before_after_meal)) {
      return res.status(400).json({ error: "Invalid before_after_meal value" });
    }

    // Find the patient by email
    const patient = await Patient.findOne({ where: { patient_email: patientEmail } });
    console.log("Found Patient:", patient);

    if (!patient) {
      return res.status(404).json({ error: "Patient not found" });
    }

    const doctor = await Doctor.findOne({
      where: { doctor_id: doctorId },
      attributes: ['doctor_email', 'doctor_name'] // Only fetch the email
    });
    console.log(doctor,"_________________________________")

    // Create prescription with the additional fields
    const prescription = await Prescription.create({
      patientId: patient.patient_id, // Get patientId from DB
      doctorId,
      medications,
      patientEmail: patient.patient_email,
      doctorEmail: doctor.doctor_email,
      doctorName: doctor.doctor_name,
      time_of_day,
      before_after_meal,
      description,
    });

    res.status(201).json(prescription);
  } catch (error) {
    console.error("Error creating prescription:", error);
    res.status(500).json({ error: "Failed to create prescription" });
  }
});




// Get prescriptions for a patient
app.get("/prescriptions/patient/:patientId", async (req, res) => {
  try {
    const { patientId } = req.params;
    console.log(patientId)
    const prescriptions = await Prescription.findAll({ where: { patientId } });
    res.json(prescriptions);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch prescriptions" });
  }
});


// Get prescriptions for a doctor
app.get("/prescriptions/doctor/:doctorId", async (req, res) => {
  try {
    const { doctorId } = req.params;
    console.log("Doctor ID:", doctorId);
    const prescriptions = await Prescription.findAll({ where: { doctorId } });
    res.json(prescriptions);
  } catch (error) {
    console.error("Error fetching prescriptions:", error.message);
    console.error(error.stack); // optional for full trace
    res.status(500).json({ error: "Failed to fetch prescriptions" });
  }
  
});

// Delete prescription by ID
app.delete("/prescriptions/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const prescription = await Prescription.findByPk(id);

    if (!prescription) {
      return res.status(404).json({ error: "Prescription not found" });
    }

    await prescription.destroy();
    res.json({ message: "Prescription deleted successfully" });
  } catch (error) {
    console.error("Error deleting prescription:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.post("/save-data", verifyToken, async (req, res) => {
  const { transcription, predicted_disease } = req.body;
  const patient_id = req.user.userID;
  console.log(req.body)

  if (!patient_id || !transcription || !predicted_disease) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  try {
    const saved = await Prediction.create({
      patient_id,
      transcription,
      predicted_disease,
    });

    res.status(200).json({ message: "Prediction saved successfully", data: saved });
  } catch (err) {
    console.error("Error saving prediction:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

app.get("/messages/getMessages/:roomId", async (req, res) => {
  const { roomId } = req.params;
  const [_, patientId, doctorId] = roomId.split("-"); // Ex: chat-1-2 => [chat, 1, 2]

  try {
    const messages = await Message.findAll({
      where: {
        [Sequelize.Op.or]: [
          { sender_id: patientId, receiver_id: doctorId },
          { sender_id: doctorId, receiver_id: patientId },
        ],
      },
      order: [["created_at", "ASC"]],
    });
    res.json(messages);
  } catch (error) {
    console.error("Error fetching messages:", error);
    res.status(500).json({ error: "Failed to fetch messages" });
  }
});

app.post("/messages/sendMessage", async (req, res) => {
  const {
    roomId,
    senderId,
    senderRole,
    receiverId,
    receiverRole,
    message,
  } = req.body;

  try {
    const newMessage = await Message.create({
      sender_id: senderId,
      sender_role: senderRole,
      receiver_id: receiverId,
      receiver_role: receiverRole,
      message,
    });

    res.status(201).json(newMessage);
  } catch (error) {
    console.error("Error saving message:", error);
    res.status(500).json({ error: "Failed to send message" });
  }
});

app.get("/getChatList/:userId/:role", async (req, res) => {
  const { userId, role } = req.params;

  try {
    const sentMessages = await Message.findAll({
      where: { sender_id: userId, sender_role: role },
      attributes: [
        'receiver_id',
        [Sequelize.fn('MAX', Sequelize.col('receiver_role')), 'receiver_role'],
        [Sequelize.literal(userId), 'sender_id'],
        [Sequelize.literal(`'${role}'`), 'sender_role'],
      ],
      group: ['receiver_id'],
      raw: true
    });

    const receivedMessages = await Message.findAll({
      where: { receiver_id: userId, receiver_role: role },
      attributes: [
        'sender_id',
        [Sequelize.fn('MAX', Sequelize.col('sender_role')), 'sender_role'],
        [Sequelize.literal(userId), 'receiver_id'],
        [Sequelize.literal(`'${role}'`), 'receiver_role'],
      ],
      group: ['sender_id'],
      raw: true
    });

    const formatMessages = async (messages, isSent) => {
      return Promise.all(
        messages.map(async msg => {
          const partnerId = isSent ? msg.receiver_id : msg.sender_id;
          const partnerRole = isSent ? msg.receiver_role : msg.sender_role;

          let name = "Unknown";
          if (partnerRole === "doctor") {
            const doctor = await Doctor.findByPk(partnerId);
            if (doctor) name = doctor.doctor_name;
          } else if (partnerRole === "patient") {
            const patient = await Patient.findByPk(partnerId);
            if (patient) name = patient.patient_name;
          }

          return {
            chatPartnerId: partnerId.toString(),
            chatPartnerName: name,
            receiver_id: isSent ? partnerId : userId,
            receiver_role: isSent ? partnerRole : role,
            sender_id: isSent ? userId : partnerId,
            sender_role: isSent ? role : partnerRole
          };
        })
      );
    };

    const sentChats = await formatMessages(sentMessages, true);
    const receivedChats = await formatMessages(receivedMessages, false);

    const allChats = [...sentChats, ...receivedChats];
    const uniqueChats = Array.from(
      new Map(allChats.map(chat => [
        chat.sender_id === userId ? chat.receiver_id : chat.sender_id,
        chat
      ])).values()
    );

    res.json(uniqueChats);
  } catch (err) {
    console.error("Error fetching chat list:", err);
    res.status(500).json({ error: "Failed to fetch chat list" });
  }
});

// GET /api/messages/getPatientsForDoctor/:doctorId
app.get("/getPatientsForDoctor/:doctorId", async (req, res) => {
  const { doctorId } = req.params;

  try {
    const patients = await Message.findAll({
      where: { receiver_id: doctorId },
      attributes: [[Sequelize.fn("DISTINCT", Sequelize.col("sender_id")), "patientId"]],
    });

    res.json(patients);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Unable to fetch patients" });
  }
});

// routes/doctorRoutes.js or similar
app.get("/chat/doctors", async (req, res) => {
  try {
    const doctors = await Doctor.findAll({
      attributes: ['doctor_id', 'doctor_name', 'doctor_email'],
    });
    res.json(doctors);
  } catch (err) {
    console.error("Error fetching doctors:", err);
    res.status(500).json({ message: "Server error" });
  }
});

app.get("/chat/patients", async (req, res) => {
  try {
    const patients = await Patient.findAll({
      attributes: ['patient_id', 'patient_name', 'patient_email'],
    });
    res.json(patients);
  } catch (err) {
    console.error("Error fetching patients:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = app;
