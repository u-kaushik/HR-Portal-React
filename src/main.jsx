import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  BriefcaseBusiness,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  LogOut,
  Search,
  ShieldCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import employeesSeed from './data/employees.json';
import leaveSeed from './data/leaveRequests.json';
import './styles.css';

const demoUsers = [
  { email: 'hr@peopleops.test', password: 'hr123', role: 'hr', name: 'Aisha Khan' },
  { email: 'employee@peopleops.test', password: 'emp123', role: 'employee', name: 'Daniel Reed', employeeId: 'EMP-104' },
];

function App() {
  const [employees, setEmployees] = useState(employeesSeed);
  const [leaveRequests, setLeaveRequests] = useState(leaveSeed);
  const [currentUser, setCurrentUser] = useState(null);
  const [authMode, setAuthMode] = useState('login');
  const [activeView, setActiveView] = useState('dashboard');

  function login(credentials) {
    const match = demoUsers.find(
      (user) => user.email === credentials.email && user.password === credentials.password,
    );

    if (!match) return false;
    setCurrentUser(match);
    setActiveView('dashboard');
    return true;
  }

  function registerEmployee(formData) {
    const id = `EMP-${String(employees.length + 101).padStart(3, '0')}`;
    const newEmployee = {
      id,
      name: formData.name,
      email: formData.email,
      department: formData.department,
      role: formData.role,
      location: formData.location,
      status: 'Onboarding',
      startDate: formData.startDate,
      phone: formData.phone,
    };

    setEmployees((items) => [newEmployee, ...items]);
    setCurrentUser({ email: formData.email, role: 'employee', name: formData.name, employeeId: id });
    setActiveView('profile');
  }

  function submitLeave(formData) {
    const employee = employees.find((item) => item.id === currentUser.employeeId);
    setLeaveRequests((items) => [
      {
        id: `LR-${items.length + 201}`,
        employeeId: currentUser.employeeId,
        employeeName: employee?.name || currentUser.name,
        type: formData.type,
        from: formData.from,
        to: formData.to,
        days: formData.days,
        status: 'Pending',
        reason: formData.reason,
      },
      ...items,
    ]);
    setActiveView('leave');
  }

  function updateLeaveStatus(id, status) {
    setLeaveRequests((items) => items.map((item) => (item.id === id ? { ...item, status } : item)));
  }

  if (!currentUser) {
    return (
      <AuthScreen
        authMode={authMode}
        onModeChange={setAuthMode}
        onLogin={login}
        onRegister={registerEmployee}
      />
    );
  }

  return (
    <PortalShell
      activeView={activeView}
      currentUser={currentUser}
      onNavigate={setActiveView}
      onLogout={() => setCurrentUser(null)}
    >
      {activeView === 'dashboard' && (
        <Dashboard
          currentUser={currentUser}
          employees={employees}
          leaveRequests={leaveRequests}
          onNavigate={setActiveView}
        />
      )}
      {activeView === 'employees' && currentUser.role === 'hr' && <EmployeeDirectory employees={employees} />}
      {activeView === 'leave' && (
        <LeaveManager
          currentUser={currentUser}
          leaveRequests={leaveRequests}
          onSubmitLeave={submitLeave}
          onUpdateStatus={updateLeaveStatus}
        />
      )}
      {activeView === 'profile' && (
        <EmployeeProfile
          currentUser={currentUser}
          employees={employees}
          onUpdateProfile={(profile) =>
            setEmployees((items) => items.map((item) => (item.id === profile.id ? profile : item)))
          }
        />
      )}
      {activeView === 'onboarding' && <Onboarding employees={employees} />}
    </PortalShell>
  );
}

function AuthScreen({ authMode, onModeChange, onLogin, onRegister }) {
  const [error, setError] = useState('');
  const isLogin = authMode === 'login';

  function handleSubmit(event) {
    event.preventDefault();
    setError('');
    const data = Object.fromEntries(new FormData(event.currentTarget));

    if (isLogin) {
      const ok = onLogin(data);
      if (!ok) setError('Use hr@peopleops.test / hr123 or employee@peopleops.test / emp123');
      return;
    }

    onRegister(data);
  }

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <div className="brand-row">
          <span className="brand-mark"><ShieldCheck size={24} /></span>
          <span>PeopleOps HR Portal</span>
        </div>
        <h1>{isLogin ? 'Secure HR access' : 'Employee registration'}</h1>
        <p>
          {isLogin
            ? 'Manage employee records, leave requests, and onboarding from one responsive React portal.'
            : 'Create an employee profile and start the onboarding workflow.'}
        </p>

        <form className="form-grid" onSubmit={handleSubmit}>
          {!isLogin && (
            <>
              <label>
                Full name
                <input name="name" required placeholder="Priya Sharma" />
              </label>
              <label>
                Phone
                <input name="phone" required placeholder="+44 7700 900123" />
              </label>
              <label>
                Department
                <select name="department" required defaultValue="">
                  <option value="" disabled>Choose department</option>
                  <option>Engineering</option>
                  <option>Finance</option>
                  <option>Operations</option>
                  <option>People</option>
                </select>
              </label>
              <label>
                Job role
                <input name="role" required placeholder="Frontend Developer" />
              </label>
              <label>
                Location
                <input name="location" required placeholder="London" />
              </label>
              <label>
                Start date
                <input name="startDate" required type="date" />
              </label>
            </>
          )}
          <label>
            Email
            <input name="email" required type="email" placeholder="name@company.com" />
          </label>
          {isLogin && (
            <label>
              Password
              <input name="password" required type="password" placeholder="Enter password" />
            </label>
          )}
          {error && <p className="error-text">{error}</p>}
          <button className="primary-button" type="submit">
            {isLogin ? 'Log in' : 'Register'}
          </button>
        </form>

        <button className="link-button" onClick={() => onModeChange(isLogin ? 'signup' : 'login')}>
          {isLogin ? 'New employee? Register here' : 'Already registered? Log in'}
        </button>
      </section>
    </main>
  );
}

