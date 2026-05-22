import React, { useEffect, useState } from "react";
import axios from "axios";

export default function IssueReturn() {

  const [transactions, setTransactions] = useState([]);
  const [search, setSearch] = useState("");

  const [showIssue, setShowIssue] = useState(false);
  const [showReturn, setShowReturn] = useState(false);

  const [issueForm, setIssueForm] = useState({
    student_barcode: "",
    student_name: "",
    department: "",
    book_barcode: "",
    title: ""
  });

  const [returnForm, setReturnForm] = useState({
    student_barcode: "",
    student_name: "",
    department: "",
    book_barcode: "",
    title: ""
  });

  // 🔷 FETCH TRANSACTIONS
  const fetchTransactions = () => {
    axios.get("http://127.0.0.1:8000/api/transactions/")
      .then(res => setTransactions(res.data))
      .catch(err => console.log(err));
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  // 🔷 SEARCH
  const handleSearch = () => {
    axios.get(`http://127.0.0.1:8000/api/transactions/search/?query=${search}`)
      .then(res => setTransactions(res.data.transactions))
      .catch(err => console.log(err));
  };

  // 🔷 FETCH STUDENT
  const fetchStudent = async (barcode) => {
    try {
      const res = await axios.get(`http://127.0.0.1:8000/api/students/search/?query=${barcode}`);
      return res.data.students?.[0];
    } catch {
      return null;
    }
  };

  // 🔷 FETCH BOOK
  const fetchBook = async (barcode) => {
    try {
      const res = await axios.get(`http://127.0.0.1:8000/api/books/search/?query=${barcode}`);
      return res.data.books?.[0];
    } catch {
      return null;
    }
  };

  // 🔥 AUTO FILL STUDENT (ISSUE)
  useEffect(() => {
    const load = async () => {
      const s = await fetchStudent(issueForm.student_barcode);
      setIssueForm(prev => ({
        ...prev,
        student_name: s?.name || "",
        department: s?.department || ""
      }));
    };
    if (issueForm.student_barcode) load();
  }, [issueForm.student_barcode]);

  // 🔥 AUTO FILL BOOK (ISSUE)
  useEffect(() => {
    const load = async () => {
      const b = await fetchBook(issueForm.book_barcode);
      setIssueForm(prev => ({
        ...prev,
        title: b?.title || ""
      }));
    };
    if (issueForm.book_barcode) load();
  }, [issueForm.book_barcode]);

  // 🔷 ISSUE BOOK
  const handleIssue = () => {
    axios.post("http://127.0.0.1:8000/api/issue/", issueForm)
      .then(res => {
        alert(res.data.message);
        setShowIssue(false);
        fetchTransactions();
      })
      .catch(err => alert(err.response?.data?.error));
  };

  // 🔷 RETURN BOOK
  const handleReturn = () => {
    axios.post("http://127.0.0.1:8000/api/return/", returnForm)
      .then(res => {
        alert("Fine: " + res.data.fine);
        setShowReturn(false);
        fetchTransactions();
      })
      .catch(err => alert(err.response?.data?.error));
  };

  // 🔷 FINE CALCULATION (FRONTEND DISPLAY)
  const calculateFine = (due, returned) => {
    if (!due) return 0;
    const d1 = new Date(due);
    const d2 = returned ? new Date(returned) : new Date();
    const diff = Math.floor((d2 - d1) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">

      <h1 className="text-2xl font-bold mb-4">📚 Issue & Return</h1>

      {/* 🔷 SEARCH */}
      <div className="flex gap-2 mb-4">
        <input
          placeholder="Search student/book/barcode..."
          className="border p-2 w-1/2"
          onChange={(e) => setSearch(e.target.value)}
        />
        <button onClick={handleSearch} className="bg-blue-600 text-white px-4 rounded">
          Search
        </button>

        <button onClick={() => setShowIssue(true)} className="bg-green-600 text-white px-4 rounded">
          Issue Book
        </button>

        <button onClick={() => setShowReturn(true)} className="bg-yellow-500 text-white px-4 rounded">
          Return Book
        </button>
      </div>

      {/* 🔷 TABLE */}
      <div className="bg-white shadow rounded">
        <table className="w-full text-center">
          <thead className="bg-blue-600 text-white">
            <tr>
              <th>Student</th>
              <th>Book</th>
              <th>Issued</th>
              <th>Due</th>
              <th>Returned</th>
              <th>Fine</th>
              <th>Notification</th>
            </tr>
          </thead>

          <tbody>
            {transactions.map(tx => (
              <tr key={tx.id} className="border">
                <td>{tx.student_name}</td>
                <td>{tx.title}</td>
                <td>{tx.issue_date?.slice(0,10)}</td>
                <td>{tx.due_date?.slice(0,10)}</td>
                <td>{tx.return_date ? tx.return_date.slice(0,10) : "-"}</td>
                <td>{calculateFine(tx.due_date, tx.return_date)}</td>
                <td>
                    {tx.notification === "Sent" ? (
                      <span className="text-green-600 font-semibold">Sent</span>
                      ) : (
                      <span className="text-red-500 font-semibold">Pending</span>
                      )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 🔥 ISSUE MODAL */}
      {showIssue && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center">
          <div className="bg-white p-6 rounded w-96">
            <h2 className="font-bold mb-3">Issue Book</h2>

            <input placeholder="Student Barcode"
              onChange={e => setIssueForm({...issueForm, student_barcode:e.target.value})}
              className="border p-2 w-full mb-2"/>

            <input value={issueForm.student_name} readOnly className="border p-2 w-full mb-2"/>

            <input placeholder="Book Barcode"
              onChange={e => setIssueForm({...issueForm, book_barcode:e.target.value})}
              className="border p-2 w-full mb-2"/>

            <input value={issueForm.title} readOnly className="border p-2 w-full mb-2"/>

            <button onClick={handleIssue} className="bg-green-600 text-white px-4 py-2 mr-2">
              Issue
            </button>

            <button onClick={() => setShowIssue(false)} className="bg-gray-400 px-4 py-2">
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* 🔥 RETURN MODAL */}
      {showReturn && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center">
          <div className="bg-white p-6 rounded w-96">
            <h2 className="font-bold mb-3">Return Book</h2>

            <input placeholder="Student Barcode"
              onChange={e => setReturnForm({...returnForm, student_barcode:e.target.value})}
              className="border p-2 w-full mb-2"/>

            <input placeholder="Book Barcode"
              onChange={e => setReturnForm({...returnForm, book_barcode:e.target.value})}
              className="border p-2 w-full mb-2"/>

            <button onClick={handleReturn} className="bg-yellow-600 text-white px-4 py-2 mr-2">
              Return
            </button>

            <button onClick={() => setShowReturn(false)} className="bg-gray-400 px-4 py-2">
              Cancel
            </button>
          </div>
        </div>
      )}

    </div>
  );
}