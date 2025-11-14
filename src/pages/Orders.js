import React, { useEffect, useState } from 'react';
import DataTable from 'react-data-table-component';
import DataTableExtensions from 'react-data-table-component-extensions';
import 'react-data-table-component-extensions/dist/index.css';
import api from '../helpers/api';
import { Link } from 'react-router-dom';

const Orders = () => {
    const [orders, setOrders] = useState([]);
    const [filteredOrders, setFilteredOrders] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const res = await api.get('/stats/analytics/orders', {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
                    },
                });
                const data = res.data.orders || [];
                setOrders(data);
                setFilteredOrders(data);
            } catch (err) {
                console.error('Failed to fetch orders', err);
            } finally {
                setLoading(false);
            }
        };
        fetchOrders();
    }, []);

    useEffect(() => {
        const term = search.toLowerCase();
        const filtered = orders.filter(order =>
            order._id.toLowerCase().includes(term) ||
            order.userId?.name?.toLowerCase().includes(term) ||
            order.userId?.email?.toLowerCase().includes(term)
        );
        setFilteredOrders(filtered);
    }, [search, orders]);

    const columns = [
        {
            name: 'Order ID',
            selector: row => row._id,
            sortable: true,
        },
        {
            name: 'Member',
            selector: row => (
                <Link to={`/product-detail/${row.userId?._id}`} className='mberaff'>
                    <img
                        src={`${process.env.REACT_APP_SITE_URI}uploads/members/${row.userId?.profile}`}
                        alt="img"
                        className="user-avatar"
                    />
                    <span>{row.userId?.name}</span>
                </Link>
            ),
            sortable: true,
        },
        {
            name: 'Referred By',
            cell: row => {
                const referred = row.userId?.referredBy;
                const coupon = row.userId?.appliedCoupon;

                return referred ? (
                    <span
                        style={{ color: '#000', fontWeight: '500' }}
                        title={`Affiliate ID: ${referred}`}
                    >
                        {referred} | {coupon || 'N/A'}
                    </span>
                ) : (
                    <span style={{ color: '#6c757d', fontStyle: 'italic' }}>Neutral</span>
                );
            },
            sortable: true,
        },
        {
            name: 'Amount',
            selector: row => `$${row.amount.toFixed(2)}`,
            sortable: true,
        },
        {
            name: 'Currency',
            selector: row => row.currency.toUpperCase(),
            sortable: true,
        },
        {
            name: 'Payment Date',
            selector: row => new Date(row.paymentDate).toLocaleString(),
            sortable: true,
        },
        {
            name: 'Email',
            selector: row => row.userId?.email || 'N/A',
            sortable: true,
        },
        {
            name: 'Phone',
            selector: row => row.userId?.phone || 'N/A',
        },
    ];

    return (
        <>
            <h4>All Orders</h4>
            <DataTableExtensions
                columns={columns}
                data={filteredOrders}
                export={true}
                print={true}
                filterPlaceholder="Search..."
            >
                <DataTable
                    columns={columns}
                    data={filteredOrders}
                    pagination
                    highlightOnHover
                    striped
                    responsive
                    progressPending={loading}
                    defaultSortField="paymentDate"
                />
            </DataTableExtensions>
        </>
    );
};

export default Orders;
