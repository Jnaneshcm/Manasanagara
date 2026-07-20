import { useEffect, useState } from 'react';
import './App.css';
import logo from './assets/logo.svg';
import {
  getFirebaseConnectionState,
  saveFeedback,
  saveResident,
  subscribeToFeedback,
  subscribeToResidents,
} from './firebase';

const defaultResidents = [
  {
    id: 'sample-1',
    name: 'Ramesh Kumar',
    houseNumber: 'A-101',
    phoneNumber: '+91 98765 43210',
    address: 'Manasagara, Bangalore',
    membershipType: 'Family',
  },
];

const defaultFeedback = [
  {
    id: 'feedback-sample-1',
    residentName: 'Anita Rao',
    houseNumber: 'B-204',
    category: 'suggestion',
    message: 'Please add a weekend yoga session in the park for all age groups.',
    createdAt: '2026-07-20T09:00:00.000Z',
  },
];

  


const galleryImages = [
  {
    id: 1,
    title: "Rajyotsava",
    photos: [
      "https://6a5d355653cbb51f47854932.imgix.net/Manasanagara/ManasanagaraEvent1.jpeg?auto=format&fit=crop&w=900&q=80",
      'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=900&q=80',
    ],
  },
  {
    id: 2,
    title: "Madduramma",
    photos: [
      "/images/SportsDay/ManasanagaraEvent1.jpeg",
      "/images/SportsDay/photo2.jpg",
      "/images/SportsDay/photo3.jpg",
    ],
  },
  {
    id: 3,
    title: "Independence Day",
    photos: [
      "/images/IndependenceDay/ManasanagaraEvent1.jpeg",
      "/images/IndependenceDay/photo2.jpg",
      "/images/IndependenceDay/photo3.jpg",
      "/images/IndependenceDay/photo4.jpg",
      "/images/IndependenceDay/photo5.jpg",
    ],
  },
];


const aboutSections = [
  {
    title: 'Management',
    body: 'A dedicated management team supports the community through coordination, communication, and planning of resident activities.',
    actionLabel: 'View Management Team',
    actionTarget: 'management',
  },
  {
    title: 'By-Law Details',
    body: 'Community guidelines promote harmony, safety, and shared responsibility for all residents and visitors.',
    actionLabel: 'Open By-Laws',
    actionTarget: 'bylaws',
  },
  {
    title: 'Leadership History',
    body: 'Over the years, the society has grown through committed leadership and collective participation in meaningful initiatives.',
    actionLabel: 'View Leadership History',
    actionTarget: 'leadership',
  },
];

const managementMembers = [
  { name: 'Mr. Vedhavyasa', designation: 'President', phone: '+91 9448230125', photo: '/images/management/vedhavyasa.jpeg' },
  { name: 'Mrs. Bharathi B M', designation: 'Vice President', phone: '+91 9448230125', photo: '/images/management/Bharathi.jpeg' },
  { name: 'Mr. KC Lakshmi Narayan', designation: 'Vice President', phone: '+91 9448230125', photo: '/images/management/LakshmiNarayan.jpeg' },
  { name: 'Mr. Sridhar Murthy', designation: 'General Secretary', phone: '+91 9449931318', photo: '/images/management/Sridhar.jpeg' },
  { name: 'Mr. C Narayan', designation: 'Treasurer', phone: '+91 98765 0003', photo: '/images/management/Sridhar.jpeg' },
  { name: 'Mr. S Ramesh', designation: 'Joint Secretary', phone: '+91 9449931318', photo: '/images/management/sRamesh.jpeg' },
  { name: 'Mr. C M Jnanesh', designation: 'Organising Secretary', phone: '+91 8792212019', photo: '/images/management/Sridhar.jpeg' },
  { name: 'Mrs. H RamaDevi ', designation: 'Executive Member', phone: '+91 98765 0003', photo: '/images/management/Ramadevi.jpeg' },
  { name: 'Mrs. Sudha Sridhar ', designation: 'Executive Member', phone: '+91 98765 0003', photo: '/images/management/SudhaSridhar.jpeg' },
  { name: 'Mr. Narase Gowda ', designation: 'Executive Member', phone: '+91 98765 0003', photo: '/images/management/naraseGowda.jpeg' },
  
];

const leadershipHistory = [
  {
    name: 'Mr. Ramana Nayak',
    duration: '2018 - 2020',
    summary: 'Led the neighbourhood through several safety and beautification initiatives that strengthened community pride.',
  },
  
];

