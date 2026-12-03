import React, { useState, useEffect } from 'react'; 

export default function App() {
  const [businessName, setBusinessName] = useState(() => localStorage.getItem('bk_biz_name') || '');
  const [ownerPhone, setOwnerPhone] = useState(() => localStorage.getItem('bk_owner_phone') || '');
  const [isLoggedIn, setIsLoggedIn] = useState(() => Boolean(localStorage.getItem('bk_biz_name')));
  
  const [customers, setCustomers] = useState(() => {
    const saved = localStorage.getItem('bk_customers');
    return saved ? JSON.parse(saved) : [];
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  
  // নতুন কাস্টমার ফর্ম স্টেট
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  // লেনদেন (বাকি / জমা) ফর্ম স্টেট
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    localStorage.setItem('bk_customers', JSON.stringify(customers));
  }, [customers]);

  const handleLogin = (e) => {
    e.preventDefault();
    if (!businessName.trim() || !ownerPhone.trim()) return;
    localStorage.setItem('bk_biz_name', businessName.trim());
    localStorage.setItem('bk_owner_phone', ownerPhone.trim());
    setIsLoggedIn(true);
  };

  const handleAddCustomer = (e) => {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim()) return;
    const newCustomer = {
      id: 'CUST-' + Date.now().toString().slice(-6),
      name: newName.trim(),
      phone: newPhone.trim(),
      balance: 0,
      transactions: []
    };
    setCustomers([newCustomer, ...customers]);
    setNewName('');
    setNewPhone('');
    setShowAddForm(false);
  };

  const handleTransaction = (type) => {
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0 || !selectedCustomerId) return;

    setCustomers(customers.map(cust => {
      if (cust.id !== selectedCustomerId) return cust;
      const updatedBalance = type === 'DUE' ? cust.balance + numAmount : cust.balance - numAmount;
      const newTx = {
        id: Date.now(),
        type,
        amount: numAmount,
        note: note.trim() || (type === 'DUE' ? 'বাকি নেওয়া হয়েছে' : 'নগদ জমা'),
        date: new Date().toLocaleDateString('bn-BD')
      };
      return {
        ...cust,
        balance: updatedBalance,
        transactions: [newTx, ...cust.transactions]
      };
    }));

    setAmount('');
    setNote('');
  };

  const selectedCustomer = customers.find(c => c.id === selectedCustomerId);

  const filteredCustomers = customers.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.phone.includes(searchQuery) ||
    c.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalDue = customers.reduce((sum, c) => sum + (c.balance > 0 ? c.balance : 0), 0);

  // ১. লগইন স্ক্রিন
  if (!isLoggedIn) {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <h2 style={styles.title}>বাকি খাতা (Baki Khata)</h2>
          <p style={styles.subtitle}>আপনার দোকানের নাম ও মোবাইল নম্বর দিয়ে শুরু করুন</p>
          <form onSubmit={handleLogin} style={styles.form}>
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
              placeholder="আপনার মোবাইল নম্বর"
              value={ownerPhone}
              onChange={(e) => setOwnerPhone(e.target.value)}
              style={styles.input}
              required
            />
            <button type="submit" style={styles.primaryBtn}>খাতা খুলুন</button>
          </form>
        </div>
      </div>
    );
  }

  // ২. কাস্টমার ডিটেইলস ও QR কোড ভিউ
  if (selectedCustomer) {
    const qrData = encodeURIComponent(`ID:${selectedCustomer.id}|Name:${selectedCustomer.name}|Phone:${selectedCustomer.phone}`);
    const qrUrl = `https://quickchart.io/qr?text=${qrData}&size=180`;
    const smsBody = encodeURIComponent(
      `${businessName}: প্রিয় ${selectedCustomer.name}, আপনার বর্তমান মোট বাকি ৳${selectedCustomer.balance}। ধন্যবাদ।`
    );

    return (
      <div style={styles.container}>
        <div style={styles.header}>
          <button onClick={() => setSelectedCustomerId(null)} style={styles.backBtn}>← ফিরে যান</button>
          <h3 style={{ margin: 0 }}>{selectedCustomer.name}</h3>
        </div>

        <div style={styles.card}>
          <div style={styles.qrSection}>
            <img src={qrUrl} alt="Customer QR" style={styles.qrImage} />
            <div>
              <p style={styles.badge}>ID: {selectedCustomer.id}</p>
              <p style={{ margin: '4px 0', color: '#555' }}>ফোন: {selectedCustomer.phone}</p>
              <h2 style={{ margin: '8px 0', color: selectedCustomer.balance > 0 ? '#d32f2f' : '#2e7d32' }}>
                মোট বাকি: ৳ {selectedCustomer.balance}
              </h2>
              <a href={`sms:${selectedCustomer.phone}?body=${smsBody}`} style={styles.smsBtn}>
                SMS-এ হিসাব পাঠান
              </a>
            </div>
          </div>
        </div>

        <div style={styles.card}>
          <h4 style={{ marginTop: 0 }}>নতুন লেনদেন যোগ করুন</h4>
          <input
            type="number"
            placeholder="টাকার পরিমাণ (৳)"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            style={styles.input}
          />
          <input
            type="text"
            placeholder="বিবরণ (ঐচ্ছিক, যেমন: চাল, ডাল)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            style={styles.input}
          />
          <div style={styles.btnRow}>
            <button onClick={() => handleTransaction('DUE')} style={styles.dueBtn}>+ বাকি দিন</button>
            <button onClick={() => handleTransaction('PAID')} style={styles.paidBtn}>- জমা নিন</button>
          </div>
        </div>

        <div style={styles.card}>
          <h4 style={{ marginTop: 0 }}>লেনদেনের ইতিহাস</h4>
          {selectedCustomer.transactions.length === 0 ? (
            <p style={{ color: '#777', fontSize: '14px' }}>কোনো লেনদেন পাওয়া যায়নি।</p>
          ) : (
            selectedCustomer.transactions.map(tx => (
              <div key={tx.id} style={styles.txItem}>
                <div>
                  <strong>{tx.note}</strong>
                  <div style={{ fontSize: '12px', color: '#777' }}>{tx.date}</div>
                </div>
                <span style={{ fontWeight: 'bold', color: tx.type === 'DUE' ? '#d32f2f' : '#2e7d32' }}>
                  {tx.type === 'DUE' ? `+ ৳${tx.amount}` : `- ৳${tx.amount}`}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  // ৩. ড্যাশবোর্ড ও কাস্টমার তালিকা
  return (
    <div style={styles.container}>
      <div style={styles.topBar}>
        <div>
          <h2 style={{ margin: 0, fontSize: '20px' }}>{businessName}</h2>
          <span style={{ fontSize: '12px', opacity: 0.9 }}>মোট পাওনা: ৳ {totalDue}</span>
        </div>
        <button onClick={() => setShowAddForm(!showAddForm)} style={styles.addBtn}>
          {showAddForm ? 'বন্ধ করুন' : '+ নতুন কাস্টমার'}
        </button>
      </div>

      {showAddForm && (
        <div style={styles.card}>
          <h4 style={{ marginTop: 0 }}>নতুন কাস্টমার অ্যাকাউন্ট</h4>
          <form onSubmit={handleAddCustomer} style={styles.form}>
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
              required
            />
            <button type="submit" style={styles.primaryBtn}>সেভ করুন</button>
          </form>
        </div>
      )}

      <input
        type="text"
        placeholder="নাম, মোবাইল নম্বর বা ID দিয়ে খুঁজুন..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        style={styles.searchInput}
      />

      <div>
        {filteredCustomers.length === 0 ? (
          <div style={styles.card}>
            <p style={{ textAlign: 'center', color: '#666' }}>কোনো কাস্টমার নেই। উপরে "+ নতুন কাস্টমার" বাটনে ক্লিক করে যোগ করুন।</p>
          </div>
        ) : (
          filteredCustomers.map(cust => (
            <div
              key={cust.id}
              onClick={() => setSelectedCustomerId(cust.id)}
              style={styles.customerCard}
            >
              <div>
                <div style={{ fontWeight: 'bold', fontSize: '16px' }}>{cust.name}</div>
                <div style={{ fontSize: '13px', color: '#666' }}>{cust.phone} • {cust.id}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 'bold', color: cust.balance > 0 ? '#d32f2f' : '#2e7d32' }}>
                  ৳ {cust.balance}
                </div>
                <div style={{ fontSize: '11px', color: '#888' }}>বিস্তারিত →</div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

const styles = {
  container: { maxWidth: '480px', margin: '0 auto', padding: '16px', fontFamily: 'sans-serif', backgroundColor: '#f4f6f8', minHeight: '100vh' },
  topBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#1b5e20', color: '#fff', padding: '16px', borderRadius: '10px', marginBottom: '16px' },
  header: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' },
  card: { backgroundColor: '#fff', padding: '16px', borderRadius: '10px', boxShadow: '0 2px 6px rgba(0,0,0,0.06)', marginBottom: '14px' },
  customerCard: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', padding: '14px 16px', borderRadius: '10px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)', marginBottom: '10px', cursor: 'pointer' },
  title: { margin: '0 0 6px 0', color: '#1b5e20' },
  subtitle: { margin: '0 0 16px 0', fontSize: '14px', color: '#666' },
  form: { display: 'flex', flexDirection: 'column', gap: '10px' },
  input: { width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc', fontSize: '15px', boxSizing: 'border-box', marginBottom: '8px' },
  searchInput: { width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #bbb', fontSize: '15px', boxSizing: 'border-box', marginBottom: '14px', backgroundColor: '#fff' },
  primaryBtn: { backgroundColor: '#1b5e20', color: '#fff', border: 'none', padding: '12px', borderRadius: '8px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' },
  addBtn: { backgroundColor: '#fff', color: '#1b5e20', border: 'none', padding: '8px 12px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' },
  backBtn: { backgroundColor: '#e0e0e0', border: 'none', padding: '8px 12px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
  btnRow: { display: 'flex', gap: '10px', marginTop: '6px' },
  dueBtn: { flex: 1, backgroundColor: '#d32f2f', color: '#fff', border: 'none', padding: '12px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' },
  paidBtn: { flex: 1, backgroundColor: '#2e7d32', color: '#fff', border: 'none', padding: '12px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' },
  qrSection: { display: 'flex', gap: '14px', alignItems: 'center' },
  qrImage: { width: '110px', height: '110px', border: '1px solid #eee', borderRadius: '8px' },
  badge: { display: 'inline-block', backgroundColor: '#e8f5e9', color: '#1b5e20', padding: '2px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold', margin: 0 },
  smsBtn: { display: 'inline-block', marginTop: '6px', backgroundColor: '#0277bd', color: '#fff', textDecoration: 'none', padding: '6px 10px',
      
