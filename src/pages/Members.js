import React, { useEffect, useState } from 'react';
import api from '../helpers/api';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import DataTable from 'react-data-table-component';
import DataTableExtensions from 'react-data-table-component-extensions';
import 'react-data-table-component-extensions/dist/index.css';

const formatDateTime = (date) => {
    if (!date) return '—';
    return new Date(date).toLocaleString(undefined, {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
    });
};

const Members = () => {
    const navigate = useNavigate();
    const [members, setMembers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchMembers();
    }, []);

    const fetchMembers = async () => {
        setIsLoading(true);
        try {
            const response = await api.get('/stats/analytics/members', {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });
            setMembers(response.data.members || []);
        } catch (error) {
            console.error("Error fetching members:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const deleteMember = async (id) => {
        if (window.confirm('Are you sure to delete this member?')) {
            try {
                await api.delete(`/stats/analytics/members/${id}`, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
                });
                fetchMembers();
            } catch (error) {
                console.error("Error deleting member:", error);
            }
        }
    };

    const columns = [
        {
            name: 'No#',
            selector: (row, index) => index + 1,
            sortable: true,
            width: '70px',
        },
        {
            name: 'Name',
            selector: (row) => row.name,
            sortable: true,
            minWidth: '150px',
        },
        {
            name: 'Email',
            selector: (row) => row.email,
            sortable: true,
            minWidth: '200px',
        },
        {
            name: 'Category',
            selector: (row) => row.category?.name || 'Custom',
            sortable: true,
            minWidth: '120px',
        },
        {
            name: 'Coupon',
            selector: (row) => row.appliedCoupon || row.adminCoupon || 'N/A',
            sortable: true,
            minWidth: '120px',
        },
        {
            name: 'Joined',
            selector: (row) => row.createdAt,
            sortable: true,
            minWidth: '150px',
            cell: (row) => formatDateTime(row.createdAt),
        },
        {
            name: 'Referred By',
            selector: (row) => row.referredBy || 'Neutral',
            sortable: true,
            minWidth: '120px',
        },
        {
            name: 'Actions',
            cell: (row) => (
                <div className="d-flex gap-1">
                    <button
                        className="btn btn-outline-secondary btn-sm"
                        onClick={() => navigate(`/admin/edit-members/${row._id}`)}
                        title="Edit member"
                    >
                        <i className="fas fa-pencil-alt"></i>
                    </button>
                    <button
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => deleteMember(row._id)}
                        title="Delete member"
                    >
                        <i className="fas fa-trash-alt"></i>
                    </button>
                </div>
            ),
            minWidth: '120px',
        },
    ];

    return (
        <motion.div
            className="container-fluid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
        >
            <div className="row">
                <div className="col-12">
                    <div className="page-title-box d-sm-flex align-items-center justify-content-between">
                        <h4 className="mb-sm-0 font-size-18">Members</h4>
                    </div>
                </div>
            </div>

            <AnimatePresence>
                {isLoading ? (
                    <motion.div
                        key="loading"
                        className="text-center my-5"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        <div className="spinner-border text-primary" role="status" />
                        <p className="mt-3">Loading Members...</p>
                    </motion.div>
                ) : (
                    <motion.div
                        key="table"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.4 }}
                    >
                        <div className="row">
                            <div className="col-12">
                                <div className="card">
                                    <div className="card-body">
                                        <DataTableExtensions
                                            columns={columns}
                                            data={members}
                                            export={true}
                                            exportHeaders
                                            fileName={`members_${new Date().toISOString().slice(0, 10)}`}
                                            print={true}
                                            filterPlaceholder="Search members..."
                                        >
                                            <DataTable
                                                columns={columns}
                                                data={members}
                                                pagination
                                                highlightOnHover
                                                striped
                                                responsive
                                                progressPending={isLoading}
                                                defaultSortFieldId={1}
                                                paginationPerPage={10}
                                                paginationRowsPerPageOptions={[10, 20, 30, 50]}
                                            />
                                        </DataTableExtensions>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default Members;