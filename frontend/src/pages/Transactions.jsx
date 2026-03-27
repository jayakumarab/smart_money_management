import React, { useEffect, useState } from 'react';
import API from '../services/api';
import { Plus, Trash2, List, TrendingUp, TrendingDown } from 'lucide-react';

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [formData, setFormData] = useState({ amount: '', category: 'Food', type: 'expense', description: '', date: new Date().toISOString().split('T')[0] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const { data } = await API.get('/transactions/');
      setTransactions(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/transactions/', formData);
      setFormData({ amount: '', category: 'Food', type: 'expense', description: '', date: new Date().toISOString().split('T')[0] });
      fetchTransactions();
    } catch (err) {
      alert("Error adding transaction");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this transaction?")) {
      await API.delete(`/transactions/${id}`);
      fetchTransactions();
    }
  };

  return (
    <div className="animate-up">
      <header style={{ marginBottom: '48px' }}>
        <h2 style={{ fontSize: '2rem', marginBottom: '8px' }}>Transactions</h2>
        <p style={{ color: 'var(--text-muted)' }}>Manage your income and expenses with ease.</p>
      </header>

      <div className="grid grid-2" style={{ alignItems: 'start' }}>
        <div className="glass-card">
          <h3 style={{ marginBottom: '24px' }}>Add New Entry</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Amount</label>
              <input type="number" step="0.01" value={formData.amount} onChange={(e) => setFormData({...formData, amount: e.target.value})} required placeholder="0.00" />
            </div>
            
            <div className="grid grid-2" style={{ gap: '16px' }}>
              <div className="form-group">
                <label>Type</label>
                <select value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value})}>
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
              </div>

              <div className="form-group">
                <label>Category</label>
                <select value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})}>
                  <option value="Food">Food</option>
                  <option value="Travel">Travel</option>
                  <option value="Shopping">Shopping</option>
                  <option value="Bills">Bills</option>
                  <option value="Salary">Salary</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Date</label>
              <input type="date" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} required />
            </div>

            <div className="form-group">
              <label>Description</label>
              <input type="text" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} placeholder="e.g. Weekly Groceries" />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '8px' }}>
              <Plus size={20}/> Create Transaction
            </button>
          </form>
        </div>

        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h3>Recent Activity</h3>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{transactions.length} entries total</span>
          </div>
          
          <div style={{ maxHeight: '550px', overflowY: 'auto', pr: '8px' }}>
            {transactions.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
                <List size={40} style={{ opacity: 0.2, marginBottom: '16px' }} />
                <p>No transactions found</p>
              </div>
            ) : (
              transactions.map(t => (
                <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', borderRadius: '12px', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--glass-border)', marginBottom: '12px', transition: 'all 0.2s' }}>
                  <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: t.type === 'income' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: t.type === 'income' ? 'var(--success)' : 'var(--danger)' }}>
                      {t.type === 'income' ? <TrendingUp size={20}/> : <TrendingDown size={20}/>}
                    </div>
                    <div>
                      <p style={{ fontWeight: 600 }}>{t.description || t.category}</p>
                      <small style={{ color: 'var(--text-muted)' }}>{new Date(t.date).toLocaleDateString()} • {t.category}</small>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                    <span style={{ fontWeight: 700, fontSize: '1.1rem' }} className={t.type === 'income' ? 'income' : 'expense'}>
                      {t.type === 'income' ? '+' : '-'}${t.amount.toLocaleString()}
                    </span>
                    <button onClick={() => handleDelete(t.id)} className="btn" style={{ padding: '8px', borderRadius: '8px', color: 'var(--danger)', background: 'rgba(239, 68, 68, 0.05)' }}>
                      <Trash2 size={18}/>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Transactions;
