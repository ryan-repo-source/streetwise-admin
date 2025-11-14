import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import api from '../helpers/api';
import Chart from 'chart.js/auto';

const Dashboard = () => {
    const [stats, setStats] = useState(null);
    const [firstName, setFirstName] = useState('');
    const [filters, setFilters] = useState({
        commission: 'weekly',
        member: 'daily',
        affiliate: 'daily',
        subscription: 'daily',
    });

    useEffect(() => {
        const updateUserName = () => {
            const userData = JSON.parse(localStorage.getItem('user_data'));
            setFirstName(userData ? `${userData.first_name} ${userData.last_name}` : '');
        };
        updateUserName();
        window.addEventListener('userDataUpdated', updateUserName);
        return () => window.removeEventListener('userDataUpdated', updateUserName);
    }, []);

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                const res = await api.get('/stats/analytics', {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
                    },
                });
                setStats(res.data.data);
            } catch (err) {
                console.error('Failed to fetch analytics', err);
            }
        };
        fetchAnalytics();
    }, []);

    const groupByRange = (data, rangeType) => {
        const grouped = {};

        Object.entries(data).forEach(([dateStr, value]) => {
            const date = new Date(dateStr);
            if (isNaN(date)) return;

            let key = '';

            switch (rangeType) {
                case 'daily':
                    key = dateStr;
                    break;
                case 'weekly':
                    const startOfWeek = new Date(date);
                    startOfWeek.setDate(date.getDate() - date.getDay());
                    key = startOfWeek.toISOString().split('T')[0];
                    break;
                case 'monthly':
                    key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
                    break;
                case 'yearly':
                    key = `${date.getFullYear()}`;
                    break;
                case '5year':
                    key = `${Math.floor(date.getFullYear() / 5) * 5}s`;
                    break;
                default:
                    key = dateStr;
            }

            grouped[key] = (grouped[key] || 0) + value;
        });

        return grouped;
    };

    useEffect(() => {
        if (!stats) return;
        const charts = [];

        const destroyCharts = () => charts.forEach(chart => chart.destroy());

        const renderLineChart = (id, data, label) => {
            const ctx = document.getElementById(id);
            if (!ctx || typeof data !== 'object') return;

            const labels = Object.keys(data);
            const values = Object.values(data);

            charts.push(new Chart(ctx, {
                type: 'line',
                data: {
                    labels,
                    datasets: [{
                        label,
                        data: values,
                        fill: true,
                        backgroundColor: '#0073e63d',
                        borderColor: '#0073e6',
                        tension: 0.4,
                        pointRadius: 3,
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        tooltip: {
                            callbacks: {
                                label: ctx => `${label.includes('Revenue') || label.includes('Commission') ? '$' : ''}${ctx.raw}`
                            }
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: {
                                callback: value => `${label.includes('Revenue') || label.includes('Commission') ? '$' : ''}${value}`
                            }
                        }
                    }
                }
            }));
        };

        destroyCharts();

        renderLineChart('commissionChart', groupByRange(stats.revenueStats.weeklyEarnings || {}, filters.commission), 'Commission');
        renderLineChart('memberChart', groupByRange(stats.memberStats.dailySignups, filters.member), 'Member Signups');
        renderLineChart('affiliateChart', groupByRange(stats.affiliateStats.dailySignups, filters.affiliate), 'Affiliate Signups');
        renderLineChart('subscriptionChart', groupByRange(stats.dailySubscriptions || {}, filters.subscription), 'Subscriptions');

        return () => destroyCharts();
    }, [stats, filters]);

    const handleFilterChange = (chartKey, newRange) => {
        setFilters((prev) => ({ ...prev, [chartKey]: newRange }));
    };

    const TimeFilterDropdown = ({ chartKey, value }) => (
        <select className="form-select form-select-sm mb-3" value={value} onChange={(e) => handleFilterChange(chartKey, e.target.value)}>
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
            <option value="5year">5 Years</option>
        </select>
    );

    const StatCard = ({ label, value, icon }) => (
        <motion.div className="col-xl-4 col-md-6" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }}>
            <div className="card card-stats card-round">
                <div className="card-body">
                    <div className="row align-items-center">
                        <div className="col-icon">
                            <div className="icon-big text-center icon-info bubble-shadow-small">
                                <i className={icon} />
                            </div>
                        </div>
                        <div className="col col-stats ml-3 ml-sm-0">
                            <div className="numbers">
                                <p className="mb-0"><b>{label}</b></p>
                                <h4 className="card-title">{value}</h4>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );

    const TopAffiliatesTable = () => (
        <div className="card mt-2">
            <div className="card-body">
                <h5 className="card-title">Top Performing Affiliates</h5>
                <div className="table-responsive">
                    <table className="table table-bordered">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Affiliate ID</th>
                                <th>Total Commission</th>
                            </tr>
                        </thead>
                        <tbody>
                            {stats?.topAffiliates?.map((affiliate, index) => (
                                <tr key={affiliate.id}>
                                    <td>{index + 1}</td>
                                    <td>{affiliate.id}</td>
                                    <td>${affiliate.totalCommission.toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );

    return (
        <div className="container-fluid">
            <div className="row">
                <div className="col-12">
                    <div className="page-title-box d-sm-flex align-items-center justify-content-between">
                        <h4 className="mb-sm-0 font-size-18">Dashboard</h4>
                    </div>
                </div>
            </div>

            {!stats ? (
                <div className="text-center mt-5">Loading analytics...</div>
            ) : (
                <>
                    <div className="row mt-4">
                        <StatCard label="Total Revenue" value={`£${stats.revenueStats.totalRevenue.toFixed(2)}`} icon="fas fa-pound-sign" />
                        <StatCard label="Commission Paid" value={`£${stats.revenueStats.totalCommissionPaid.toFixed(2)}`} icon="fas fa-hand-holding-usd" />
                        {/* <StatCard label="Company Earnings" value={`$${stats.revenueStats.netCompanyRevenue.toFixed(2)}`} icon="fas fa-coins" /> */}
                        <StatCard label="Referral Subscriptions" value={stats.subscriptionStats.referralSubscriptions} icon="fas fa-user-check" />
                        <StatCard label="Non-Referral Subscriptions" value={stats.subscriptionStats.nonReferralSubscriptions} icon="fas fa-user-times" />
                        <StatCard label="Total Members" value={stats.memberStats.totalMembers} icon="fas fa-users" />
                        <StatCard label="Total Affiliates" value={stats.affiliateStats.totalAffiliates} icon="fas fa-user-friends" />
                    </div>
                    <motion.div className="row justify-content-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
                        <div className="col-xl-12">
                            <div className="card overflow-hidden">
                                <div className="bg-primary bg-soft">
                                    <div className="row">
                                        <div className="col-7">
                                            <div className="text-primary p-3">
                                                <h5 className="text-primary">Welcome Back!</h5>
                                                <p className="font-size-22"><b>{firstName}</b></p>
                                            </div>
                                        </div>
                                        <div className="col-5 align-self-end">
                                            <img src="assets/images/profile-img.png" alt="Profile" className="img-fluid" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    <div className="row mt-5">
                        {/* <div className="col-md-6">
                            <div className="card">
                                <div className="card-body">
                                    <h5 className="card-title">Commission</h5>
                                    <TimeFilterDropdown chartKey="commission" value={filters.commission} />
                                    <canvas id="commissionChart" height="100"></canvas>
                                </div>
                            </div>
                        </div> */}
                        <div className="col-md-6">
                            <div className="card">
                                <div className="card-body">
                                    <h5 className="card-title">Member Signups</h5>
                                    <TimeFilterDropdown chartKey="member" value={filters.member} />
                                    <canvas id="memberChart" height="100"></canvas>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-6">
                            <div className="card">
                                <div className="card-body">
                                    <h5 className="card-title">Affiliate Signups</h5>
                                    <TimeFilterDropdown chartKey="affiliate" value={filters.affiliate} />
                                    <canvas id="affiliateChart" height="100"></canvas>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-6 mt-2">
                            <div className="card">
                                <div className="card-body">
                                    <h5 className="card-title">Subscriptions</h5>
                                    <TimeFilterDropdown chartKey="subscription" value={filters.subscription} />
                                    <canvas id="subscriptionChart" height="100"></canvas>
                                </div>
                            </div>
                        </div>
                        <div className='col-md-6'>
                            <TopAffiliatesTable />
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default Dashboard;
