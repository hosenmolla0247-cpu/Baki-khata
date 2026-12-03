import React, { useState, useEffect } from 'react';

// স্টাইলিং কনফিগারেশন - আকর্ষণীয় ও ইউজার-ফ্রেন্ডলি লুক
const styles = {
  container: {
    fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif',
    maxWidth: '500px',
    margin: '0 auto',
    padding: '20px',
    backgroundColor: '#f0f4f8',
    minHeight: '100vh',
    borderRadius: '15px',
    boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
  },
  header: {
    background: 'linear-gradient(135deg, #6e8efb, #a777e3)',
    color: 'white',
    padding: '20px',
    textAlign: 'center',
    borderRadius: '12px',
    marginBottom: '20px',
    boxShadow: '0 4px 10px rgba(0,0,0,0.15)',
  },
  card: {
    backgroundColor: 'white',
    padding: '15px',
    borderRadius: '10px',
    marginBottom: '15px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
  },
  input: {
    width: '100%',
    padding: '12px',
    margin: '8px 0',
    borderRadius: '8px',
    border: '1px solid #ccc',
    boxSizing: 'border-box',
    fontSize: '16px',
  },
  button: {
    width: '100%',
    padding: '12px',
    backgroundColor: '#4CAF50',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    cursor: 'pointer',
    margin: '5px 0',
    transition: 'background 0.3s',
  },
  dangerButton: {
    backgroundColor: '#f44336',
  },
  scannerBox: {
    border: '2px dashed #4CAF50',
    padding: '15px',
    borderRadius: '10px',
    textAlign: 'center',
    marginBottom: '15px',
    backgroundColor: '#e8f5e9',
  },
  badge: {
    display: 'inline-block',
    padding: '4px 8px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: 'bold',
    color: 'white',
  }
};