function PortalShell({ activeView, children, currentUser, onLogout, onNavigate }) {
  const navItems = [
    { key: 'dashboard', label: 'Dashboard', icon: BriefcaseBusiness },
    ...(currentUser.role === 'hr' ? [{ key: 'employees', label: 'Employees', icon: Users }] : []),
    { key: 'leave', label: 'Leave', icon: CalendarCheck },
    { key: 'profile', label: 'Profile', icon: UserPlus },
    ...(currentUser.role === 'hr' ? [{ key: 'onboarding', label: 'Onboarding', icon: ClipboardList }] : []),
  ];

  return (
    <div className="portal">
      <aside className="sidebar">
        <div className="brand-row">
          <span className="brand-mark"><ShieldCheck size={22} /></span>
          <span>PeopleOps</span>
        </div>
        <nav>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                className={activeView === item.key ? 'nav-button active' : 'nav-button'}
                key={item.key}
                onClick={() => onNavigate(item.key)}
              >
                <Icon size={18} />
                {item.label}
              </button>
            );
          })}
        </nav>
      </aside>
      <div className="content">
        <header className="topbar">
          <div>
            <p className="eyebrow">{currentUser.role === 'hr' ? 'HR Workspace' : 'Employee Self-Service'}</p>
            <h2>Welcome, {currentUser.name}</h2>
          </div>
          <button className="ghost-button" onClick={onLogout}>
            <LogOut size={18} />
            Sign out
          </button>
        </header>
        {children}
      </div>
    </div>
  );
}

function Dashboard({ currentUser, employees, leaveRequests, onNavigate }) {
  const pending = leaveRequests.filter((request) => request.status === 'Pending').length;
  const onboarding = employees.filter((employee) => employee.status === 'Onboarding').length;
  const employeeLeave = leaveRequests.filter((request) => request.employeeId === currentUser.employeeId);

  if (currentUser.role === 'employee') {
    return (
      <section className="stack">
        <div className="hero-strip">
          <h1>Employee services</h1>
          <p>Update your profile, request leave, and track HR services from any device.</p>
          <button className="primary-button" onClick={() => onNavigate('leave')}>Request leave</button>
        </div>
        <div className="metric-grid">
          <Metric label="My leave requests" value={employeeLeave.length} icon={CalendarCheck} />
          <Metric label="Pending approvals" value={employeeLeave.filter((item) => item.status === 'Pending').length} icon={ClipboardList} />
        </div>
      </section>
    );
  }

  return (
    <section className="stack">
      <div className="hero-strip">
        <h1>HR operations dashboard</h1>
        <p>Review workforce data, approve leave, and keep onboarding moving with fewer manual steps.</p>
      </div>
      <div className="metric-grid">
        <Metric label="Employees" value={employees.length} icon={Users} />
        <Metric label="Pending leave" value={pending} icon={CalendarCheck} />
        <Metric label="Onboarding" value={onboarding} icon={ClipboardList} />
      </div>
      <div className="two-column">
        <RecentList title="Recent employee records" items={employees.slice(0, 4).map((item) => `${item.name} · ${item.department}`)} />
        <RecentList title="Leave queue" items={leaveRequests.slice(0, 4).map((item) => `${item.employeeName} · ${item.status}`)} />
      </div>
    </section>
  );
}

function Metric({ label, value, icon: Icon }) {
  return (
    <article className="metric-card">
      <Icon size={24} />
      <strong>{value}</strong>
      <span>{label}</span>
    </article>
  );
}

function RecentList({ title, items }) {
  return (
    <section className="panel">
      <h3>{title}</h3>
      <ul className="clean-list">
        {items.map((item) => <li key={item}>{item}</li>)}
      </ul>
    </section>
  );
}