function App() {
  const [view, setView] = useState('home');
  const [isAdmin, setIsAdmin] = useState(false);
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [residentForm, setResidentForm] = useState({
    name: '',
    houseNumber: '',
    phoneNumber: '',
    address: '',
    membershipType: '',
  });
  const [residents, setResidents] = useState(defaultResidents);
  const [feedbackForm, setFeedbackForm] = useState({
    residentName: '',
    houseNumber: '',
    category: 'suggestion',
    message: '',
  });
  const [feedbackEntries, setFeedbackEntries] = useState(defaultFeedback);
  const [status, setStatus] = useState('');
  const [feedbackStatus, setFeedbackStatus] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [firebaseConnectionState, setFirebaseConnectionState] = useState(getFirebaseConnectionState());

  useEffect(() => {
    const unsubscribe = subscribeToResidents((nextResidents) => {
      setResidents(nextResidents && nextResidents.length ? nextResidents : defaultResidents);
      setFirebaseConnectionState(getFirebaseConnectionState());
    });

    return () => unsubscribe && unsubscribe();
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeToFeedback((nextFeedbackEntries) => {
      setFeedbackEntries(nextFeedbackEntries && nextFeedbackEntries.length ? nextFeedbackEntries : defaultFeedback);
      setFirebaseConnectionState(getFirebaseConnectionState());
    });

    return () => unsubscribe && unsubscribe();
  }, []);

  const openAdminArea = () => {
    setStatus('');
    setView(isAdmin ? 'admin' : 'admin-login');
  };

  const handleLogin = (event) => {
    event.preventDefault();
    if (credentials.username === 'admin' && credentials.password === 'manasagara@2026') {
      setView('admin');
      setIsAdmin(true);
      setStatus('Welcome admin. You can add or update resident details.');
    } else {
      setStatus('Invalid admin credentials.');
    }
  };

  const handleResidentSubmit = async (event) => {
    event.preventDefault();
    if (!isAdmin) {
      setStatus('Please log in as admin to add resident details.');
      setView('admin-login');
      return;
    }

    if (!residentForm.name || !residentForm.houseNumber || !residentForm.phoneNumber) {
      setStatus('Please fill the required resident fields.');
      return;
    }

    const payload = { ...residentForm, createdAt: new Date().toISOString() };
    const savedResident = await saveResident(payload);
    setResidents((current) => [savedResident, ...current]);
    setResidentForm({ name: '', houseNumber: '', phoneNumber: '', address: '', membershipType: '' });
    setEditingId(null);

    if (savedResident.storedInFirebase === false) {
      setStatus('Resident saved locally. Please enable Firestore rules or check your Firebase project connection to sync to the cloud.');
    } else {
      setStatus('Resident saved successfully.');
    }
  };

  const handleFeedbackSubmit = async (event) => {
    event.preventDefault();

    if (!feedbackForm.residentName || !feedbackForm.houseNumber || !feedbackForm.message) {
      setFeedbackStatus('Please fill your name, house number, and message.');
      return;
    }

    const payload = {
      ...feedbackForm,
      createdAt: new Date().toISOString(),
    };

    const savedFeedback = await saveFeedback(payload);
    setFeedbackEntries((current) => [savedFeedback, ...current]);
    setFeedbackForm({
      residentName: '',
      houseNumber: '',
      category: 'suggestion',
      message: '',
    });

    if (savedFeedback.storedInFirebase === false) {
      setFeedbackStatus('Your feedback was saved on this device. Please check Firebase permissions to sync it online.');
    } else {
      setFeedbackStatus(
        savedFeedback.category === 'complaint'
          ? 'Your complaint has been submitted successfully.'
          : 'Your suggestion has been submitted successfully.',
      );
    }
  };

  const startEdit = (resident) => {
    if (!isAdmin) {
      setStatus('Please log in as admin to edit resident details.');
      setView('admin-login');
      return;
    }

    setEditingId(resident.id);
    setResidentForm({
      name: resident.name,
      houseNumber: resident.houseNumber,
      phoneNumber: resident.phoneNumber,
      address: resident.address,
      membershipType: resident.membershipType || '',
    });
    setView('admin');
  };

  const handleLogout = () => {
    setIsAdmin(false);
    setCredentials({ username: '', password: '' });
    setResidentForm({ name: '', houseNumber: '', phoneNumber: '', address: '', membershipType: '' });
    setEditingId(null);
    setStatus('Admin logged out.');
    setView('admin-login');
  };

  const [selectedEvent, setSelectedEvent] = useState(null);

const openGallery = (event) => {
  setSelectedEvent(event);
};

  const closeGallery = () => {
    setSelectedEvent(null);
  };


  const renderInfoCard = (section) => (
    <article key={section.title} className="info-card">
      <h4>{section.title}</h4>
      <p>{section.body}</p>
      <button type="button" className="link-btn" onClick={() => setView(section.actionTarget)}>
        {section.actionLabel}
      </button>
    </article>
  );

  return (
    <div className="page-shell">
      <header className="topbar">
        <div className="brand-wrap">
          <img src={logo} alt="Manasagara logo" className="brand-logo" />
          <div>
            <p className="eyebrow">Community Association</p>
            <h1>ಮಾನಸನಗರ</h1>
            <p className="subtext">ಕ್ಷೇಮಾಭಿವೃದ್ದಿ ಸಂಘ,ನಾಗರಬಾವಿ</p>
          </div>
        </div>
        <nav className="nav-links">
          <a href="#home" onClick={() => setView('home')}>Home</a>
          <a href="#about" onClick={() => setView('home')}>About</a>
          <a href="#membership" onClick={() => setView('home')}>Membership</a>
          <a href="#residents" onClick={() => setView('residents')}>Residents</a>
          <a href="#suggestions" onClick={() => setView('suggestions')}>Suggestions</a>
          <a href="#gallery" onClick={() => setView('home')}>Gallery</a>
          <a href="#contact" onClick={() => setView('home')}>Contact</a>
          <a href="#admin" onClick={openAdminArea}>Admin</a>
        </nav>
      </header>

      <main>
        {view === 'management' ? (
          <section className="section-card">
            <div className="section-header">
              <div>
                <p className="eyebrow">Community support</p>
                <h3>Management Team</h3>
              </div>
              <button className="secondary-btn" type="button" onClick={() => setView('home')}>Back to home</button>
            </div>
            <div className="card-grid">
              {managementMembers.map((member) => (
                <article key={member.name} className="info-card">
                  {member.photo ? (
                    <img src={member.photo} alt={`${member.name} portrait`} className="member-photo" />
                  ) : (
                    <div className="member-photo member-photo-placeholder" aria-label={`${member.name} photo placeholder`}>
                      <span>Photo</span>
                    </div>
                  )}
                  <h4>{member.name}</h4>
                  <p><strong>Designation:</strong> {member.designation}</p>
                  <p><strong>Phone:</strong> {member.phone}</p>
                </article>
              ))}
            </div>
          </section>
        ) : view === 'bylaws' ? (
          <section className="section-card">
            <div className="section-header">
              <div>
                <p className="eyebrow">Association documents</p>
                <h3>By-Laws</h3>
              </div>
              <button className="secondary-btn" type="button" onClick={() => setView('home')}>Back to home</button>
            </div>
            <div className="pdf-card">
              <h4>Association By-Laws</h4>
              <p>This section is ready to display the official PDF document for the association by-laws.</p>
              <a className="primary-btn" href="https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf" target="_blank" rel="noreferrer">Open By-Laws PDF</a>
            </div>
          </section>
        ) : view === 'leadership' ? (
          <section className="section-card">
            <div className="section-header">
              <div>
                <p className="eyebrow">Community history</p>
                <h3>Leadership History</h3>
              </div>
              <button className="secondary-btn" type="button" onClick={() => setView('home')}>Back to home</button>
            </div>
            <div className="card-grid">
              {leadershipHistory.map((leader) => (
                <article key={leader.name} className="info-card">
                  <h4>{leader.name}</h4>
                  <p><strong>Duration:</strong> {leader.duration}</p>
                  <p>{leader.summary}</p>
                </article>
              ))}
            </div>
          </section>
        ) : view === 'residents' ? (
          <section className="section-card">
            <div className="section-header">
              <div>
                <p className="eyebrow">Resident directory</p>
                <h3>Resident Directory</h3>
              </div>
              <button className="secondary-btn" type="button" onClick={() => setView('home')}>Back to home</button>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>House</th>
                    <th>Phone</th>
                    <th>Address</th>
                    <th>Membership Type</th>
                  </tr>
                </thead>
                <tbody>
                  {residents.map((resident) => (
                    <tr key={resident.id || resident.houseNumber}>
                      <td>{resident.name}</td>
                      <td>{resident.houseNumber}</td>
                      <td>{resident.phoneNumber}</td>
                      <td>{resident.address}</td>
                      <td>{resident.membershipType || 'N/A'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : view === 'suggestions' ? (
          <section className="section-card">
            <div className="section-header">
              <div>
                <p className="eyebrow">Resident voices</p>
                <h3>Suggestions</h3>
              </div>
              <button className="secondary-btn" type="button" onClick={() => setView('home')}>Back to home</button>
            </div>

            <div className="feedback-grid">
              <form className="auth-form feedback-form" onSubmit={handleFeedbackSubmit}>
                <h4>Raise a complaint or provide a suggestion</h4>
                <input
                  type="text"
                  placeholder="Resident Name"
                  value={feedbackForm.residentName}
                  onChange={(event) => setFeedbackForm({ ...feedbackForm, residentName: event.target.value })}
                />
                <input
                  type="text"
                  placeholder="House Number"
                  value={feedbackForm.houseNumber}
                  onChange={(event) => setFeedbackForm({ ...feedbackForm, houseNumber: event.target.value })}
                />
                <select
                  value={feedbackForm.category}
                  onChange={(event) => setFeedbackForm({ ...feedbackForm, category: event.target.value })}
                >
                  <option value="suggestion">Suggestion</option>
                  <option value="complaint">Complaint</option>
                </select>
                <textarea
                  placeholder="Write your complaint or suggestion"
                  rows="5"
                  value={feedbackForm.message}
                  onChange={(event) => setFeedbackForm({ ...feedbackForm, message: event.target.value })}
                />
                <button type="submit">Submit</button>
                {feedbackStatus ? <p className="status-text">{feedbackStatus}</p> : null}
              </form>

              <div className="feedback-list">
                <div className={`connection-pill ${firebaseConnectionState === 'connected' ? 'connected' : 'disconnected'}`}>
                  {firebaseConnectionState === 'connected' ? 'Syncing with Firebase' : 'Showing local data'}
                </div>
                {feedbackEntries.map((entry) => (
                  <article key={entry.id} className="feedback-card">
                    <div className="feedback-card-header">
                      <div>
                        <h4>{entry.residentName}</h4>
                        <p>{entry.houseNumber}</p>
                      </div>
                      <span className={`feedback-tag feedback-tag-${entry.category}`}>{entry.category}</span>
                    </div>
                    <p className="feedback-message">{entry.message}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        ) : view === 'admin-login' ? (
          <section id="admin" className="section-card admin-panel">
            <div className="section-header">
              <div>
                <p className="eyebrow">Protected area</p>
                <h3>Admin Login</h3>
              </div>
              <button className="secondary-btn" type="button" onClick={() => setView('home')}>Back to site</button>
            </div>

            <form className="auth-form" onSubmit={handleLogin}>
              <h4>Sign in to manage residents</h4>
              <input
                type="text"
                placeholder="Username"
                value={credentials.username}
                onChange={(event) => setCredentials({ ...credentials, username: event.target.value })}
              />
              <input
                type="password"
                placeholder="Password"
                value={credentials.password}
                onChange={(event) => setCredentials({ ...credentials, password: event.target.value })}
              />
              <button type="submit">Login</button>
            </form>

            {status ? <p className="status-text">{status}</p> : null}
          </section>
        ) : view === 'admin' ? (
          <section id="admin" className="section-card admin-panel">
            <div className="section-header">
              <div>
                <p className="eyebrow">Protected area</p>
                <h3>Admin Dashboard</h3>
              </div>
              <div className={`connection-pill ${firebaseConnectionState === 'connected' ? 'connected' : 'disconnected'}`}>
                {firebaseConnectionState === 'connected' ? 'Connected to Firebase' : 'Firebase unavailable'}
              </div>
              <button className="secondary-btn" type="button" onClick={handleLogout}>Logout</button>
              <button className="secondary-btn" type="button" onClick={() => setView('home')}>Back to site</button>
            </div>

            <div className="admin-grid">
              <form className="auth-form resident-form" onSubmit={handleResidentSubmit}>
                <h4>{editingId ? 'Edit Resident' : 'Add Resident'}</h4>
                <input type="text" placeholder="Name" value={residentForm.name} onChange={(event) => setResidentForm({ ...residentForm, name: event.target.value })} />
                <input type="text" placeholder="House Number" value={residentForm.houseNumber} onChange={(event) => setResidentForm({ ...residentForm, houseNumber: event.target.value })} />
                <input type="text" placeholder="Phone Number" value={residentForm.phoneNumber} onChange={(event) => setResidentForm({ ...residentForm, phoneNumber: event.target.value })} />
                <input type="text" placeholder="Address" value={residentForm.address} onChange={(event) => setResidentForm({ ...residentForm, address: event.target.value })} />
                <input type="text" placeholder="Membership Type" value={residentForm.membershipType} onChange={(event) => setResidentForm({ ...residentForm, membershipType: event.target.value })} />
                <button type="submit">{editingId ? 'Update Resident' : 'Add Resident'}</button>
              </form>

              <div className="admin-table-card">
                <h4>Resident Directory</h4>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>House</th>
                        <th>Phone</th>
                        <th>Address</th>
                        <th>Membership Type</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {residents.map((resident) => (
                        <tr key={resident.id || resident.houseNumber}>
                          <td>{resident.name}</td>
                          <td>{resident.houseNumber}</td>
                          <td>{resident.phoneNumber}</td>
                          <td>{resident.address}</td>
                          <td>{resident.membershipType || 'N/A'}</td>
                          <td>
                            <button type="button" className="link-btn" onClick={() => startEdit(resident)}>Edit</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {status ? <p className="status-text">{status}</p> : null}
          </section>
        ) : (
          <>
            <section id="home" className="hero-card">
              <div className="hero-copy">
                <p className="eyebrow">Welcome to our community</p>
                <h2>Home to over 200 families with a strong sense of belonging.</h2>
                <p>
                  Manasagara is a close-knit residential area in Bangalore focused on wellness, engagement, and shared community pride.
                </p>
              </div>
              <div className="hero-stats">
                <div><strong>200+</strong><span>Families</span></div>
                <div><strong>12+</strong><span>Events</span></div>
                <div><strong>24/7</strong><span>Community Care</span></div>
              </div>
            </section>

            <section id="about" className="section-card">
              <div className="section-header">
                <div>
                  <p className="eyebrow">About the community</p>
                  <h3>About</h3>
                </div>
              </div>
              <div className="about-grid">
                {aboutSections.map((section) => renderInfoCard(section))}
              </div>
            </section>

            <section id="membership" className="section-card">
              <div className="section-header">
                <div>
                  <p className="eyebrow">Community participation</p>
                  <h3>Membership</h3>
                </div>
                <span className="pill">Open to residents</span>
              </div>
              <p className="section-copy">
                Membership enables residents to stay connected with community updates, celebrations, and management communications.
              </p>
              <div className="membership-links">
                <button type="button" className="secondary-btn" onClick={() => setView('residents')}>View Resident Directory</button>
              </div>
            </section>

           <section id="gallery" className="section-card">

  <div className="section-header">
    <div>
      <p className="eyebrow">Moments from our community</p>
      <h3>Gallery</h3>
    </div>
  </div>

  {!selectedEvent ? (

    <div className="gallery-grid">

      {galleryImages.map((event) => (

        <div key={event.id} className="event-card">

          <img
            src={event.photos[0]}
            alt={event.title}
            className="event-cover"
          />

          <h3>{event.title}</h3>

          <button
            type="button"
            onClick={() => openGallery(event)}
          >
            View Album
          </button>

        </div>

      ))}

    </div>

  ) : (

    <>

      <button
        type="button"
        className="secondary-btn"
        onClick={closeGallery}
      >
        ← Back to Albums
      </button>

      <h2>{selectedEvent.title}</h2>

      <div className="gallery-grid">

        {selectedEvent.photos.map((photo, index) => (

          <img
            key={index}
            src={photo}
            alt={`Photo ${index + 1}`}
          />

        ))}

      </div>

    </>

  )}

</section>
            <section id="contact" className="section-card">
              <div className="section-header">
                <div>
                  <p className="eyebrow">Get in touch</p>
                  <h3>Contact Us</h3>
                </div>
              </div>
              <p className="section-copy">Email: community@manasagara.org</p>
              <p className="section-copy">Phone: +91 80 0000 0000</p>
              <p className="section-copy">Location: Manasagara, Bangalore</p>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default App;
