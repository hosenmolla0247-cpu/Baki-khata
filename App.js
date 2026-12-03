import React, { useState, useEffect } from 'react';

const styles = {
  container: {
    fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    maxWidth: '500px',
    margin: '0 auto',
    padding: '20px',
    backgroundColor: '#F8FAFC',
    minHeight: '100vh',
    boxSizing: 'border-box',
  },
  header: {
    background: 'linear-gradient(135deg, #4F46E5 0%, #4338CA 100%)',
    color: 'white',
    padding: '24px 20px',
    textAlign: 'center',
    borderRadius: '20px',
    marginBottom: '20px',
    boxShadow: '0 10px 25px -5px rgba(79, 70, 229, 0.3)',
  },
  card: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '16px',
    marginBottom: '16px',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
    border: '1px solid #E2E8F0',
  },
  input: {
    width: '100%',
    padding: '14px 16px',
    margin: '10px 0',
    borderRadius: '12px',
    border: '2px solid #CBD5E1',
    boxSizing: 'border-box',
    fontSize: '16px',
    outline: 'none',
    transition: 'border-color 0.2s',
  },
  button: {
    width: '100%',
    padding: '14px',
    backgroundColor: '#4F46E5',
    color: 'white',
    border: 'none',
    borderRadius: '12px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    margin: '8px 0',
    boxShadow: '0 4px 6px -1px rgba(79, 70, 229, 0.2)',
  },
  dangerButton: {
    backgroundColor: '#EF4444',
    boxShadow: '0 4px 6px -1px rgba(239, 68, 68, 0.2)',
  },
  scannerBox: {
    background: 'linear-gradient(135deg, #EEF2FF 0%, #E0E7FF 100%)',
    border: '2px dashed #6366F1',
    padding: '18px',
    borderRadius: '16px',
    textAlign: 'center',
    marginBottom: '20px',
  },
  badge: {
    display: 'inline-block',
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '700',
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    color: 'white',
    marginTop: '8px',
  },
};

