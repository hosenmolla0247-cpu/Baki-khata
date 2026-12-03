const { useState, useEffect } = React;

function App() {
  // দোকানের তথ্য
  const [businessName, setBusinessName] = useState(() => localStorage.getItem('bm_biz_name') || 'বেসিক মার্ট');
  const [ownerPhone, setOwnerPhone] = useState(() => localStorage.getItem('bm_owner_phone') || '');
  const [isLoggedIn, setIsLoggedIn] = useState(() => Boolean(localStorage.getItem('bm_owner_phone')));

  // কাস্টমার তালিকা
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

  // নতুন কাস্টমার ফর্ম
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');

  // লেনদেন (পণ্যের তালিকা + দাম) ফর্ম
  const [productList, setProductList] = useState('');
  const [amount, setAmount] = useState('');

  // QR কোড স্ক্যান করে কাস্টমার লিংক খুললে কাস্টমার ভিউ দেখাবে
  const [sharedViewData, setSharedViewData] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const dataParam = params.get('c');
    if (dataParam) {
      try {
        const decoded = JSON.parse(decodeURIComponent(escape(atob(dataParam))));
        setSharedViewData(decoded);
      } catch (err) {
        console.error('Invalid QR Link', err);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('bm_customers', JSON.stringify(customers));
  }, [customers]);

  // ১. কাস্টমার যখন QR কোড স্ক্যান করবে তখন এই স্ক্রিনটি দেখতে পাবে
  if (sharedViewData) {
    return (
      <div style={styles.container}>
        <div style={styles.topBar}>
          <div>
            <h2 style={{ margin: 0, fontSize: '20px' }}>{sharedViewData.biz}</h2>
            <span style={{ fontSize: '12px', opacity: 0.9 }}>কাস্টমার ডিজিটাল খাতা</span>
          </div>
          <span style={styles.publicBadge}>লাইভ হিসাব</span>
        </div>

        <div style={styles.card}>
          <p style={styles.badge}>ID: {sharedViewData.id}</p>
          <h3 style={{ margin: '8px 0 4px 0' }}>{sharedViewData.name}</h3>
          <p style={{ margin: '0 0 12px 0', color: '#555', fontSize: '14px' }}>ফোন: {sharedViewData.phone}</p>
          <div style={styles.balanceBox}>
            <span style={{ fontSize: '14px', color: '#444' }}>বর্তমান মোট বাকি:</span>
            <h2 style={{ margin: '4px 0 0 0', color: sharedViewData.bal > 0 ? '#d32f2f' : '#2e7d32' }}>
              ৳ {sharedViewData.bal}
            </h2>
          </div>
        </div>

        <div style={styles.card}>
          <h4 style={{ marginTop: 0, borderBottom: '1px solid #eee', paddingBottom: '8px' }}>
            ক্রয়কৃত পণ্যের তালিকা ও লেনদেন
          </h4>
          {!sharedViewData.tx || sharedViewData.tx.length === 0 ? (
            <p style={{ color: '#777', fontSize: '14px' }}>কোনো লেনদেনের রেকর্ড নেই।</p>
          ) : (
            sharedViewData.tx.map((item, idx) => (
              <div key={idx} style={styles.txItem}>
                <div style={{ flex: 1, paddingRight: '10px' }}>
                  <div style={{ fontWeight: '600', fontSize: '15px' }}>{item.note}</div>
                  <div style={{ fontSize: '12px', color: '#777', marginTop: '2px' }}>{item.date}</div>
                </div>
                <span style={{ fontWeight: 'bold', color: item.type === 'DUE' ? '#d32f2f' : '#2e7d32', whiteSpace: 'nowrap' }}>
                  {item.type === 'DUE' ? `+ ৳${item.amount}` : `- ৳${item.amount}`}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  // দোকানের লগইন হ্যান্ডলার
  const handleLogin = (e) => {
    e.preventDefault();
    if (!businessName.trim() || !ownerPhone.trim()) return;
    localStorage.setItem('bm_biz_name', businessName.trim());
    localStorage.setItem('bm_owner_phone', ownerPhone.trim());
    setIsLoggedIn(true);
  };

  // নতুন কাস্টমার যোগ করা
  const handleAddCustomer = (e) => {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim()) return;
    const newCustomer = {
      id: 'BM-' + Math.floor(1000 + Math.random() * 9000),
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

  // বাকি বা জমা যোগ করা
  const handleTransaction = (type) => {
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0 || !selectedCustomerId) return;

    const today = new Date().toLocaleDateString('bn-BD', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });

    setCustomers(customers.map(cust => {
      if (cust.id !== selectedCustomerId) return cust;
      const updatedBalance = type === 'DUE' ? cust.balance + numAmount : cust.balance - numAmount;
      const newTx = {
        id: Date.now(),
        type,
        amount: numAmount,
        note: productList.trim() || (type === 'DUE' ? 'বাকি পণ্য ক্রয়' : 'নগদ টাকা জমা'),
        date: today
      };
      return {
        ...cust,
        balance: updatedBalance,
        transactions: [newTx, ...cust.transactions]
      };
    }));

    setAmount('');
    setProductList('');
  };

  // কাস্টমার ডিলিট করা
  const handleDeleteCustomer = (id) => {
    if (window.confirm('আপনি কি নিশ্চিতভাবে এই কাস্টমারের খাতা মুছে ফেলতে চান?')) {
      setCustomers(customers.filter(c => c.id !== id));
      setSelectedCustomerId(null);
    }
  };

  // ২. লগইন স্ক্রিন
  if (!isLoggedIn) {
    return (
      <div style={styles.container}>
        <div style={{ ...styles.card, marginTop: '40px' }}>
          <h2 style={styles.title}>বেসিক মার্ট - বাকি খাতা</h2>
          <p style={styles.subtitle}>দোকানের নাম ও মোবাইল নম্বর দিয়ে খাতা চালু করুন</p>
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
              placeholder="দোকানদারের মোবাইল নম্বর"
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

  const selectedCustomer = customers.find(c => c.id === selectedCustomerId);

  // ৩. কাস্টমার ডিটেইলস, QR কোড কার্ড ও পণ্যের হিসাব
  if (selectedCustomer) {
    // কাস্টমারের সর্বশেষ ১০টি লেনদেনসহ ওয়েবসাইট লিংক তৈরি (যাতে QR স্ক্যান করলে সরাসরি দেখা যায়)
    const payload = {
      biz: businessName,
      id: selectedCustomer.id,
      name: selectedCustomer.name,
      phone: selectedCustomer.phone,
      bal: selectedCustomer.balance,
      tx: selectedCustomer.transactions.slice(0, 10)
    };
    const encodedPayload = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
    const baseUrl = window.location.origin + window.location.pathname;
    const customerLiveUrl = `${baseUrl}?c=${encodedPayload}`;
    const qrUrl = `https://quickchart.io/qr?text=${encodeURIComponent(customerLiveUrl)}&size=200`;

    // সর্বশেষ লেনদেনসহ SMS মেসেজ তৈরি
    const latestTx = selectedCustomer.transactions[0];
    const latestDetails = latestTx
      ? `সর্বশেষ: ${latestTx.note} (৳${latestTx.amount})। `
      : '';
    const smsText = `${businessName}: প্রিয় ${selectedCustomer.name}, ${latestDetails}আপনার বর্তমান মোট বাকি ৳${selectedCustomer.balance}। বিস্তারিত দেখুন: ${customerLiveUrl}`;

    return (
      <div style={styles.container}>
        <div style={styles.header} className="no-print">
          <button onClick={() => setSelectedCustomerId(null)} style={styles.backBtn}>← ফিরে যান</button>
          <h3 style={{ margin: 0, flex: 1 }}>{selectedCustomer.name}</h3>
          <button onClick={() => handleDeleteCustomer(selectedCustomer.id)} style={styles.deleteBtn}>মুছুন</button>
        </div>

        {/* প্রিন্টযোগ্য কাস্টমার QR কার্ড */}
        <div style={styles.card}>
          <div style={styles.qrSection}>
            <img src={qrUrl} alt="Customer QR" style={styles.qrImage} />
            <div style={{ flex: 1 }}>
              <span style={styles.badge}>{selectedCustomer.id}</span>
              <h3 style={{ margin: '6px 0 2px 0' }}>{selectedCustomer.name}</h3>
              <p style={{ margin: '0 0 6px 0', color: '#555', fontSize: '13px' }}>ফোন: {selectedCustomer.phone}</p>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: selectedCustomer.balance > 0 ? '#d32f2f' : '#2e7d32' }}>
                মোট বাকি: ৳ {selectedCustomer.balance}
              </div>
            </div>
          </div>

          <div style={styles.actionRow} className="no-print">
            <a href={`sms:${selectedCustomer.phone}?body=${encodeURIComponent(smsText)}`} style={styles.smsBtn}>
              📩 SMS পাঠান
            </a>
            <button onClick={() => window.print()} style={styles.printBtn}>
              🖨️ QR প্রিন্ট করুন
            </button>
          </div>
        </div>

        {/* নতুন লেনদেন (পণ্যের নাম ও দাম) */}
        <div style={styles.card} className="no-print">
          <h4 style={{ marginTop: 0, marginBottom: '10px' }}>নতুন লেনদেন লিখুন</h4>
          <input
            type="text"
            placeholder="পণ্যের বিবরণ (যেমন: চাল ৫ কেজি, তেল ১ লিটার)"
            value={productList}
            onChange={(e) => setProductList(e.target.value)}
            style={styles.input}
          />
          <input
            type="number"
            placeholder="মোট টাকার পরিমাণ (৳)"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            style={styles.input}
          />
          <div style={styles.btnRow}>
            <button onClick={() => handleTransaction('DUE')} style={styles.dueBtn}>+ বাকি লিখুন</button>
            <button onClick={() => handleTransaction('PAID')} style={styles.paidBtn}>- জমা নিন</button>
          </div>
        </div>

        {/* লেনদেনের ইতিহাস */}
        <div style={styles.card}>
          <h4 style={{ marginTop: 0, marginBottom: '10px' }}>লেনদেনের তালিকা</h4>
          {selectedCustomer.transactions.length === 0 ? (
            <p style={{ color: '#777', fontSize: '14px' }}>এখনও কোনো লেনদেন হয়নি।</p>
          ) : (
            selectedCustomer.transactions.map(tx => (
              <div key={tx.id} style={styles.txItem}>
                <div style={{ flex: 1, paddingRight: '10px' }}>
                  <div style={{ fontWeight: '600', fontSize: '15px' }}>{tx.note}</div>
                  <div style={{ fontSize: '12px', color: '#777', marginTop: '2px' }}>{tx.date}</div>
                </div>
                <span style={{ fontWeight: 'bold', color: tx.type === 'DUE' ? '#d32f2f' : '#2e7d32', whiteSpace: 'nowrap' }}>
                  {tx.type === 'DUE' ? `+ ৳${tx.amount}` : `- ৳${tx.amount}`}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  // ৪. মূল ড্যাশবোর্ড
  const filteredCustomers = customers.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.phone.includes(searchQuery) ||
    c.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalDue = customers.reduce((sum, c) => sum + (c.balance > 0 ? c.balance : 0), 0);

  return (
    <div style={styles.container}>
      <div style={styles.topBar}>
        <div>
          <h2 style={{ margin: 0, fontSize: '20px' }}>{businessName}</h2>
          <span style={{ fontSize: '13px', opacity: 0.95 }}>মোট বাজার পাওনা: ৳ {totalDue}</span>
        </div>
        <button onClick={() => setShowAddForm(!showAddForm)} style={styles.addBtn}>
          {showAddForm ? 'বন্ধ করুন' : '+ কাস্টমার'}
        </button>
      </div>

      {showAddForm && (
        <div style={styles.card}>
          <h4 style={{ marginTop: 0, marginBottom: '10px' }}>নতুন কাস্টমার অ্যাকাউন্ট খুলুন</h4>
          <form onSubmit={handleAddCustomer} style={styles.form}>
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
              required
            />
            <button type="submit" style={styles.primaryBtn}>অ্যাকাউন্ট তৈরি করুন</button>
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
            <p style={{ textAlign: 'center', color: '#666', margin: '12px 0' }}>
              কোনো কাস্টমার পাওয়া যায়নি। ওপরে <strong>"+ কাস্টমার"</strong> বাটনে ক্লিক করে যোগ করুন।
            </p>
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
                <div style={{ fontSize: '13px', color: '#666', marginTop: '2px' }}>{cust.phone} • {cust.id}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 'bold', fontSize: '16px', color: cust.balance > 0 ? '#d32f2f' : '#2e7d32' }}>
                  ৳ {cust.balance}
                </div>
                <div style={{ fontSize: '11px', color: '#888' }}>খাতা দেখুন →</div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

const styles = {
  container: { maxWidth: '480px', margin: '0 auto', padding: '14px', minHeight: '100vh' },
  topBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#1b5e20', color: '#fff', padding: '16px', borderRadius: '12px', marginBottom: '14px', boxShadow: '0 2px 8px rgba(27,94,32,0.2)' },
  header: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' },
  card: { backgroundColor: '#fff', padding: '16px', borderRadius: '12px', boxShadow: '0 2px 6px rgba(0,0,0,0.06)', marginBottom: '14px' },
  customerCard: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', padding: '14px 16px', borderRadius: '10px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)', marginBottom: '10px', cursor: 'pointer' },
  title: { margin: '0 0 6px 0', color: '#1b5e20' },
  subtitle: { margin: '0 0 16px 0', fontSize: '14px', color: '#666' },
  form: { display: 'flex', flexDirection: 'column', gap: '10px' },
  input: { width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc', fontSize: '15px', marginBottom: '8px' },
  searchInput: { width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #bbb', fontSize: '15px', marginBottom: '14px', backgroundColor: '#fff' },
  primaryBtn: { backgroundColor: '#1b5e20', color: '#fff', border: 'none', padding: '12px', borderRadius: '8px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' },
  addBtn: { backgroundColor: '#fff', color: '#1b5e20', border: 'none', padding: '8px 14px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', fontSize: '14px' },
  backBtn: { backgroundColor: '#e0e0e0', border: 'none', padding: '8px 12px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' },
  deleteBtn: { backgroundColor: '#ffebee', color: '#c62828', border: 'none', padding: '8px 10px', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' },
  btnRow: { display: 'flex', gap: '10px', marginTop: '4px' },
  dueBtn: { flex: 1, backgroundColor: '#d32f2f', color: '#fff', border: 'none', padding: '12px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', fontSize: '15px' },
  paidBtn: { flex: 1, backgroundColor: '#2e7d32', color: '#fff', border: 'none', padding: '12px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', fontSize: '15px' },
  qrSection: { display: 'flex', gap: '14px', alignItems: 'center' },
  qrImage: { width: '115px', height: '115px', border: '1px solid #eee', borderRadius: '8px', padding: '4px', backgroundColor: '#fff' },
  badge: { display: 'inline-block', backgroundColor: '#e8f5e9', color: '#1b5e20', padding: '3px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' },
  publicBadge: { backgroundColor: 'rgba(255,255,255,0.2)', padding: '4px 10px', borderRadius: '20px', fontSize: '12px' },
  balanceBox: { backgroundColor: '#f8f9fa', padding: '12px', borderRadius: '8px', border: '1px solid #eee' },
  actionRow: { display: 'flex', gap: '10px', marginTop: '14px', borderTop: '1px solid #eee', paddingTop: '12px' },
  smsBtn: { flex: 1, textAlign: 'center', backgroundColor: '#0277bd', color: '#fff', textDecoration: 'none', padding: '10px', borderRadius: '8px', fontSize: '14px', fontWeight: 'bold' },
  printBtn: { flex: 1, backgroundColor: '#455a64', color: '#fff', border: 'none', padding: '10px', borderRadius: '8px', fontSize: '14px', fontWeight: 'bold', cursor: 'pointer' },
  txItem: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #eee' }
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />); 
  