function EmployeeDirectory({ employees }) {
  const [query, setQuery] = useState('');
  const filtered = useMemo(
    () => employees.filter((employee) => `${employee.name} ${employee.department} ${employee.role}`.toLowerCase().includes(query.toLowerCase())),
    [employees, query],
  );

  return (
    <section className="panel">
      <div className="section-header">
        <div>
          <p className="eyebrow">Employee Profiles</p>
          <h1>Manage employee data</h1>
        </div>
        <label className="search-box">
          <Search size={18} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search employees" />
        </label>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Department</th>
              <th>Role</th>
              <th>Location</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((employee) => (
              <tr key={employee.id}>
                <td>{employee.name}<span>{employee.email}</span></td>
                <td>{employee.department}</td>
                <td>{employee.role}</td>
                <td>{employee.location}</td>
                <td><span className={`status ${employee.status.toLowerCase()}`}>{employee.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function LeaveManager({ currentUser, leaveRequests, onSubmitLeave, onUpdateStatus }) {
  const requests = currentUser.role === 'hr'
    ? leaveRequests
    : leaveRequests.filter((request) => request.employeeId === currentUser.employeeId);

  function handleSubmit(event) {
    event.preventDefault();
    onSubmitLeave(Object.fromEntries(new FormData(event.currentTarget)));
    event.currentTarget.reset();
  }

  return (
    <section className="two-column leave-layout">
      {currentUser.role === 'employee' && (
        <form className="panel form-grid" onSubmit={handleSubmit}>
          <h1>Submit leave request</h1>
          <label>
            Leave type
            <select name="type" required>
              <option>Annual Leave</option>
              <option>Sick Leave</option>
              <option>Personal Leave</option>
            </select>
          </label>
          <label>
            From
            <input name="from" type="date" required />
          </label>
          <label>
            To
            <input name="to" type="date" required />
          </label>
          <label>
            Days
            <input name="days" type="number" min="1" required />
          </label>
          <label className="full-span">
            Reason
            <textarea name="reason" rows="4" required placeholder="Brief reason for leave" />
          </label>
          <button className="primary-button" type="submit">Submit request</button>
        </form>
      )}
      <section className="panel">
        <div className="section-header">
          <div>
            <p className="eyebrow">Leave Management</p>
            <h1>{currentUser.role === 'hr' ? 'Approval queue' : 'My requests'}</h1>
          </div>
        </div>
        <div className="request-list">
          {requests.map((request) => (
            <article className="request-card" key={request.id}>
              <div>
                <strong>{request.employeeName}</strong>
                <span>{request.type} · {request.from} to {request.to} · {request.days} days</span>
                <p>{request.reason}</p>
              </div>
              <div className="request-actions">
                <span className={`status ${request.status.toLowerCase()}`}>{request.status}</span>
                {currentUser.role === 'hr' && request.status === 'Pending' && (
                  <>
                    <button className="icon-button approve" onClick={() => onUpdateStatus(request.id, 'Approved')} title="Approve">
                      <CheckCircle2 size={18} />
                    </button>
                    <button className="icon-button reject" onClick={() => onUpdateStatus(request.id, 'Rejected')} title="Reject">×</button>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    </section>
  );
}

function EmployeeProfile({ currentUser, employees, onUpdateProfile }) {
  const profile = employees.find((employee) => employee.id === currentUser.employeeId) || employees[0];

  function handleSubmit(event) {
    event.preventDefault();
    onUpdateProfile({ ...profile, ...Object.fromEntries(new FormData(event.currentTarget)) });
  }

  return (
    <form className="panel form-grid" onSubmit={handleSubmit}>
      <div className="section-header full-span">
        <div>
          <p className="eyebrow">Personal Information</p>
          <h1>{currentUser.role === 'hr' ? 'Sample employee profile' : 'Update my details'}</h1>
        </div>
      </div>
      <label>
        Full name
        <input name="name" defaultValue={profile?.name || ''} required />
      </label>
      <label>
        Email
        <input name="email" defaultValue={profile?.email || ''} type="email" required />
      </label>
      <label>
        Phone
        <input name="phone" defaultValue={profile?.phone || ''} required />
      </label>
      <label>
        Department
        <input name="department" defaultValue={profile?.department || ''} required />
      </label>
      <label>
        Role
        <input name="role" defaultValue={profile?.role || ''} required />
      </label>
      <label>
        Location
        <input name="location" defaultValue={profile?.location || ''} required />
      </label>
      <button className="primary-button" type="submit">Save profile</button>
    </form>
  );
}

function Onboarding({ employees }) {
  const onboarding = employees.filter((employee) => employee.status === 'Onboarding');

  return (
    <section className="panel">
      <p className="eyebrow">New employee details</p>
      <h1>Onboarding tracker</h1>
      <div className="onboarding-grid">
        {onboarding.map((employee) => (
          <article className="onboarding-card" key={employee.id}>
            <span className="status onboarding">Onboarding</span>
            <h3>{employee.name}</h3>
            <p>{employee.role} · {employee.department}</p>
            <ul className="clean-list">
              <li>Profile submitted</li>
              <li>Documents pending</li>
              <li>HR induction scheduled</li>
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}

createRoot(document.getElementById('root')).render(<App />);