export default function App() {
  // সমস্ত State কম্পোনেন্টের একদম শুরুতে রাখা হয়েছে
  const [pin, setPin] = useState(() => localStorage.getItem('bm_app_pin') || '');
  const [enteredPin, setEnteredPin] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const [businessName, setBusinessName] = useState(() => localStorage.getItem('bm_biz_name') || 'আমার দোকান');
  const [ownerPhone, setOwnerPhone] = useState(() => localStorage.getItem('bm_owner_phone') || '');
  const [isLoggedIn, setIsLoggedIn] = useState(() => !!localStorage.getItem('bm_owner_phone'));

  const [customers, setCustomers] = useState(() => {
    try {
      const saved = localStorage.getItem('bm_customers');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error("Failed to parse customers:", e);
      return [];
    }
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [scanMessage, setScanMessage] = useState('');

  const [txAmount, setTxAmount] = useState('');
  const [txNote, setTxNote] = useState('');

  useEffect(() => {
    try {
      if (businessName) localStorage.setItem('bm_biz_name', businessName);
      if (ownerPhone) localStorage.setItem('bm_owner_phone', ownerPhone);
      if (pin) localStorage.setItem('bm_app_pin', pin);
      localStorage.setItem('bm_customers', JSON.stringify(customers));
    } catch (e) {
      console.error("Failed to save to localStorage:", e);
    }
  }, [businessName, ownerPhone, customers, pin]);

  const handlePinSubmit = (e) => {
    e.preventDefault();
    if (enteredPin.length !== 4) {
      alert('অনুগ্রহ করে ৪ ডিজিটের পিন দিন।');
      return;
    }
    if (!pin) {
      setPin(enteredPin);
      setIsAuthenticated(true);
    } else if (enteredPin === pin) {
      setIsAuthenticated(true);
    } else {
      alert('ভুল পিন! সঠিক পিন দিন।');
    }
    setEnteredPin('');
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
        transactions: [],
      };
      setCustomers([newCustomer, ...customers]);
      setNewName('');
      setNewPhone('');
      setShowAddForm(false);
    }
  };

  const handleDeleteCustomer = (id) => {
    if (window.confirm('আপনি কি নিশ্চিত যে এই খাতাটি মুছে ফেলতে চান?')) {
      setCustomers(customers.filter((c) => c.id !== id));
      setSelectedCustomerId(null);
    }
  };

  const addTransaction = (type) => {
    const amount = parseFloat(txAmount);
    if (isNaN(amount) || amount <= 0) {
      alert('সঠিক টাকার পরিমাণ লিখুন।');
      return;
    }

    setCustomers(
      customers.map((c) => {
        if (c.id === selectedCustomerId) {
          const newBalance = type === 'GIVEN' ? c.balance + amount : c.balance - amount;
          const newTx = {
            id: Date.now(),
            type,
            amount,
            date: new Date().toLocaleDateString('bn-BD', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            }),
            note: txNote.trim() || (type === 'GIVEN' ? 'বাকিতে পণ্য' : 'টাকা জমা'),
          };
          return { ...c, balance: newBalance, transactions: [newTx, ...c.transactions] };
        }
        return c;
      })
    );
    setTxAmount('');
    setTxNote('');
  };

  const startQrScan = () => {
    const query = window.prompt('কাস্টমারের আইডি (যেমন: BM-XXX) বা নাম লিখুন:');
    if (query && query.trim()) {
      const found = customers.find(
        (c) =>
          c.id.toLowerCase() === query.trim().toLowerCase() ||
          c.name.toLowerCase().includes(query.trim().toLowerCase())
      );
      if (found) {
        setSelectedCustomerId(found.id);
        setScanMessage('');
      } else {
        setScanMessage('এই নামে বা আইডিতে কোনো কাস্টমার নেই।');
      }
    }
  };

  // ১. পিন লক ভিউ
  if (!pin || !isAuthenticated) {
    return (
      <div style={styles.container}>
        <div style={styles.header}>
          <h2 style={{ margin: 0, fontSize: '24px' }}>{businessName}</h2>
          <p style={{ margin: '8px 0 0', opacity: 0.9, fontSize: '14px' }}>
            {!pin ? 'নিরাপত্তার জন্য ৪ ডিজিটের নতুন পিন সেট করুন' : 'প্রবেশ করতে আপনার গোপন পিন দিন'}
          </p>
        </div>
        <div style={styles.card}>
          <form onSubmit={handlePinSubmit}>
            <input
              type="password"
              inputMode="numeric"
              placeholder="****"
              maxLength="4"
              value={enteredPin}
              onChange={(e) => setEnteredPin(e.target.value.replace(/\D/g, ''))}
              style={{ ...styles.input, textAlign: 'center', fontSize: '28px', letterSpacing: '12px' }}
              required
            />
            <button type="submit" style={styles.button}>
              {!pin ? 'পিন সেভ করুন' : 'আনlক করুন'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ২. বিজনেস প্রোফাইল ভিউ
  if (!isLoggedIn) {
    return (
      <div style={styles.container}>
        <div style={styles.header}>
          <h2 style={{ margin: 0 }}>স্বাগতম!</h2>
          <p style={{ margin: '8px 0 0', opacity: 0.9, fontSize: '14px' }}>
            দোকানের বিবরণ দিয়ে শুরু করুন
          </p>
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
            <button type="submit" style={styles.button}>
              খাতা খুলুন
            </button>
          </form>
        </div>
      </div>
    );
  }

  const selectedCustomer = customers.find((c) => c.id === selectedCustomerId);
  const totalMarketBalance = customers.reduce((sum, c) => sum + c.balance, 0);

  const filteredCustomers = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phone.includes(searchQuery)
  );

  // ৩. মূল ড্যাশবোর্ড ভিউ
  if (!selectedCustomer) {
    return (
      <div style={styles.container}>
        <div style={styles.header}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ margin: 0, fontSize: '22px' }}>{businessName}</h2>
            <button
              onClick={() => setIsAuthenticated(false)}
              style={{
                background: 'rgba(255,255,255,0.2)',
                border: 'none',
                color: 'white',
                padding: '6px 14px',
                borderRadius: '10px',
                fontSize: '12px',
                cursor: 'pointer',
              }}
            >
              লক করুন
            </button>
          </div>
          <div
            style={{
              backgroundColor: 'rgba(255,255,255,0.15)',
              padding: '16px',
              borderRadius: '14px',
              marginTop: '16px',
            }}
          >
            <div style={{ fontSize: '14px', opacity: 0.9 }}>মোট পাওনা</div>
            <strong style={{ fontSize: '32px' }}>₹{totalMarketBalance}</strong>
          </div>
        </div>

        <div style={styles.scannerBox}>
          <div style={{ fontWeight: '600', color: '#312E81', marginBottom: '6px' }}>
            ⚡ কুইক আইডি সার্চ
          </div>
          <button
            onClick={startQrScan}
            style={{ ...styles.button, backgroundColor: '#4338CA', marginTop: '4px' }}
          >
            কাস্টমার আইডি দিয়ে খুঁজুন
          </button>
          {scanMessage && (
            <p style={{ fontSize: '13px', color: '#DC2626', margin: '8px 0 0' }}>{scanMessage}</p>
          )}
        </div>

        <div style={styles.card}>
          <input
            type="text"
            placeholder="নাম, নম্বর বা ID দিয়ে খুঁজুন..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={styles.input}
          />
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            style={{ ...styles.button, backgroundColor: showAddForm ? '#64748B' : '#4F46E5' }}
          >
            {showAddForm ? 'বন্ধ করুন' : '+ নতুন কাস্টমার'}
          </button>
        </div>

        {showAddForm && (
          <div style={{ ...styles.card, border: '2px solid #4F46E5' }}>
            <h4 style={{ margin: '0 0 10px', color: '#4338CA' }}>নতুন কাস্টমার যোগ করুন</h4>
            <form onSubmit={handleAddCustomer}>
              <input
                type="text"
                placeholder="কাস্টমারের নাম"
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
              <button type="submit" style={styles.button}>
                সেভ করুন
              </button>
            </form>
          </div>
        )}

        <div>
          {filteredCustomers.length === 0 ? (
            <div style={{ textAlign: 'center', color: '#64748B', padding: '30px' }}>
              কোনো কাস্টমার পাওয়া যায়নি।
            </div>
          ) : (
            filteredCustomers.map((c) => (
              <div
                key={c.id}
                onClick={() => setSelectedCustomerId(c.id)}
                style={{
                  ...styles.card,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  cursor: 'pointer',
                  borderLeft: `6px solid ${c.balance > 0 ? '#EF4444' : '#10B981'}`
                }}
              >
                <div>
                  <strong style={{ fontSize: '18px', color: '#1E293B' }}>{c.name}</strong>
                  <div style={{ fontSize: '13px', color: '#64748B', marginTop: '4px' }}>
                    {c.phone} • {c.id}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div
                    style={{
                      fontSize: '20px',
                      fontWeight: '800',
                      color: c.balance > 0 ? '#EF4444' : '#10B981',
                    }}
                  >
                    ₹{c.balance}
                  </div>
                  <span style={{ fontSize: '12px', color: '#4F46E5', fontWeight: '600' }}>
                    খাতা খুলুন →
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  // ৪. নির্দিষ্ট কাস্টমারের খাতা ভিউ
  const qrUrl = `https://quickchart.io/qr?text=${encodeURIComponent(
    `${selectedCustomer.id} - ${selectedCustomer.name} - বাকি: ₹${selectedCustomer.balance}`
  )}&size=180`;

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button
            onClick={() => setSelectedCustomerId(null)}
            style={{
              background: 'rgba(255,255,255,0.2)',
              border: 'none',
              color: 'white',
              padding: '6px 14px',
              borderRadius: '10px',
              cursor: 'pointer',
              fontSize: '14px',
            }}
          >
            ← ফিরে যান
          </button>
          <span style={styles.badge}>{selectedCustomer.id}</span>
        </div>
        <h2 style={{ margin: '14px 0 4px', fontSize: '26px' }}>{selectedCustomer.name}</h2>
        <div style={{ fontSize: '14px', opacity: 0.9 }}>ফোন: {selectedCustomer.phone}</div>
      </div>

      <div style={{ ...styles.card, textAlign: 'center' }}>
        <img
          src={qrUrl}
          alt="QR Code"
          style={{ width: '140px', height: '140px', borderRadius: '12px', marginBottom: '10px' }}
        />
        <div style={{ fontSize: '15px', color: '#64748B' }}>বর্তমান মোট বাকি</div>
        <div
          style={{
            fontSize: '36px',
            fontWeight: '900',
            color: selectedCustomer.balance > 0 ? '#EF4444' : '#10B981',
            margin: '6px 0 16px',
          }}
        >
          ₹{selectedCustomer.balance}
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <a
            href={`sms:${selectedCustomer.phone}?body=${encodeURIComponent(
              `${businessName}: প্রিয় ${selectedCustomer.name}, আপনার বর্তমান বাকি ₹${selectedCustomer.balance}।`
            )}`}
            style={{
              ...styles.button,
              backgroundColor: '#0284C7',
              textDecoration: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: 0,
            }}
          >
            SMS পাঠান
          </a>
          <button
            onClick={() => window.print()}
            style={{ ...styles.button, backgroundColor: '#334155', margin: 0 }}
          >
            প্রিন্ট করুন
          </button>
        </div>
      </div>

      <div style={styles.card}>
        <h4 style={{ margin: '0 0 10px', color: '#1E293B', fontSize: '18px' }}>নতুন লেনদেন যোগ করুন</h4>
        <input
          type="text"
          placeholder="লেনদেনের বিবরণ (যেমন: মিষ্টি, চাল)"
          value={txNote}
          onChange={(e) => setTxNote(e.target.value)}
          style={styles.input}
        />
        <input
          type="number"
          placeholder="টাকার পরিমাণ (₹)"
          value={txAmount}
          onChange={(e) => setTxAmount(e.target.value)}
          style={styles.input}
        />
        <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
          <button
            onClick={() => addTransaction('GIVEN')}
            style={{ ...styles.button, backgroundColor: '#EF4444', margin: 0 }}
          >
            + বাকি দিলাম
          </button>
          <button
            onClick={() => addTransaction('RECEIVED')}
            style={{ ...styles.button, backgroundColor: '#10B981', margin: 0 }}
          >
            - টাকা পেলাম
          </button>
        </div>
      </div>

      <div>
        <h4 style={{ margin: '20px 0 10px', color: '#1E293B', fontSize: '18px' }}>লেনদেনের ইতিহাস</h4>
        {selectedCustomer.transactions.length === 0 ? (
          <div style={{ ...styles.card, textAlign: 'center', color: '#94A3B8', padding: '24px' }}>
            কোনো লেনদেন হয়নি।
          </div>
        ) : (
          selectedCustomer.transactions.map((tx) => (
            <div
              key={tx.id}
              style={{
                ...styles.card,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderLeft: `6px solid ${tx.type === 'GIVEN' ? '#EF4444' : '#10B981'}`,
                padding: '16px',
              }}
            >
              <div>
                <div style={{ fontWeight: '700', color: '#1E293B', fontSize: '16px' }}>{tx.note}</div>
                <div style={{ fontSize: '13px', color: '#64748B', marginTop: '4px' }}>{tx.date}</div>
              </div>
              <div
                style={{
                  fontWeight: '800',
                  fontSize: '18px',
                  color: tx.type === 'GIVEN' ? '#EF4444' : '#10B981',
                }}
              >
                {tx.type === 'GIVEN' ? '+' : '-'} ₹{tx.amount}
              </div>
            </div>
          ))
        )}
      </div>

      <button
        onClick={() => handleDeleteCustomer(selectedCustomer.id)}
        style={{ ...styles.button, ...styles.dangerButton, marginTop: '24px', padding: '16px' }}
      >
        এই কাস্টমারের খাতা মুছে ফেলুন
      </button>
    </div>
  );
      }
              
