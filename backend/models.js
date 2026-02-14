const { Sequelize, DataTypes } = require("sequelize");
const sequelize = require("./config");

sequelize
  .sync({ allow: true }) // Sync database
  .then(() => console.log("Database & tables synced"))
  .catch((err) => console.error("Error syncing database:", err));

// Patient Model
const Patient = sequelize.define(
  "patient_table",
  {
    patient_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    patient_name: { type: DataTypes.STRING(100), allowNull: true ,  defaultValue: "patient" },
    patient_email: { type: DataTypes.STRING, unique: true, allowNull: false },
    password: { type: DataTypes.STRING, allowNull: false },
    phone_no: { type: DataTypes.STRING(15), allowNull: false },
    role: { type: DataTypes.ENUM("patient"), defaultValue: "patient" },
  },
  { tableName: "patient_table", timestamps: false }
);

// Doctor Model
const Doctor = sequelize.define(
  "doctor_table",
  {
    doctor_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    doctor_name: { type: DataTypes.STRING(100), allowNull: false },
    phone_no: {
      type: DataTypes.STRING(15),
      allowNull: false,
      unique: "phone_no_unique",
    }, 
    doctor_email: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: "email_unique",
    }, 
    password: { type: DataTypes.STRING, allowNull: false },
    medical_license_no: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: "license_unique",
    }, 
    specialization: { type: DataTypes.STRING(100), allowNull: false },
    experience: { type: DataTypes.INTEGER, allowNull: false },
    clinic_name: { type: DataTypes.STRING(100) },
    certification: { type: DataTypes.STRING(255), allowNull: false },
    role: { type: DataTypes.ENUM("doctor"), defaultValue: "doctor" },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
    },
    checked: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    
  },
  { tableName: "doctor_table", timestamps: false }
);

//Appointment Model
// const Appointment = sequelize.define(
//   "appointment_table",
//   {
//     id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
//     patient_email: {
//       type: DataTypes.STRING(100),
//       allowNull: false,
//       references: { model: "patient_table", key: "patient_email" },
//     },
//     doctor_email: {
//       type: DataTypes.STRING(100),
//       allowNull: false,
//       references: { model: "doctor_table", key: "doctor_email" },
//     },
//     date: { type: DataTypes.DATEONLY, allowNull: false },
//     time: { type: DataTypes.TIME, allowNull: false },
//     reason: { type: DataTypes.STRING, allowNull: false },
//     status: {
//       type: DataTypes.ENUM("pending", "confirmed", "cancelled"),
//       defaultValue: "pending",
//     },
//   },
//   { tableName: "appointment_table", timestamps: false }
// );

const HealthMetric = sequelize.define(
  "health_metrics",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    patient_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "patient_table", 
        key: "patient_id",
      },
      onDelete: "CASCADE",
    },
    type: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    value: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    unit: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    recorded_date: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  { tableName: "health_metrics", timestamps: false }
);

HealthMetric.associate = (models) => {
  HealthMetric.belongsTo(models.Patient, {
    foreignKey: "patient_id",
    targetKey: "patient_id",
    onDelete: "CASCADE",
  });
};

const Prescription = sequelize.define("Prescription", {
  patientId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  patientEmail: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  doctorId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  doctorName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  doctorEmail: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  medications: {
    type: DataTypes.JSON, 
    allowNull: false,
  },
  time_of_day: {
    type: Sequelize.ENUM('morning', 'evening', 'both'),
    allowNull: true,  // Optional
  },
  before_after_meal: {
    type: Sequelize.ENUM('before', 'after', 'none'),
    allowNull: true,  // Optional
  },
  description: {
    type: Sequelize.TEXT,
    allowNull: true,  // Optional
  },
  date: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
});


const Prediction = sequelize.define(
  "prediction_table",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    patient_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "patient_table",
        key: "patient_id",
      },
      onDelete: "CASCADE",
    },
    transcription: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    predicted_disease: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
    },
  },
  {
    tableName: "prediction_table",
    timestamps: false,
  }
);

const Message = sequelize.define(
  "Message",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    sender_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    sender_role: {
      type: DataTypes.ENUM("doctor", "patient"),
      allowNull: false,
    },
    receiver_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    receiver_role: {
      type: DataTypes.ENUM("doctor", "patient"),
      allowNull: false,
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    is_read: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: "messages",
    timestamps: false,
  }
);

module.exports = {
  Patient,
  Doctor,
  HealthMetric,
  Prescription,
  Prediction,
  Message,
};
