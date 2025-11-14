// AdminCoupons.jsx
import React, { useEffect, useMemo, useState, useCallback } from 'react';
import axios from 'axios';
import DataTable from 'react-data-table-component';
import DataTableExtensions from 'react-data-table-component-extensions';
import 'react-data-table-component-extensions/dist/index.css';
import Select from 'react-select';
import api from '../helpers/api';

const API_BASE = 'https://streetwisedirectory.com:5689/api/admin/coupons';

const formatDateTime = (date) =>
    date
        ? new Date(date).toLocaleString(undefined, {
            year: 'numeric',
            month: 'short',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
        })
        : '—';

const StatusBadge = ({ status }) => {
    const map = {
        ACTIVE: 'bg-success',
        INACTIVE: 'bg-secondary',
        ARCHIVED: 'bg-dark',
    };
    return <span className={`badge ${map[status] || 'bg-secondary'}`}>{status}</span>;
};

const ScopePill = ({ appliesTo }) => {
    const cls = `badge ${appliesTo === 'ALL' ? 'bg-info' : 'bg-primary'}`;
    return <span className={cls}>{appliesTo}</span>;
};

const TypeBadge = ({ type }) => {
    const map = {
        PERCENTAGE: 'bg-warning text-dark',
        FIXED_AMOUNT: 'bg-teal text-dark',
        FREE_MONTHS: 'bg-purple',
    };
    return <span className={`badge ${map[type] || 'bg-secondary'}`}>{type}</span>;
};

