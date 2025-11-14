import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../helpers/api';

const Testimonials = () => {
  const [testimonials, setTestimonials] = useState(null);

  useEffect(() => {
    fetchTestimonials();
  }, []);

  // Fetch all testimonials
  const fetchTestimonials = async () => {
    try {
      const res = await api.get('/testimonials', {
        headers: { Auth: localStorage.getItem('accessToken') },
      });
      setTestimonials(res.data.data); // ✅ Adjust for Express response
    } catch (err) {
      console.error(err);
    }
  };

  // Delete testimonial
  const deleteTestimonial = async (id) => {
    if (window.confirm('Are you sure you want to delete this?')) {
      try {
        await api.delete(`/testimonials/${id}`, {
          headers: { Auth: localStorage.getItem('accessToken') },
        });
        fetchTestimonials();
      } catch (err) {
        console.error(err);
      }
    }
  };

  if (testimonials === null) {
    return <div className="Loading">Loading...</div>;
  }

  return (
    <div className="container-fluid">
      {/* Page header */}
      <div className="row">
        <div className="col-12">
          <div className="page-title-box d-sm-flex align-items-center justify-content-between">
            <h4 className="mb-sm-0 font-size-18">Testimonials Management</h4>
            <Link
              to="/admin/add-testimonials"
              className="btn btn-primary waves-effect waves-light"
            >
              Add New
            </Link>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="row">
        <div className="col-12">
          <div className="card">
            <div className="card-body">
              <div className="table-responsive">
                <table className="table table-editable table-nowrap align-middle table-edits">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Message</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {testimonials.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="text-center">
                          No testimonials found
                        </td>
                      </tr>
                    ) : (
                      testimonials.map((elem, key) => (
                        <tr key={elem._id}>
                          <td>{key + 1}</td>
                          <td>{elem.name}</td>
                          <td style={{ width: '50%' }}>{elem.message}</td>
                          <td>
                            {elem.is_active === 0 ? (
                              <span className="badge badge-pill badge-soft-danger font-size-11">
                                Hidden
                              </span>
                            ) : (
                              <span className="badge badge-pill badge-soft-success font-size-11">
                                Active
                              </span>
                            )}
                          </td>
                          <td style={{ width: 140 }}>
                            <Link
                              to={`/admin/edit-testimonials/${elem._id}`}
                              className="btn btn-outline-secondary btn-sm edit"
                              title="Edit"
                            >
                              <i className="fas fa-pencil-alt" />
                            </Link>
                            <button
                              onClick={() => deleteTestimonial(elem._id)}
                              className="btn btn-outline-danger ml-2 btn-sm trash"
                              title="Delete"
                            >
                              <i className="fas fa-trash-alt" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Testimonials;
