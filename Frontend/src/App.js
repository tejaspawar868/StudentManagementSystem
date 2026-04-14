import React, { useState, useEffect } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';

function App() {
    const [showLogin, setShowLogin] = useState(true);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [email, setEmail] = useState('');
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [user, setUser] = useState(null);
    const [students, setStudents] = useState([]);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingStudent, setEditingStudent] = useState(null);
    const [newStudent, setNewStudent] = useState({ name: '', email: '', age: '', course: '' });

    const API_URL = 'http://localhost:5244/api';

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser && token) {
            setUser(JSON.parse(storedUser));
        }
    }, [token]);

    useEffect(() => {
        if (token && user) {
            loadStudents();
        }
    }, [token, user]);

    const loadStudents = async () => {
        try {
            const response = await fetch(`${API_URL}/Students`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            if (data.success) {
                setStudents(data.data || []);
            }
        } catch (error) {
            console.error('Error loading students:', error);
        }
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');
        
        try {
            const response = await fetch(`${API_URL}/Auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            
            const data = await response.json();
            if (data.success) {
                localStorage.setItem('token', data.data.token);
                localStorage.setItem('user', JSON.stringify(data.data));
                setToken(data.data.token);
                setUser(data.data);
                setMessage('Login successful!');
            } else {
                setMessage('Login failed: ' + data.message);
            }
        } catch (error) {
            setMessage('Cannot connect to backend. Make sure backend is running on port 5244');
        }
        setLoading(false);
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');
        
        try {
            console.log('Registering with:', { username, email, password });
            
            const response = await fetch(`${API_URL}/Auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, email, password })
            });
            
            const data = await response.json();
            console.log('Response:', data);
            
            if (data.success) {
                setMessage('Registration successful! Please login.');
                setShowLogin(true);
                setUsername('');
                setPassword('');
                setEmail('');
            } else {
                setMessage('Registration failed: ' + data.message);
            }
        } catch (error) {
            console.error('Registration error:', error);
            setMessage('Cannot connect to backend. Please check if backend is running on http://localhost:5244');
        }
        setLoading(false);
    };

    const handleAddStudent = async (e) => {
        e.preventDefault();
        setLoading(true);
        
        try {
            const response = await fetch(`${API_URL}/Students`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(newStudent)
            });
            
            const data = await response.json();
            if (data.success) {
                setMessage('Student added successfully!');
                setShowAddForm(false);
                setNewStudent({ name: '', email: '', age: '', course: '' });
                loadStudents();
            } else {
                setMessage('Failed to add student: ' + data.message);
            }
        } catch (error) {
            setMessage('Error adding student.');
        }
        setLoading(false);
    };

    const handleDeleteStudent = async (id) => {
        if (window.confirm('Are you sure you want to delete this student?')) {
            try {
                const response = await fetch(`${API_URL}/Students/${id}`, {
                    method: 'DELETE',
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                
                const data = await response.json();
                if (data.success) {
                    setMessage('Student deleted successfully!');
                    loadStudents();
                } else {
                    setMessage('Failed to delete student');
                }
            } catch (error) {
                setMessage('Error deleting student');
            }
        }
    };

    const handleUpdateStudent = async (e) => {
        e.preventDefault();
        setLoading(true);
        
        try {
            const response = await fetch(`${API_URL}/Students/${editingStudent.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(editingStudent)
            });
            
            const data = await response.json();
            if (data.success) {
                setMessage('Student updated successfully!');
                setEditingStudent(null);
                loadStudents();
            } else {
                setMessage('Failed to update student');
            }
        } catch (error) {
            setMessage('Error updating student');
        }
        setLoading(false);
    };

    const handleLogout = () => {
        localStorage.clear();
        setToken(null);
        setUser(null);
        setStudents([]);
        setUsername('');
        setPassword('');
        setMessage('Logged out');
    };

    if (editingStudent && user?.role === 'Admin') {
        return (
            <div className="container mt-5">
                <div className="row justify-content-center">
                    <div className="col-md-6">
                        <div className="card">
                            <div className="card-header bg-warning text-white">
                                <h3>Edit Student</h3>
                                <button className="btn btn-light btn-sm float-end" onClick={() => setEditingStudent(null)}>X</button>
                            </div>
                            <div className="card-body">
                                {message && <div className="alert alert-info">{message}</div>}
                                <form onSubmit={handleUpdateStudent}>
                                    <div className="mb-3">
                                        <label>Name</label>
                                        <input type="text" className="form-control" 
                                            value={editingStudent.name}
                                            onChange={(e) => setEditingStudent({...editingStudent, name: e.target.value})}
                                            required />
                                    </div>
                                    <div className="mb-3">
                                        <label>Email</label>
                                        <input type="email" className="form-control" 
                                            value={editingStudent.email}
                                            onChange={(e) => setEditingStudent({...editingStudent, email: e.target.value})}
                                            required />
                                    </div>
                                    <div className="mb-3">
                                        <label>Age</label>
                                        <input type="number" className="form-control" 
                                            value={editingStudent.age}
                                            onChange={(e) => setEditingStudent({...editingStudent, age: e.target.value})}
                                            required />
                                    </div>
                                    <div className="mb-3">
                                        <label>Course</label>
                                        <input type="text" className="form-control" 
                                            value={editingStudent.course}
                                            onChange={(e) => setEditingStudent({...editingStudent, course: e.target.value})}
                                            required />
                                    </div>
                                    <button type="submit" className="btn btn-warning" disabled={loading}>
                                        {loading ? 'Updating...' : 'Update Student'}
                                    </button>
                                    <button type="button" className="btn btn-secondary ms-2" onClick={() => setEditingStudent(null)}>
                                        Cancel
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (showAddForm && user?.role === 'Admin') {
        return (
            <div className="container mt-5">
                <div className="row justify-content-center">
                    <div className="col-md-6">
                        <div className="card">
                            <div className="card-header bg-primary text-white">
                                <h3>Add New Student</h3>
                                <button className="btn btn-light btn-sm float-end" onClick={() => setShowAddForm(false)}>X</button>
                            </div>
                            <div className="card-body">
                                {message && <div className="alert alert-info">{message}</div>}
                                <form onSubmit={handleAddStudent}>
                                    <div className="mb-3">
                                        <label>Name *</label>
                                        <input type="text" className="form-control" 
                                            value={newStudent.name}
                                            onChange={(e) => setNewStudent({...newStudent, name: e.target.value})}
                                            required />
                                    </div>
                                    <div className="mb-3">
                                        <label>Email *</label>
                                        <input type="email" className="form-control" 
                                            value={newStudent.email}
                                            onChange={(e) => setNewStudent({...newStudent, email: e.target.value})}
                                            required />
                                    </div>
                                    <div className="mb-3">
                                        <label>Age *</label>
                                        <input type="number" className="form-control" 
                                            value={newStudent.age}
                                            onChange={(e) => setNewStudent({...newStudent, age: e.target.value})}
                                            required />
                                    </div>
                                    <div className="mb-3">
                                        <label>Course *</label>
                                        <input type="text" className="form-control" 
                                            value={newStudent.course}
                                            onChange={(e) => setNewStudent({...newStudent, course: e.target.value})}
                                            required />
                                    </div>
                                    <button type="submit" className="btn btn-primary" disabled={loading}>
                                        {loading ? 'Saving...' : 'Save Student'}
                                    </button>
                                    <button type="button" className="btn btn-secondary ms-2" onClick={() => setShowAddForm(false)}>
                                        Cancel
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (token && user) {
        return (
            <div className="container mt-4">
                <div className="card">
                    <div className="card-header bg-primary text-white">
                        <h2>Student Management System</h2>
                        <button className="btn btn-light btn-sm float-end" onClick={handleLogout}>Logout</button>
                    </div>
                    <div className="card-body">
                        <h4>Welcome, {user.username}!</h4>
                        <p className="badge bg-info">Role: {user.role}</p>
                        
                        {message && <div className="alert alert-success mt-2">{message}</div>}
                        
                        <hr />
                        
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <h5>Student List</h5>
                            {user.role === 'Admin' && (
                                <button className="btn btn-primary btn-sm" onClick={() => setShowAddForm(true)}>
                                    + Add New Student
                                </button>
                            )}
                        </div>
                        
                        {students.length === 0 ? (
                            <div className="alert alert-info">No students found. {user.role === 'Admin' && 'Click "Add New Student" to create one.'}</div>
                        ) : (
                            <div className="table-responsive">
                                <table className="table table-striped table-bordered">
                                    <thead className="table-dark">
                                        <tr>
                                            <th>ID</th>
                                            <th>Name</th>
                                            <th>Email</th>
                                            <th>Age</th>
                                            <th>Course</th>
                                            {user.role === 'Admin' && <th>Actions</th>}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {students.map((student) => (
                                            <tr key={student.id}>
                                                <td>{student.id}</td>
                                                <td>{student.name}</td>
                                                <td>{student.email}</td>
                                                <td>{student.age}</td>
                                                <td>{student.course}</td>
                                                {user.role === 'Admin' && (
                                                    <td>
                                                        <button 
                                                            className="btn btn-warning btn-sm me-2"
                                                            onClick={() => setEditingStudent(student)}>
                                                            Edit
                                                        </button>
                                                        <button 
                                                            className="btn btn-danger btn-sm"
                                                            onClick={() => handleDeleteStudent(student.id)}>
                                                            Delete
                                                        </button>
                                                    </td>
                                                )}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="container mt-5">
            <div className="row justify-content-center">
                <div className="col-md-6">
                    <div className="card">
                        <div className="card-header">
                            <button 
                                className={`btn ${showLogin ? 'btn-primary' : 'btn-link'}`} 
                                onClick={() => {setShowLogin(true); setMessage('');}}>
                                Login
                            </button>
                            <button 
                                className={`btn ${!showLogin ? 'btn-success' : 'btn-link'}`} 
                                onClick={() => {setShowLogin(false); setMessage('');}}>
                                Register
                            </button>
                        </div>
                        <div className="card-body">
                            {message && <div className={`alert ${message.includes('successful') ? 'alert-success' : 'alert-info'}`}>{message}</div>}
                            
                            {showLogin ? (
                                <form onSubmit={handleLogin}>
                                    <h3>Login</h3>
                                    <div className="mb-3">
                                        <label>Username</label>
                                        <input type="text" className="form-control" 
                                            value={username} 
                                            onChange={(e) => setUsername(e.target.value)} 
                                            required />
                                    </div>
                                    <div className="mb-3">
                                        <label>Password</label>
                                        <input type="password" className="form-control" 
                                            value={password} 
                                            onChange={(e) => setPassword(e.target.value)} 
                                            required />
                                    </div>
                                    <button type="submit" className="btn btn-primary w-100" disabled={loading}>
                                        {loading ? 'Logging in...' : 'Login'}
                                    </button>
                                </form>
                            ) : (
                                <form onSubmit={handleRegister}>
                                    <h3>Register</h3>
                                    <div className="mb-3">
                                        <label>Username</label>
                                        <input type="text" className="form-control" 
                                            value={username} 
                                            onChange={(e) => setUsername(e.target.value)} 
                                            required />
                                    </div>
                                    <div className="mb-3">
                                        <label>Email</label>
                                        <input type="email" className="form-control" 
                                            value={email} 
                                            onChange={(e) => setEmail(e.target.value)} 
                                            required />
                                    </div>
                                    <div className="mb-3">
                                        <label>Password</label>
                                        <input type="password" className="form-control" 
                                            value={password} 
                                            onChange={(e) => setPassword(e.target.value)} 
                                            required />
                                    </div>
                                    <button type="submit" className="btn btn-success w-100" disabled={loading}>
                                        {loading ? 'Registering...' : 'Register'}
                                    </button>
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default App;