/** Custom Modal form used for both Create and Edit (modern UI) */
const CouponForm = ({ show, onClose, onSubmit, initial }) => {
    const makeEmpty = React.useCallback(() => ({
        code: '',
        type: 'PERCENTAGE',
        value: '',
        freeMonths: '',
        appliesTo: 'ALL',
        packageIds: [],
        maxRedemptions: '',
        perUserLimit: '',
        startAt: '',
        endAt: '',
        status: 'ACTIVE',
        notes: '',
    }), []);

    const [form, setForm] = useState(makeEmpty());
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);

    const [packages, setPackages] = useState([]);

    const fetchPackages = async () => {
        try {
            const res = await api.get('/packages', {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('accessToken')}`
                }
            });
            setPackages(res.data.data || []);
        } catch (err) {
            console.error('Error fetching packages:', err);
        }
    };

    useEffect(() => {
        if (!show) return;

        // Fetch available packages when the form is shown
        fetchPackages();

        if (initial && initial._id) {
            setForm({
                ...makeEmpty(),
                ...initial,
                packageIds: Array.isArray(initial.packageIds)
                    ? initial.packageIds
                    : (initial.packageIds ? [initial.packageIds] : []),
                startAt: initial.startAt ? new Date(initial.startAt).toISOString().slice(0, 16) : '',
                endAt: initial.endAt ? new Date(initial.endAt).toISOString().slice(0, 16) : '',
            });
        } else {
            setForm(makeEmpty());
        }
        setErrors({});
        setSubmitting(false);
    }, [show, initial, initial?._id, makeEmpty]);


    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((f) => ({ ...f, [name]: value }));
    };

    const validate = () => {
        const e = {};
        if (!initial?._id && !form.code?.trim()) e.code = 'Code is required';
        if (!form.type) e.type = 'Type is required';
        if (form.type === 'PERCENTAGE') {
            const v = Number(form.value);
            if (Number.isNaN(v) || v < 0 || v > 100) e.value = 'Enter a value between 0 and 100';
        }
        if (form.type === 'FIXED_AMOUNT') {
            const v = Number(form.value);
            if (Number.isNaN(v) || v < 0) e.value = 'Enter a non-negative amount';
        }
        if (form.type === 'FREE_MONTHS') {
            const v = Number(form.freeMonths);
            if (!Number.isInteger(v) || v < 1) e.freeMonths = 'Enter at least 1 month';
        }
        if (form.appliesTo === 'SPECIFIC_PACKAGES' && (!Array.isArray(form.packageIds) || form.packageIds.length === 0)) {
            e.packageIds = 'Select at least one package';
        }
        if (form.startAt && form.endAt && new Date(form.startAt) > new Date(form.endAt)) {
            e.endAt = 'End must be after Start';
        }
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;
        setSubmitting(true);

        const payload = {
            code: form.code?.trim(),
            type: form.type,
            notes: form.notes || undefined,
            appliesTo: form.appliesTo,
            status: form.status,
            maxRedemptions: form.maxRedemptions ? Number(form.maxRedemptions) : undefined,
            perUserLimit: form.perUserLimit ? Number(form.perUserLimit) : undefined,
            startAt: form.startAt ? new Date(form.startAt).toISOString() : undefined,
            endAt: form.endAt ? new Date(form.endAt).toISOString() : undefined,
        };

        if (form.appliesTo === 'SPECIFIC_PACKAGES') {
            payload.packageIds = Array.isArray(form.packageIds) ? form.packageIds : [];
        } else {
            payload.packageIds = [];
        }

        if (form.type === 'PERCENTAGE' || form.type === 'FIXED_AMOUNT') {
            payload.value = form.value !== '' ? Number(form.value) : undefined;
            payload.freeMonths = undefined;
        } else if (form.type === 'FREE_MONTHS') {
            payload.freeMonths = form.freeMonths !== '' ? Number(form.freeMonths) : undefined;
            payload.value = undefined;
        }

        try {
            await onSubmit(payload);
        } finally {
            setSubmitting(false);
        }
    };

    const handleKeyDown = useCallback(
        (e) => {
            if (e.key === 'Escape') onClose();
        },
        [onClose]
    );

    useEffect(() => {
        if (!show) return;
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [show, handleKeyDown]);

    if (!show) return null;

    return (
        <div className="ac-modal-overlay" onClick={onClose} aria-hidden="true">
            <div
                className="ac-modal-card"
                role="dialog"
                aria-modal="true"
                aria-labelledby="ac-modal-title"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="ac-modal-header">
                    <h5 id="ac-modal-title">{initial?._id ? 'Edit Coupon' : 'Create Coupon'}</h5>
                    <button className="ac-icon-button" onClick={onClose} aria-label="Close dialog">
                        ✕
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="ac-modal-body">
                        {!initial?._id && (
                            <div className={`ac-field ${errors.code ? 'has-error' : ''}`}>
                                <label>Code</label>
                                <input
                                    name="code"
                                    value={form.code}
                                    onChange={handleChange}
                                    placeholder="e.g., FRIENDS100"
                                    autoFocus
                                />
                                {errors.code && <div className="ac-error">{errors.code}</div>}
                            </div>
                        )}

                        <div className="ac-grid">
                            <div className={`ac-field ${errors.type ? 'has-error' : ''}`}>
                                <label>Type</label>
                                <select name="type" value={form.type} onChange={handleChange}>
                                    <option value="PERCENTAGE">PERCENTAGE</option>
                                    <option value="FIXED_AMOUNT">FIXED_AMOUNT</option>
                                    <option value="FREE_MONTHS">FREE_MONTHS</option>
                                </select>
                                {errors.type && <div className="ac-error">{errors.type}</div>}
                            </div>

                            {form.type !== 'FREE_MONTHS' && (
                                <div className={`ac-field ${errors.value ? 'has-error' : ''}`}>
                                    <label>{form.type === 'PERCENTAGE' ? 'Value (%)' : 'Value (amount)'}</label>
                                    <input
                                        type="number"
                                        name="value"
                                        value={form.value}
                                        onChange={handleChange}
                                        placeholder={form.type === 'PERCENTAGE' ? '0 - 100' : 'Amount'}
                                        min="0"
                                        step="0.01"
                                    />
                                    {errors.value && <div className="ac-error">{errors.value}</div>}
                                </div>
                            )}

                            {form.type === 'FREE_MONTHS' && (
                                <div className={`ac-field ${errors.freeMonths ? 'has-error' : ''}`}>
                                    <label>Free Months</label>
                                    <input
                                        type="number"
                                        name="freeMonths"
                                        value={form.freeMonths}
                                        onChange={handleChange}
                                        placeholder="e.g., 3"
                                        min="1"
                                    />
                                    {errors.freeMonths && <div className="ac-error">{errors.freeMonths}</div>}
                                </div>
                            )}
                        </div>

                        <div className="ac-divider" />

                        <div className="ac-grid">
                            <div className="ac-field">
                                <label>Applies To</label>
                                <select name="appliesTo" value={form.appliesTo} onChange={handleChange}>
                                    <option value="ALL">ALL</option>
                                    <option value="SPECIFIC_PACKAGES">SPECIFIC_PACKAGES</option>
                                </select>
                            </div>

                            {form.appliesTo === 'SPECIFIC_PACKAGES' && (
                                <div className={`ac-field ${errors.packageIds ? 'has-error' : ''}`} style={{ gridColumn: 'span 2' }}>
                                    <label>Packages</label>
                                    <Select
                                        isMulti
                                        classNamePrefix="react-select"
                                        placeholder="Select packages..."
                                        options={packages
                                            .filter(p => (p?.name || '').toUpperCase() !== 'STARTER')
                                            .map(p => ({ value: p._id, label: `${p.name} (${p._id.slice(-6)})` }))}
                                        value={(Array.isArray(form.packageIds) ? form.packageIds : []).map(id => ({ value: id, label: id }))}
                                        onChange={(selected) => {
                                            const ids = (selected || []).map(opt => opt.value);
                                            setForm(f => ({ ...f, packageIds: ids }));
                                        }}
                                        noOptionsMessage={() => 'No packages available'}
                                    />
                                    {errors.packageIds && <div className="ac-error">{errors.packageIds}</div>}
                                </div>
                            )}
                        </div>

                        <div className="ac-grid">
                            <div className="ac-field">
                                <label>Max Redemptions (global)</label>
                                <input
                                    type="number"
                                    name="maxRedemptions"
                                    value={form.maxRedemptions}
                                    onChange={handleChange}
                                    placeholder="∞ if empty"
                                    min="1"
                                />
                            </div>
                            <div className="ac-field">
                                <label>Per-User Limit</label>
                                <input
                                    type="number"
                                    name="perUserLimit"
                                    value={form.perUserLimit}
                                    onChange={handleChange}
                                    placeholder="∞ if empty"
                                    min="1"
                                />
                            </div>
                            <div className="ac-field">
                                <label>Start At</label>
                                <input
                                    type="datetime-local"
                                    name="startAt"
                                    value={form.startAt}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className={`ac-field ${errors.endAt ? 'has-error' : ''}`}>
                                <label>End At</label>
                                <input
                                    type="datetime-local"
                                    name="endAt"
                                    value={form.endAt}
                                    onChange={handleChange}
                                />
                                {errors.endAt && <div className="ac-error">{errors.endAt}</div>}
                            </div>
                        </div>

                        <div className="ac-field">
                            <label>Notes</label>
                            <textarea
                                rows="2"
                                name="notes"
                                value={form.notes}
                                onChange={handleChange}
                                placeholder="Internal notes"
                            />
                        </div>
                    </div>

                    <div className="ac-modal-footer">
                        <button type="button" className="ac-btn ac-btn-ghost" onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className="ac-btn ac-btn-primary" disabled={submitting}>
                            {submitting ? 'Saving…' : initial?._id ? 'Save Changes' : 'Create Coupon'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const AdminCoupons = () => {
    const [coupons, setCoupons] = useState([]);
    const [loading, setLoading] = useState(true);
    const [pendingActionId, setPendingActionId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState(null);

    const axiosAuth = useMemo(() => {
        const instance = axios.create();
        instance.interceptors.request.use((config) => {
            const token = localStorage.getItem('accessToken');
            if (token) config.headers.Authorization = `Bearer ${token}`;
            return config;
        });
        return instance;
    }, []);

    const fetchCoupons = async () => {
        setLoading(true);
        try {
            const { data } = await axiosAuth.get(API_BASE);
            const list = Array.isArray(data) ? data : data.items || data.data || [];
            setCoupons(list);
        } catch (e) {
            console.error('Error fetching coupons:', e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCoupons();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleCopy = (code) => navigator.clipboard.writeText(code);

    const confirmAction = async (fn, id) => {
        setPendingActionId(id);
        try {
            await fn();
            await fetchCoupons();
        } catch (e) {
            console.error(e);
            alert(e?.response?.data?.error || 'Action failed');
        } finally {
            setPendingActionId(null);
        }
    };

    const openCreate = () => {
        setEditing(null);
        setShowForm(true);
    };

    const openEdit = (row) => {
        setEditing(row);
        setShowForm(true);
    };

    const handleFormSubmit = async (payload) => {
        if (editing?._id) {
            await confirmAction(() => axiosAuth.put(`${API_BASE}/${editing._id}`, payload), editing._id);
        } else {
            await confirmAction(() => axiosAuth.post(API_BASE, payload), 'create');
        }
        setShowForm(false);
        setEditing(null);
    };

    const deleteCoupon = (row) => {
        if (!window.confirm(`Delete coupon "${row.code}"? This cannot be undone.`)) return;
        return confirmAction(() => axiosAuth.delete(`${API_BASE}/${row._id}`), row._id);
    };

    const columns = [
        {
            name: 'Code',
            selector: (row) => row.code,
            sortable: true,
            minWidth: '120px',
            cell: (row) => (
                <div style={{ cursor: 'pointer' }} onClick={() => handleCopy(row.code)} title="Click to copy">
                    <strong>{row.code}</strong>
                </div>
            ),
        },
        {
            name: 'Type',
            selector: (row) => row.type,
            sortable: true,
            minWidth: '100px',
            hide: 'sm',
            cell: (row) => <TypeBadge type={row.type} />,
        },
        {
            name: 'Value',
            sortable: true,
            minWidth: '80px',
            selector: (row) => {
                if (row.type === 'PERCENTAGE') return `${row.value}%`;
                if (row.type === 'FIXED_AMOUNT') return row.value ?? '—';
                if (row.type === 'FREE_MONTHS') return `${row.freeMonths} mo`;
                return '—';
            },
        },
        {
            name: 'Limits',
            sortable: false,
            minWidth: '120px',
            hide: 'lg',
            cell: (row) => (
                <div className="small">
                    <div><strong>Total:</strong> {row.maxRedemptions ?? '∞'}</div>
                    <div><strong>Per-user:</strong> {row.perUserLimit ?? '∞'}</div>
                </div>
            ),
        },
        {
            name: 'Usage',
            selector: (row) => (Array.isArray(row.redemptions) ? row.redemptions.length : row.usageCount ?? 0),
            sortable: true,
            minWidth: '70px',
            hide: 'md',
        },
        {
            name: 'Valid',
            sortable: false,
            minWidth: '140px',
            hide: 'lg',
            cell: (row) => (
                <div className="small">
                    <div><strong>Start:</strong> {formatDateTime(row.startAt)}</div>
                    <div><strong>End:</strong> {formatDateTime(row.endAt)}</div>
                </div>
            ),
        },
        {
            name: 'Status',
            selector: (row) => row.status,
            sortable: true,
            minWidth: '90px',
            cell: (row) => <StatusBadge status={row.status} />,
        },
        {
            name: 'Created',
            selector: (row) => formatDateTime(row.createdAt),
            sortable: true,
            minWidth: '120px',
            hide: 'sm',
        },
        {
            name: 'Actions',
            minWidth: '140px',
            cell: (row) => (
                <div className="d-flex gap-1">
                    <button
                        className="ac-btn ac-btn-soft btn-sm"
                        onClick={() => openEdit(row)}
                        disabled={pendingActionId === row._id}
                        title="Edit coupon"
                    >
                        Edit
                    </button>
                    <button
                        className="ac-btn ac-btn-danger btn-sm"
                        onClick={() => deleteCoupon(row)}
                        disabled={pendingActionId === row._id}
                        title="Delete coupon"
                    >
                        Del
                    </button>
                </div>
            ),
        },
    ];

    return (
        <>
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h4 className="mb-0">Admin Coupons</h4>
                <button className="ac-btn ac-btn-primary" onClick={openCreate}>
                    + Create Coupon
                </button>
            </div>

            <div className="table-responsive">
                <DataTableExtensions
                    columns={columns}
                    data={coupons}
                    export={true}
                    exportHeaders
                    fileName={`admin_coupons_${new Date().toISOString().slice(0, 10)}`}
                    print={true}
                    filterPlaceholder="Search..."
                >
                    <DataTable
                        columns={columns}
                        data={coupons}
                        pagination
                        highlightOnHover
                        striped
                        responsive
                        progressPending={loading}
                        defaultSortFieldId={1}
                        paginationPerPage={10}
                        paginationRowsPerPageOptions={[10, 20, 30, 50]}
                        customStyles={{
                            table: {
                                style: {
                                    minWidth: '800px',
                                },
                            },
                            headCells: {
                                style: {
                                    fontSize: '14px',
                                    fontWeight: '600',
                                },
                            },
                            cells: {
                                style: {
                                    fontSize: '13px',
                                    padding: '8px',
                                },
                            },
                        }}
                    />
                </DataTableExtensions>
            </div>

            <CouponForm
                key={editing?._id || 'create'}
                show={showForm}
                onClose={() => {
                    setShowForm(false);
                    setEditing(null);
                }}
                onSubmit={handleFormSubmit}
                initial={editing}
            />
        </>
    );
};

export default AdminCoupons;
