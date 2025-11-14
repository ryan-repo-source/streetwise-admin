import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../helpers/api'

const Loading = () => <div className="Loading">Loading...</div>;
const Error = ({ message }) => <div className="error">{message}</div>;

const CMS = () => {
    const { slug } = useParams();
    const [page, setPage] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchPageData = async () => {
        try {
            const response = await api.get(`/cms/get-content/${slug}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });
            setPage(response.data.data);
        } catch (err) {
            setError("Failed to load page data. Please try again later.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPageData();
    }, [slug]);

    if (loading) return <Loading />;
    if (error) return <Error message={error} />;

    return (
        <div className="container-fluid">
            {/* Page Title */}
            <div className="row">
                <div className="col-12">
                    <div className="page-title-box d-sm-flex align-items-center justify-content-between">
                        <h4 className="mb-sm-0 font-size-18">Content Management</h4>
                        <div className="page-title-right">
                            <ol className="breadcrumb m-0">
                                <li className="breadcrumb-item">
                                    <Link to="/admin">Admin</Link>
                                </li>
                                <li className="breadcrumb-item active">Content Management</li>
                            </ol>
                        </div>
                    </div>
                </div>
            </div>

            {/* Table Section */}
            <div className="row">
                <div className="col-12">
                    <div className="card">
                        <div className="card-body">
                            <div className="table-responsive">
                                <table className="table table-editable table-nowrap align-middle">
                                    <thead>
                                        <tr>
                                            <th>ID</th>
                                            <th>Title</th>
                                            <th>Section</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {page.map((item, index) => (
                                            <tr key={item._id}>
                                                <td>{index + 1}</td>
                                                <td>{item.title}</td>
                                                <td>{item.page_section}</td>
                                                <td>
                                                    <Link
                                                        to={`/admin/cms/${item._id}/edit`}
                                                        className="btn btn-outline-secondary btn-sm"
                                                        title="Edit"
                                                    >
                                                        <i className="fas fa-pencil-alt" />
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {page.length === 0 && <p className="text-center">No data available.</p>}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CMS;
