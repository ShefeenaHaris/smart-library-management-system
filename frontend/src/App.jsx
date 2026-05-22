import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import LibrarianDashboard from "./pages/LibrarianDashboard";
import Books from "./pages/Books";
import IssueReturn from "./pages/IssueReturn";
import Students from "./pages/Students";
import Attendance from "./pages/Attendance";

import StudentDashboard from "./pages/StudentDashboard";
import AllBooks from "./pages/AllBooks";
import MyBooks from "./pages/MyBooks";
import Profile from "./pages/Profile";
import StudentAttendance from "./pages/StudentAttendance";  
 


function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/librarian-dashboard" element={<LibrarianDashboard />} />
        <Route path="/books" element={<Books />} />
        <Route path="/issue-return" element={<IssueReturn />} />
        <Route path="/students" element={<Students />} />
        <Route path="/attendance" element={<Attendance />} /> 

        <Route path="/student-dashboard" element={<StudentDashboard />} />
        <Route path="/all-books" element={<AllBooks />} />
        <Route path="/my-books" element={<MyBooks />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/attendance-student" element={<StudentAttendance />} />
         
      </Routes>
    </Router>
  );
}

export default App;