import React, { useEffect, useState } from 'react';
import API from '../services/api';
import { Pie, Bar } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js';
import { TrendingUp, TrendingDown, Wallet } from 'lucide-react';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

const Dashboard = () => {
  const [summary, setSummary] = useState({ total_income: 0, total_expense: 0, balance: 0 });
  const [categories, setCategories] = useState({});
  const [monthly, setMonthly] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [sumRes, catRes, monthRes] = await Promise.all([
          API.get('/dashboard/summary'),
          API.get('/dashboard/category-wise'),
          API.get('/dashboard/monthly-summary')
        ]);
        setSummary(sumRes.data);
        setCategories(catRes.data);
        setMonthly(monthRes.data);
      } catch (err) {
        console.error("Fetch dashboard error", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const pieData = {
    labels: Object.keys(categories),
    datasets: [{
      data: Object.values(categories),
      backgroundColor: ['#6366f1', '#06b6d4', '#22c55e', '#ef4444', '#f59e0b', '#ec4899'],
      borderWidth: 0,
    }]
  };

  const barData = {
    labels: Object.keys(monthly),
    datasets: [
      {
        label: 'Income',
        data: Object.values(monthly).map(m => m.income),
        backgroundColor: '#22c55e',
      },
      {
        label: 'Expense',
        data: Object.values(monthly).map(m => m.expense),
        backgroundColor: '#ef4444',
      }
    ]
  };

  if (loading) return <div className="animate">Loading Dashboard...</div>;

  return (
    <div className="animate-up">
      <header style={{ marginBottom: '48px' }}>
        <h2 style={{ fontSize: '2rem', marginBottom: '8px' }}>Financial Overview</h2>
        <p style={{ color: 'var(--text-muted)' }}>Welcome back! Here's what's happening with your money.</p>
      </header>

      <div className="grid grid-3" style={{ marginBottom: '40px' }}>
        <div className="glass-card stat-card">
          <div className="stat-label">Total Income</div>
          <div className="stat-value income">${summary.total_income.toLocaleString()}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: 'var(--success)' }}>
            <TrendingUp size={16} /> +12% from last month
          </div>
        </div>
        <div className="glass-card stat-card">
          <div className="stat-label">Total Expenses</div>
          <div className="stat-value expense">${summary.total_expense.toLocaleString()}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: 'var(--danger)' }}>
            <TrendingDown size={16} /> +5% from last month
          </div>
        </div>
        <div className="glass-card stat-card" style={{ borderLeft: '4px solid var(--primary)' }}>
          <div className="stat-label">Net Balance</div>
          <div className="stat-value" style={{ color: 'var(--primary)' }}>${summary.balance.toLocaleString()}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            <Wallet size={16} /> Current liquidity
          </div>
        </div>
      </div>

      <div className="grid grid-2">
        <div className="glass-card">
          <h3 style={{ marginBottom: '24px', fontSize: '1.25rem' }}>Category Insights</h3>
          <div style={{ height: '320px', display: 'flex', justifyContent: 'center' }}>
            <Pie 
              data={pieData} 
              options={{ 
                maintainAspectRatio: false, 
                plugins: { 
                  legend: { 
                    position: 'right', 
                    labels: { color: '#9ca3af', usePointStyle: true, padding: 20, font: { family: 'Inter', size: 12 } } 
                  } 
                } 
              }} 
            />
          </div>
        </div>
        <div className="glass-card">
          <h3 style={{ marginBottom: '24px', fontSize: '1.25rem' }}>Monthly Cash Flow</h3>
          <div style={{ height: '320px' }}>
            <Bar 
              data={barData} 
              options={{ 
                maintainAspectRatio: false, 
                scales: { 
                  y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#9ca3af' } }, 
                  x: { grid: { display: false }, ticks: { color: '#9ca3af' } } 
                }, 
                plugins: { legend: { display: false } } 
              }} 
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
