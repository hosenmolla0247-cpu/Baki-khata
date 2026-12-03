import React, { useState, useEffect } from 'react';

const styles = {
  container: {
    fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    maxWidth: '480px',
    margin: '0 auto',
    padding: '16px',
    backgroundColor: '#f4f7f6',
    minHeight: '100vh',
    boxSizing: 'border-box',
  },
  header: {
    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    color: 'white',
    padding: '22px 18px',
    textAlign: 'center',
    borderRadius: '18px',
    marginBottom: '18px',
    boxShadow: '0 8px 20px rgba(16, 185, 129, 0.25)',
  },
  card: {
    backgroundColor: 'white',
    padding: '16px',
    borderRadius: '14px',
    marginBottom: '14px',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.04)',
    border: '1px solid #eef2f6',
  },
  input: {
    width: '100%',
    padding: '12px 14px',
    margin: '8px 0',
    borderRadius: '10px',
    border: '1.5px solid #e2e8f0',
    boxSizing: 'border-box',
    fontSize: '15px',
    outline: 'none',
    transition: 'border-color 0.2s',
  },
  button: {
    width: '100%',
    padding: '12px',
    backgroundColor: '#10b981',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    fontSize: '15px',
    fontWeight: '600',
    cursor: 'pointer',
    margin: '6px 0',
    boxShadow: '0 2px 6px rgba(16, 185, 129, 0.2)',
  },
  dangerButton: {
    backgroundColor: '#ef4444',
    boxShadow: '0 2px 6px rgba(239, 68, 68, 0.2)',
  },
  scannerBox: {
    background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)',
    border: '1.5px dashed #10b981',
    padding: '14px',
    borderRadius: '14px',
    textAlign: 'center',
    marginBottom: '16px',
  },
  badge: {
    display: 'inline-block',
    padding: '4px 10px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '600',
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    color: 'white',
    marginTop: '6px',
  },
};