export default function App() {
  // অ্যাপ স্টেট
  const [pin, setPin] = useState(() => localStorage.getItem('bm_app_pin') || '');
  const [enteredPin, setEnteredPin] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [businessName, setBusinessName] = useState(() => localStorage.getItem('bm_biz_name') || '');
  const [ownerPhone, setOwnerPhone] = useState(() => localStorage.getItem('bm_owner_phone') || '');
  const [isLoggedIn, setIsLoggedIn] = useState(() => !!localStorage.getItem('bm_biz_name'));
  
  const [customers, setCustomers] = useState(() => {
    const saved = localStorage.getItem('bm_customers');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [scanError, setScanError] = useState('');

  // ডেটা পার্সিস্টেন্স
  useEffect(() => {
    if (businessName) localStorage.setItem('bm_biz_name', businessName);
    if (ownerPhone) localStorage.setItem('bm_owner_phone', ownerPhone);
    if (pin) localStorage.setItem('bm_app_pin', pin);
    localStorage.setItem('bm_customers', JSON.stringify(customers));
  }, [businessName, ownerPhone, customers, pin]);

  // পিন ভেরিফিকেশন হ্যান্ডলার
  const handlePinSubmit = (e) => {
    e.preventDefault();
    if (!pin) {
      // নতুন পিন সেটআপ
      setPin(enteredPin);
      setIsAuthenticated(true);
    } else if (enteredPin === pin) {
      setIsAuthenticated(true);
    } else {
      alert('ভুল পিন! দয়া করে সঠিক পিন দিন।');
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (businessName.trim() && ownerPhone.trim()) {
      setIsLoggedIn(true);
    }
  };

  const handleAddCustomer = (e) => {
    e.preventDefault();
    if (newName.trim()) {
      const newCustomer = {
        id: 'BM-' + Math.floor(1000 + Math.random() * 9000),
        name: newName.trim(),
        phone: newPhone.trim() || 'N/A',
        balance: 0,
        transactions: []
      };
      setCustomers([...customers, newCustomer]);
      setNewName('');
      setNewPhone('');
      setShowAddForm(false);
    }
  };

  const handleDeleteCustomer = (id) => {
    if (window.confirm('আপনি কি নিশ্চিত যে এই কাস্টমার ডিলিট করতে চান?')) {
      setCustomers(customers.filter(c => c.id !== id));
      setSelectedCustomerId(null);
    }
  };

  const addTransaction = (type, amountStr) => {
    const amount = parseFloat(amountStr);
    if (isNaN(amount) || amount <= 0) return;

    setCustomers(customers.map(c => {
      if (c.id === selectedCustomerId) {
        const newBalance = type === 'GIVEN' ? c.balance + amount : c.balance - amount;
        const newTx = {
          id: Date.now(),
          type,
          amount,
          date: new Date().toLocaleDateString('bn-BD', { day: 'numeric', month: 'short', year: 'numeric' }),
          note: type === 'GIVEN' ? 'বাকিতে পণ্য নেওয়া' : 'টাকা জমা'
        };
        return { ...c, balance: newBalance, transactions: [newTx, ...c.transactions] };
      }
      return c;
    }));
  };

  const selectedCustomer = customers.find(c => c.id === selectedCustomerId);
  const totalMarketBalance = customers.reduce((sum, c) => sum + c.balance, 0);

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.phone.includes(searchQuery)
  );

  // ব্রাউজার নেটিভ কিউআর স্ক্যানার সিমুলেশন/ইন্টিগ্রেশন
  const startQrScan = () => {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      setScanError('স্ক্যানার চালু হচ্ছে... অনুগ্রহ করে ক্যামেরা পারমিশন চেক করুন।');
      // বাস্তবায়নের জন্য html5-qrcode লাইব্রেরি স্ক্রিপ্ট ট্যাগ হিসেবে ইনডেক্স ফাইলে যুক্ত করতে হবে
      setTimeout(() => {
        setScanError('ডেমো মোড: ক্যামেরা স্ক্যানার সক্রিয়। (বাস্তব অ্যাপে এটি সরাসরি ক্যামেরা ফিড ওপেন করবে)');
      }, 2000);
    } else {
      setScanError('দুঃখিত, আপনার ব্রাউজার ক্যামেরা সাপোর্ট করে না።');
    }
  };

  // প্রাথমিক পিন সেটআপ স্ক্রিন
  if (!pin || !isAuthenticated) {
    return (
      <div style={styles.container}>
        <div style={styles.header}>
          <h2>{businessName || 'সুরক্ষিত বাকি খাতা'}</h2>
          <p>{!pin ? 'নতুন পিন সেটআপ করুন' : 'লগইন করতে পিন দিন'}</p>
        </div>
        <div style={styles.card}>
          <form onSubmit={handlePinSubmit}>
            <input
              type="password"
              placeholder="৪ ডিজিটের পিন"
              maxLength="4"
              value={enteredPin}
              onChange={(e) => setEnteredPin(e.target.value)}
              style={styles.input}
              required
            />
            <button type="submit" style={styles.button}>
              {!pin ? 'পিন সেট করুন' : 'আনলক করুন'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // বিজনেস প্রোফাইল সেটআপ
  if (!isLoggedIn) {
    return (
      <div style={styles.container}>
        <div style={styles.header}>
          <h2>স্বাগতম</h2>
          <p>আপনার দোকানের বিবরণ দিয়ে শুরু করুন</p>
        </div>
        <div style={styles.card}>
          <form onSubmit={handleLogin}>
            <input
              type="text"
              placeholder="দোকানের নাম"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              style={styles.input}
              required
            />
            <input
              type="tel"
              placeholder="মালিকের মোবাইল নম্বর"
              value={ownerPhone}
              onChange={(e) => setOwnerPhone(e.target.value)}
              style={styles.input}
              required
            />
            <button type="submit" style={styles.button}>খাতা খুলুন</button>
          </form>
        </div>
      </div>
    );
  }

  // মূল ড্যাশবোর্ড
  if (!selectedCustomer) {
    return (
      <div style={styles.container}>
        <div style={styles.header}>
          <h1>✨ {businessName} ✨</h1>
          <div style={{ backgroundColor: 'rgba(255,255,255,0.2)', padding: '10px', borderRadius: '8px', marginTop: '10px' }}>
            মোট বাজার পাওনা: <strong>₹{totalMarketBalance}</strong>
          </div>
        </div>

        {/* কিউআর স্ক্যানার সেকশন */}
        <div style={styles.scannerBox}>
          <h3>⚡ কুইক কিউআর স্ক্যানার</h3>
          <p>গ্রাহকের কিউআর কোড স্ক্যান করে সরাসরি খাতা খুঁজুন</p>
          <button onClick={startQrScan} style={{...styles.button, backgroundColor: '#9c27b0'}}>
            ক্যামেরা ওপেন করুন 📷
          </button>
          {scanError && <p style={{ fontSize: '12px', color: '#333', marginTop: '5px' }}>{scanError}</p>}
        </div>

        <div style={styles.card}>
          <input
            type="text"
            placeholder="নাম, মোবাইল নম্বর বা ID দিয়ে খুঁজুন..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={styles.input}
          />
          <button onClick={() => setShowAddForm(true)} style={styles.button}>
            + নতুন কাস্টমার
          </button>
        </div>

        {showAddForm && (
          <div style={{...styles.card, border: '1px solid #4CAF50'}}>
            <h4>নতুন কাস্টমার অ্যাকাউন্ট খুলুন</h4>
            <form onSubmit={handleAddCustomer}>
              <input
                type="text"
                placeholder="কাস্টমারের পুরো নাম"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                style={styles.input}
                required
              />
              <input
                type="tel"
                placeholder="মোবাইল নম্বর"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                style={styles.input}
              />
              <button type="submit" style={styles.button}>অ্যাউন্ট তৈরি করুন</button>
            </form>
          </div>
        )}

        <div>
          {filteredCustomers.map(c => (
            <div key={c.id} style={{...styles.card, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
              <div>
                <strong style={{ fontSize: '18px', color: '#333' }}>{c.name}</strong>
                <br />
                <span style={{ fontSize: '12px', color: '#666' }}>{c.phone} • {c.id}</span>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '18px', fontWeight: 'bold', color: c.balance > 0 ? '#d32f2f' : '#388e3c' }}>
                  ₹{c.balance}
                </span>
                <br />
                <button 
                  onClick={() => setSelectedCustomerId(c.id)}
                  style={{ padding: '5px 10px', backgroundColor: '#e8f5e9', color: '#2e7d32', border: 'none', borderRadius: '5px', marginTop: '5px', cursor: 'pointer' }}
                >
                  খাতা দেখুন →
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // নির্দিষ্ট কাস্টমার ডিটেইলস ভিউ
  const [txAmount, setTxAmount] = useState('');

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <button onClick={() => setSelectedCustomerId(null)} style={{ background: 'none', border: 'none', color: 'white', float: 'left', cursor: 'pointer', fontSize: '16px' }}>
          ← ফিরে যান
        </button>
        <h2>{selectedCustomer.name}</h2>
        <span style={styles.badge}>{selectedCustomer.id}</span>
      </div>

      <div style={{...styles.card, textAlign: 'center', background: 'linear-gradient(to right, #fff5f5, #ffffff)'}}>
        <p style={{ margin: '5px 0', color: '#666' }}>ফোন: {selectedCustomer.phone}</p>
        <h3 style={{ fontSize: '24px', margin: '10px 0' }}>
          মোট বাকি: <span style={{ color: selectedCustomer.balance > 0 ? '#d32f2f' : '#2e7d32' }}>₹{selectedCustomer.balance}</span>
        </h3>
        <div style={{ marginTop: '15px' }}>
          <button onClick={() => alert('SMS ফিচার সক্রিয়')} style={{...styles.button, width: '45%', display: 'inline-block', marginRight: '5%' }}>SMS পাঠান</button>
          <button onClick={() => window.print()} style={{...styles.button, width: '45%', display: 'inline-block', backgroundColor: '#00bcd4' }}>QR প্রিন্ট করুন</button>
        </div>
      </div>

      <div style={styles.card}>
        <h4>নতুন লেনদেন লিখুন</h4>
        <input
          type="number"
          placeholder="টাকার পরিমাণ (₹)"
          value={txAmount}
          onChange={(e) => setTxAmount(e.target.value)}
          style={styles.input}
        />
        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            onClick={() => { addTransaction('GIVEN', txAmount); setTxAmount(''); }}
            style={{...styles.button, backgroundColor: '#d32f2f', color: 'white' }}
          >
            + বাকি লিখুন
          </button>
          <button 
            onClick={() => { addTransaction('RECEIVED', txAmount); setTxAmount(''); }}
            style={{...styles.button, backgroundColor: '#4CAF50', color: 'white' }}
          >
            - জমা নিন
          </button>
        </div>
      </div>

      <div>
        <h4>লেনদেনের তালিকা</h4>
        {selectedCustomer.transactions.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#888' }}>এখনো কোনো লেনদেন হয়নি.</p>
        ) : (
          selectedCustomer.transactions.map(tx => (
            <div key={tx.id} style={{...styles.card, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderLeft: `5px solid ${tx.type === 'GIVEN' ? '#d32f2f' : '#4CAF50'}` }}>
              <div>
                <span style={{ fontWeight: 'bold' }}>{tx.note}</span>
                <br />
                <span style={{ fontSize: '12px', color: '#888' }}>{tx.date}</span>
              </div>
              <span style={{ fontWeight: 'bold', color: tx.type === 'GIVEN' ? '#d32f2f' : '#4CAF50' }}>
                {tx.type === 'GIVEN' ? '+' : '-'} ₹{tx.amount}
              </span>
            </div>
          ))
        )}
      </div>

      <button onClick={() => handleDeleteCustomer(selectedCustomer.id)} style={{...styles.button, ...styles.dangerButton, marginTop: '20px' }}>
        কাস্টমার ডিলিট করুন
      </button>
    </div>
  );
                }
            
