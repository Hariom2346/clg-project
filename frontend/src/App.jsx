import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import LandingPage from './components/LandingPage/LandingPage'
import Psignin from './components/Patient/Psignin'
import Dsignin from './components/Doctor/Dsignin'
import Login from './components/Login/Login'
import Live_video from './components/Live Video/Live_video'
import PatientDashboard from './components/Patient/PatientDashboard'
import DoctorDashboard from './components/Doctor/DoctorDashboard'
import DoctorDetails from './components/Doctor/DoctorDetails'
import Chat from './components/Chat/Chat'
import PatientProfile from './components/Patient/PatientProfile'
import DoctorProfile from './components/Doctor/DoctorProfile'
import Photo from './components/Live Video/Photo'

function App() {
  const isAuthenticated = !!sessionStorage.getItem('token')
  let token = sessionStorage.getItem('token') 
  // console.log(isAuthenticated)
  console.log(token)
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/patientsignin" element={<Psignin/>} />
        <Route path="/doctorsignin" element={<Dsignin/>} />
        <Route path="/login" element={<Login/>} />
        {/* <Route path="/video" element={<Live_video />} />
        <Route path="/PatientDashboard" element={<PatientDashboard />} />
        <Route path="/DoctorDashboard" element={<DoctorDashboard />} />
        <Route path="/doctor/:id" element={<DoctorDetails />} />
        <Route path="/patient-profile" element={<PatientProfile />} />
        <Route path="/doctor-profile" element={<DoctorProfile />} />
        <Route path="/photo" element={<Photo />} /> */}
        <Route path="/chat" element={<Chat />} />



        {/* /* Protected routes */}
        <Route 
          path="/video" 
          element={isAuthenticated ? <Live_video /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/PatientDashboard" 
          element={isAuthenticated ? <PatientDashboard /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/DoctorDashboard" 
          element={isAuthenticated ? <DoctorDashboard /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/doctor/:id" 
          element={isAuthenticated ? <DoctorDetails /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/patient-profile" 
          element={isAuthenticated ? <PatientProfile /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/doctor-profile" 
          element={isAuthenticated ? <DoctorProfile /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/photo" 
          element={isAuthenticated ? <Photo /> : <Navigate to="/login" />} 
        />

        
      </Routes> 
    </BrowserRouter>
  )
}

export default App
