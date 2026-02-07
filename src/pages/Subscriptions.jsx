'use client';

import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Plus, Trash2, AlertTriangle, CheckCircle } from "lucide-react";

const DAYS_BEFORE_WARNING = 30;

function getDaysSinceLastUsed(lastUsedDate) {
  const last = new Date(lastUsedDate);
  const now = new Date();
  const diffTime = now - last;
  return Math.floor(diffTime / (1000 * 60 * 60 * 24));
}

function isSubscriptionWarned(sub) {
  const daysSince = getDaysSinceLastUsed(sub.lastUsed);
  return daysSince >= DAYS_BEFORE_WARNING && !sub.dismissed;
}

export default function Subscriptions({ profile, persist }) {
  const subs = profile.subscriptions || [];
  const [name, setName] = useState("");
  const [cost, setCost] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  // Separate warned from active and sort by lastUsed (most recent first)
  const warned = subs
    .filter(isSubscriptionWarned)
    .sort((a, b) => new Date(b.lastUsed) - new Date(a.lastUsed));
  const active = subs
    .filter((s) => !isSubscriptionWarned(s))
    .sort((a, b) => new Date(b.lastUsed) - new Date(a.lastUsed));

  const handleAddSubscription = (e) => {
    e.preventDefault();
    if (!name.trim() || !cost.trim()) return;

    setSubmitting(true);
    setTimeout(() => {
      const newSub = {
        id: Date.now().toString(),
        name: name.trim(),
        cost: parseFloat(cost),
        lastUsed: new Date().toISOString().split("T")[0],
        dismissed: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      persist((p) => ({
        ...p,
        subscriptions: [...(p.subscriptions || []), newSub],
      }));

      setName("");
      setCost("");
      setSuccess(true);
      setTimeout(() => setSuccess(false), 2000);
      setSubmitting(false);
    }, 300);
  };

  const handleUpdateLastUsed = (id) => {
    persist((p) => ({
      ...p,
      subscriptions: (p.subscriptions || []).map((s) =>
        s.id === id
          ? {
              ...s,
              lastUsed: new Date().toISOString().split("T")[0],
              dismissed: false,
              updatedAt: new Date().toISOString(),
            }
          : s,
      ),
    }));
  };

  const handleDismissWarning = (id) => {
    persist((p) => ({
      ...p,
      subscriptions: (p.subscriptions || []).map((s) =>
        s.id === id
          ? { ...s, dismissed: true, updatedAt: new Date().toISOString() }
          : s,
      ),
    }));
  };

  const handleDeleteSubscription = (id) => {
    persist((p) => ({
      ...p,
      subscriptions: (p.subscriptions || []).filter((s) => s.id !== id),
    }));
  };

  const totalMonthlyCost = subs.reduce((sum, s) => sum + s.cost, 0);

  return (
    <div className="page">
      <Link to="/" className="back-link">
        <ArrowLeft size={16} /> Back to Home
      </Link>

      <div className="page-header">
        <h1>Subscriptions</h1>
        <p>Track your recurring payments and usage patterns</p>
      </div>

      {/* Summary */}
      <div className="subscription-summary">
        <div className="subscription-stat">
          <div className="subscription-stat-label">Total Monthly</div>
          <div className="subscription-stat-value">${totalMonthlyCost.toFixed(2)}</div>
        </div>
        <div className="subscription-stat">
          <div className="subscription-stat-label">Active Subs</div>
          <div className="subscription-stat-value">{subs.length}</div>
        </div>
        {warned.length > 0 && (
          <div className="subscription-stat alert">
            <div className="subscription-stat-label">Unused</div>
            <div className="subscription-stat-value">{warned.length}</div>
          </div>
        )}
      </div>

      {/* Warning section */}
      {warned.length > 0 && (
        <div className="subscription-warning-section">
          <div className="subscription-warning-header">
            <AlertTriangle size={18} />
            <span>Unused Subscriptions</span>
          </div>
          <p className="subscription-warning-desc">
            These subscriptions haven't been used in {DAYS_BEFORE_WARNING}+ days. Update usage or delete them.
          </p>
          <div className="subscription-list">
            {warned.map((sub) => {
              const daysSince = getDaysSinceLastUsed(sub.lastUsed);
              return (
                <div key={sub.id} className="subscription-card warned">
                  <div className="subscription-card-top">
                    <div>
                      <h3 className="subscription-name">{sub.name}</h3>
                      <p className="subscription-meta">
                        ${sub.cost.toFixed(2)}/mo • Last used {daysSince} days ago
                      </p>
                    </div>
                    <div className="subscription-actions">
                      <button
                        className="btn btn-small"
                        onClick={() => handleUpdateLastUsed(sub.id)}
                      >
                        Log Usage
                      </button>
                      <button
                        className="btn btn-small btn-ghost"
                        onClick={() => handleDismissWarning(sub.id)}
                        title="Dismiss warning"
                      >
                        ×
                      </button>
                      <button
                        className="btn btn-small btn-danger"
                        onClick={() => handleDeleteSubscription(sub.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Active subscriptions */}
      {active.length > 0 && (
        <div className="subscription-section">
          <h2 className="subscription-section-title">
            Active Subscriptions
          </h2>
          <div className="subscription-list">
            {active.map((sub) => {
              const daysSince = getDaysSinceLastUsed(sub.lastUsed);
              return (
                <div key={sub.id} className="subscription-card">
                  <div className="subscription-card-top">
                    <div>
                      <h3 className="subscription-name">{sub.name}</h3>
                      <p className="subscription-meta">
                        ${sub.cost.toFixed(2)}/mo • Last used {daysSince} days ago
                      </p>
                    </div>
                    <div className="subscription-actions">
                      <button
                        className="btn btn-small"
                        onClick={() => handleUpdateLastUsed(sub.id)}
                      >
                        Log Usage
                      </button>
                      <button
                        className="btn btn-small btn-danger"
                        onClick={() => handleDeleteSubscription(sub.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Add new subscription form */}
      <div className="subscription-form-card">
        <h2 className="subscription-form-title">Add Subscription</h2>
        <form onSubmit={handleAddSubscription}>
          <div className="form-group">
            <label htmlFor="sub-name">Name</label>
            <input
              id="sub-name"
              type="text"
              placeholder="e.g., Netflix, Spotify, Adobe Creative Cloud"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="sub-cost">Monthly Cost ($)</label>
            <input
              id="sub-cost"
              type="number"
              step="0.01"
              placeholder="9.99"
              value={cost}
              onChange={(e) => setCost(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            <Plus size={16} /> {submitting ? "Adding..." : "Add Subscription"}
          </button>
        </form>

        {success && (
          <div className="toast toast-good">
            <CheckCircle size={16} /> Subscription added!
          </div>
        )}
      </div>

      {subs.length === 0 && (
        <div style={{ textAlign: "center", marginTop: 60, color: "var(--text-muted)" }}>
          <p>No subscriptions yet. Add your first one to get started!</p>
        </div>
      )}
    </div>
  );
}