export default function App() {
  // সব স্টেট কম্পোনেন্টের একদম শুরুতে রাখা হয়েছে যাতে রেন্ডারিং ক্র্যাশ না করে
  const [pin, setPin] = useState(() => localStorage.getItem('bm_app_pin') || '');
  const [enteredPin, setEnteredPin] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const [businessName, setBusinessName] = useState(() => localStorage.getItem('bm_biz_name') || 'বেসিক মার্ট');
  const [ownerPhone, setOwnerPhone] = useState(() => localStorage.getItem('bm_owner_phone') || '');
  const [isLoggedIn, setIsLoggedIn] = useState(() => !!localStorage.getItem('bm_owner_phone'));

  const [customers, setCustomers] = useState(() => {
    try {
      const saved = localStorage.getItem('bm_customers');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [scanMessage, setScanMessage] = useState('');

  // লেনদেনের স্টেট (আগে নিচে থাকার কারণে পেজ ক্র্যাশ করছিল)
  const [txAmount, setTxAmount] = useState('');
  const [txNote, setTxNote] = useState('');

  useEffect(() => {
    if (businessName) localStorage.setItem('bm_biz_name', businessName);
    if (ownerPhone) localStorage.setItem('bm_owner_phone', ownerPhone);
    if (pin) localStorage.setItem('bm_app_pin', pin);
    localStorage.setItem('bm_customers', JSON.stringify(customers));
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
      setEnteredPin('');
    } else if (enteredPin === pin) {
      setIsAuthenticated(true);
      setEnteredPin('');
    } else {
      alert('ভুল পিন! সঠিক পিন দিন।');
      setEnteredPin('');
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
        phone: newPhone.trim() || 'নম্বর নেই',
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
    if (window.confirm('আপনি কি নিশ্চিত যে এই কাস্টমারের খাতা মুছে ফেলতে চান?')) {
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
            note: txNote.trim() || (type === 'GIVEN' ? 'বাকিতে পণ্য' : 'নগদ জমা'),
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
    const query = window.prompt('কাস্টমারের আইডি (যেমন: BM-5832) বা নাম লিখুন:');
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
        setScanMessage('এই আইডি বা নামে কোনো কাস্টমার পাওয়া যায়নি।');
      }
    }
  };

  // ১. পিন লক স্ক্রিন
  if (!pin || !isAuthenticated) {
    return (
      <div style={styles.container}>
        <div style={styles.header}>
          <h2 style={{ margin: 0 }}>{businessName}</h2>
          <p style={{ margin: '6px 0 0', opacity: 0.9, fontSize: '14px' }}>
            {!pin ? 'নিরাপত্তার জন্য ৪ ডিজিটের নতুন পিন সেট করুন' : 'খাতা খুলতে আপনার গোপন পিন দিন'}
          </p>
        </div>
        <div style={styles.card}>
          <form onSubmit={handlePinSubmit}>
            <input
              type="password"
              inputMode="numeric"
              placeholder="**** (৪ ডিজিটের পিন)"
              maxLength="4"
              value={enteredPin}
              onChange={(e) => setEnteredPin(e.target.value.replace(/\D/g, ''))}
              style={{ ...styles.input, textAlign: 'center', fontSize: '20px', letterSpacing: '6px' }}
              required
            />
            <button type="submit" style={styles.button}>
              {!pin ? 'পিন সেভ করুন' : 'আনলক করুন'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ২. দোকান সেটআপ স্ক্রিন
  if (!isLoggedIn) {
    return (
      <div style={styles.container}>
        <div style={styles.header}>
          <h2 style={{ margin: 0 }}>স্বাগতম!</h2>
          <p style={{ margin: '6px 0 0', opacity: 0.9, fontSize: '14px' }}>
            আপনার দোকানের তথ্য দিয়ে খাতা শুরু করুন
          </p>
        </div>
        <div style={styles.card}>
          <form onSubmit={handleLogin}>
            <input
              type="text"
              placeholder="দোকানের নাম (যেমন: বেসিক মার্ট)"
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
              খাতা চালু করুন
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

  // ৩. মূল ড্যাশবোর্ড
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
                padding: '6px 12px',
                borderRadius: '8px',
                fontSize: '12px',
                cursor: 'pointer',
              }}
            >
              লক করুন
            </button>
          </div>
          <div
            style={{
              backgroundColor: 'rgba(255,255,255,0.18)',
              padding: '12px',
              borderRadius: '12px',
              marginTop: '14px',
              fontSize: '16px',
            }}
          >
            মোট বাজার পাওনা: <strong style={{ fontSize: '20px' }}>₹{totalMarketBalance}</strong>
          </div>
        </div>

        <div style={styles.scannerBox}>
          <div style={{ fontWeight: '600', color: '#065f46', marginBottom: '4px' }}>
            কুইক আইডি / কিউআর সার্চ
          </div>
          <button
            onClick={startQrScan}
            style={{ ...styles.button, backgroundColor: '#059669', marginTop: '6px' }}
          >
            আইডি দিয়ে সরাসরি খাতা খুলুন
          </button>
          {scanMessage && (
            <p style={{ fontSize: '12px', color: '#dc2626', margin: '6px 0 0' }}>{scanMessage}</p>
          )}
        </div>

        <div style={styles.card}>
          <input
            type="text"
            placeholder="নাম, মোবাইল নম্বর বা ID দিয়ে খুঁজুন..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={styles.input}
          />
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            style={{ ...styles.button, backgroundColor: showAddForm ? '#64748b' : '#10b981' }}
          >
            {showAddForm ? 'ফর্ম বন্ধ করুন' : '+ নতুন কাস্টমার যোগ করুন'}
          </button>
        </div>

        {showAddForm && (
          <div style={{ ...styles.card, border: '1.5px solid #10b981' }}>
            <h4 style={{ margin: '0 0 8px', color: '#065f46' }}>নতুন কাস্টমার অ্যাকাউন্ট</h4>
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
            <div style={{ textAlign: 'center', color: '#64748b', padding: '20px' }}>
              কোনো কাস্টমার পাওয়া যায়নি। নতুন কাস্টমার যোগ করুন।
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
                }}
              >
                <div>
                  <strong style={{ fontSize: '17px', color: '#1e293b' }}>{c.name}</strong>
                  <div style={{ fontSize: '13px', color: '#64748b', marginTop: '3px' }}>
                    {c.phone} • {c.id}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div
                    style={{
                      fontSize: '18px',
                      fontWeight: '700',
                      color: c.balance > 0 ? '#dc2626' : '#059669',
                    }}
                  >
                    ₹{c.balance}
                  </div>
                  <span style={{ fontSize: '12px', color: '#10b981', fontWeight: '600' }}>
                    খাতা দেখুন →
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  // ৪. কাস্টমার ডিটেইলস ভিউ
  const qrUrl = `https://quickchart.io/qr?text=${encodeURIComponent(
    `${selectedCustomer.id} - ${selectedCustomer.name} - বাকি: ₹${selectedCustomer.balance}`
  )}&size=150`;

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
              padding: '6px 12px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
            }}
          >
            ← ফিরে যান
          </button>
          <span style={styles.badge}>{selectedCustomer.id}</span>
        </div>
        <h2 style={{ margin: '10px 0 2px' }}>{selectedCustomer.name}</h2>
        <div style={{ fontSize: '13px', opacity: 0.9 }}>ফোন: {selectedCustomer.phone}</div>
      </div>

      <div style={{ ...styles.card, textAlign: 'center' }}>
        <img
          src={qrUrl}
          alt="Customer QR"
          style={{ width: '120px', height: '120px', borderRadius: '8px', marginBottom: '8px' }}
        />
        <div style={{ fontSize: '14px', color: '#64748b' }}>মোট বাকি</div>
        <div
          style={{
            fontSize: '28px',
            fontWeight: '800',
            color: selectedCustomer.balance > 0 ? '#dc2626' : '#059669',
            margin: '4px 0 12px',
          }}
        >
          ₹{selectedCustomer.balance}
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <a
            href={`sms:${selectedCustomer.phone}?body=${encodeURIComponent(
              `${businessName}: প্রিয় ${selectedCustomer.name}, আপনার বর্তমান মোট বাকি ₹${selectedCustomer.balance}।`
            )}`}
            style={{
              ...styles.button,
              backgroundColor: '#0284c7',
              textDecoration: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            SMS পাঠান
          </a>
          <button
            onClick={() => window.print()}
            style={{ ...styles.button, backgroundColor: '#334155' }}
          >
            QR প্রিন্ট করুন
          </button>
        </div>
      </div>

      <div style={styles.card}>
        <h4 style={{ margin: '0 0 8px', color: '#1e293b' }}>নতুন লেনদেন লিখুন</h4>
        <input
          type="text"
          placeholder="পণ্যের বিবরণ (যেমন: চাল ৫ কেজি, তেল ১ লিটার)"
          value={txNote}
          onChange={(e) => setTxNote(e.target.value)}
          style={styles.input}
        />
        <input
          type="number"
          placeholder="মোট টাকার পরিমাণ (₹)"
          value={txAmount}
          onChange={(e) => setTxAmount(e.target.value)}
          style={styles.input}
        />
        <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
          <button
            onClick={() => addTransaction('GIVEN')}
            style={{ ...styles.button, backgroundColor: '#dc2626' }}
          >
            + বাকি লিখুন
          </button>
          <button
            onClick={() => addTransaction('RECEIVED')}
            style={{ ...styles.button, backgroundColor: '#10b981' }}
          >
            - জমা নিন
          </button>
        </div>
      </div>

      <div>
        <h4 style={{ margin: '12px 0 8px', color: '#1e293b' }}>লেনদেনের তালিকা</h4>
        {selectedCustomer.transactions.length === 0 ? (
          <div style={{ ...styles.card, textAlign: 'center', color: '#94a3b8' }}>
            এখনো কোনো লেনদেন হয়নি।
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
                borderLeft: `5px solid ${tx.type === 'GIVEN' ? '#dc2626' : '#10b981'}`,
              }}
            >
              <div>
                <div style={{ fontWeight: '600', color: '#1e293b' }}>{tx.note}</div>
                <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>{tx.date}</div>
              </div>
              <div
                style={{
                  fontWeight: '700',
                  fontSize: '16px',
                  color: tx.type === 'GIVEN' ? '#dc2626' : '#10b981',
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
        style={{ ...styles.button, ...styles.dangerButton, marginTop: '16px' }}
      >
        কাস্টমার ডিলিট করুন
      </button>
    </div>
  );
            }
                
