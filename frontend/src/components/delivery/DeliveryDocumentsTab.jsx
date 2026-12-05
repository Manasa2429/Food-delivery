import React, { useState } from 'react';
import { FileText, ShieldCheck, CheckCircle2, Clock, AlertTriangle, Upload, ExternalLink } from 'lucide-react';
import api from '../../api/axios';

export default function DeliveryDocumentsTab({ partner, onRefresh }) {
  const [replacingType, setReplacingType] = useState(null);
  const [docUrlInput, setDocUrlInput] = useState('');
  const [updating, setUpdating] = useState(false);
  const [feedback, setFeedback] = useState('');

  const docStatus = (partner?.documentStatus || 'PENDING_VERIFICATION').toUpperCase();
  const isApproved = docStatus === 'VERIFIED' || docStatus === 'APPROVED';

  const documents = [
    {
      id: 'identityDoc',
      name: partner?.identityDocType || 'Identity Proof (Aadhaar / PAN)',
      number: partner?.identityDocNumber || 'Not provided',
      url: partner?.identityDocUrl,
      status: isApproved ? 'Approved' : 'Waiting for Approval',
      date: 'Uploaded during registration'
    },
    {
      id: 'drivingLicense',
      name: 'Driving Licence',
      number: partner?.drivingLicenseNumber || 'Not provided',
      url: partner?.drivingLicenseDocUrl,
      status: isApproved ? 'Approved' : 'Waiting for Approval',
      date: 'Uploaded during registration'
    },
    {
      id: 'vehicleRc',
      name: 'Vehicle Registration Certificate (RC)',
      number: partner?.vehicleNumber || 'Not provided',
      url: partner?.vehicleRcDocUrl,
      status: isApproved ? 'Approved' : 'Waiting for Approval',
      date: 'Uploaded during registration'
    },
    {
      id: 'insurance',
      name: 'Vehicle Insurance Certificate',
      number: 'Active Policy',
      url: partner?.vehicleInsuranceDocUrl,
      status: isApproved ? 'Approved' : 'Waiting for Approval',
      date: 'Uploaded during registration'
    }
  ];

  const handleSaveDocUrl = async (docId) => {
    if (!docUrlInput.trim()) return;
    setUpdating(true);
    try {
      const payload = {};
      if (docId === 'drivingLicense') payload.drivingLicenseDocUrl = docUrlInput.trim();
      if (docId === 'identityDoc') payload.identityDocUrl = docUrlInput.trim();
      if (docId === 'vehicleRc') payload.vehicleRcDocUrl = docUrlInput.trim();
      if (docId === 'insurance') payload.vehicleInsuranceDocUrl = docUrlInput.trim();

      await api.put('/delivery/profile/documents', payload);
      setFeedback('Document updated successfully and sent for verification.');
      setReplacingType(null);
      setDocUrlInput('');
      if (onRefresh) onRefresh();
      setTimeout(() => setFeedback(''), 4000);
    } catch (e) {
      console.error(e);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-2 border-b border-white/10">
        <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
          My Documents
        </h2>
        <p className="text-xs text-zinc-400 font-normal">
          View your uploaded identity proof, driving licence, and vehicle documents
        </p>
      </div>

      {feedback && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Verification Status Banner */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#141417] border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
              isApproved
                ? 'bg-emerald-500/15 text-emerald-400'
                : 'bg-amber-500/15 text-amber-400'
            }`}
          >
            {isApproved ? <ShieldCheck className="w-6 h-6" /> : <Clock className="w-6 h-6" />}
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">
              {isApproved ? 'All Documents Approved' : 'Waiting for Document Approval'}
            </h4>
            <p className="text-xs text-zinc-400">
              {isApproved
                ? 'Your profile and vehicle documents have been approved by FoodWala.'
                : 'Your documents are being checked by the admin team.'}
            </p>
          </div>
        </div>

        <span
          className={`px-3 py-1 rounded-full text-xs font-bold ${
            isApproved
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
              : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
          }`}
        >
          {isApproved ? 'Approved' : 'Waiting for Approval'}
        </span>
      </div>

      {/* Document Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {documents.map((doc) => (
          <div
            key={doc.id}
            className="p-5 rounded-2xl bg-[#141417] border border-white/10 space-y-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#F47B20]" />
                <h4 className="text-sm font-bold text-white">{doc.name}</h4>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                {doc.status}
              </span>
            </div>

            <div className="space-y-1 text-xs text-zinc-400">
              <p>
                Document Number: <span className="text-white font-mono">{doc.number}</span>
              </p>
              <p className="text-[11px] text-zinc-500">{doc.date}</p>
            </div>

            <div className="pt-2 border-t border-white/5 flex items-center justify-between text-xs">
              {doc.url ? (
                <a
                  href={doc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#F47B20] hover:underline flex items-center gap-1 text-[11px]"
                >
                  <span>View Document</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              ) : (
                <span className="text-zinc-500 text-[11px]">No file attached</span>
              )}

              <button
                type="button"
                onClick={() => {
                  setReplacingType(replacingType === doc.id ? null : doc.id);
                  setDocUrlInput(doc.url || '');
                }}
                className="text-zinc-400 hover:text-white text-[11px] font-semibold cursor-pointer"
              >
                Replace Document
              </button>
            </div>

            {replacingType === doc.id && (
              <div className="pt-2 space-y-2">
                <input
                  type="text"
                  placeholder="Enter document image URL"
                  value={docUrlInput}
                  onChange={(e) => setDocUrlInput(e.target.value)}
                  className="w-full px-3 py-1.5 bg-black/60 border border-white/20 rounded-lg text-xs text-white"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleSaveDocUrl(doc.id)}
                    disabled={updating}
                    className="flex-1 py-1 rounded bg-[#F47B20] text-white text-[11px] font-bold hover:bg-[#ea580c]"
                  >
                    {updating ? 'Saving...' : 'Save & Submit'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setReplacingType(null)}
                    className="px-2 py-1 text-zinc-400 text-[11px] hover:text-white"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
