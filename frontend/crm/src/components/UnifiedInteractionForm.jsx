// frontend/src/components/UnifiedInteractionForm.jsx
import { useState } from "react";
import { logInteraction } from "../api";

export default function UnifiedInteractionForm() {
  const [formData, setFormData] = useState({
    hcpName: "",
    interactionType: "Meeting",
    date: "",
    time: "",
    attendees: "",
    topicsDiscussed: "",
    materialsShared: "",
    samplesDistributed: "",
    sentiment: "Neutral",
    outcomes: "",
    followUpActions: ""
  });

  const [chatText, setChatText] = useState("");
  const [chatResult, setChatResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // =================== AI RESPONSE PARSER ===================
  const parseAIResponse = (res) => {
    const result = {
      hcp_name: "",
      summary: "",
      follow_up: "",
      sentiment: "",
      outcomes: "",
      materials_shared: "",
      samples_distributed: "",
      date: "",
      time: ""
    };

    if (!res || !res.summary) return result;

    const summary = res.summary;

    // Extract HCP Name
    const hcpMatch = summary.match(/\*\*HCP Name\*\*: (.+)/);
    if (hcpMatch) result.hcp_name = hcpMatch[1].trim();

    // Extract Topics
    const topicsMatch = summary.match(/\*\*Summary\*\*: (.+)/);
    if (topicsMatch) result.summary = topicsMatch[1].trim();

    // Extract Follow-up
    const followUpMatch = summary.match(/\*\*Follow-up\*\*: (.+)/);
    if (followUpMatch) result.follow_up = followUpMatch[1].trim();

    // Extract Outcomes / Concerns
    const concernsMatch = summary.match(/\*\*Concerns\*\*: (.+)/);
    if (concernsMatch) result.outcomes = concernsMatch[1].trim();

    // Auto-fill date & time if missing
    const now = new Date();
    result.date = res.date || `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
    result.time = res.time || `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;

    return result;
  };

  // =================== HANDLE CHAT SUBMIT ===================
  const handleChatSubmit = async () => {
    if (!chatText.trim()) return;

    setLoading(true);
    try {
      const res = await logInteraction(chatText); // Call AI API
      setChatResult(res);

      const parsed = parseAIResponse(res);

      setFormData(prev => ({
        ...prev,
        hcpName: parsed.hcp_name || prev.hcpName,
        topicsDiscussed: parsed.summary || prev.topicsDiscussed,
        followUpActions: parsed.follow_up || prev.followUpActions,
        outcomes: parsed.outcomes || prev.outcomes,
        sentiment: res.sentiment || prev.sentiment,
        date: parsed.date || prev.date,
        time: parsed.time || prev.time,
        attendees: res.attendees || prev.attendees,
        materialsShared: res.materials_shared || prev.materialsShared,
        samplesDistributed: res.samples_distributed || prev.samplesDistributed
      }));
    } catch (error) {
      console.error("Error logging interaction:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    console.log("Form submitted:", formData);
    // TODO: Save to database
  };

  return (
    <div style={styles.pageContainer}>
      <div style={styles.contentWrapper}>
        <h1 style={styles.pageTitle}>Log HCP Interaction</h1>

        <div style={styles.mainGrid}>
          {/* LEFT PANEL - FORM */}
          <div style={styles.formPanel}>
            <div style={styles.formCard}>
              <h3 style={styles.sectionHeading}>Interaction Details</h3>

              <form onSubmit={handleFormSubmit}>
                {/* Row 1: HCP Name & Interaction Type */}
                <div style={styles.formRow}>
                  <div style={styles.fieldGroup}>
                    <label style={styles.label}>HCP Name</label>
                    <input
                      type="text"
                      name="hcpName"
                      placeholder="Search or select HCP..."
                      value={formData.hcpName}
                      onChange={handleChange}
                      style={styles.input}
                    />
                  </div>

                  <div style={styles.fieldGroup}>
                    <label style={styles.label}>Interaction Type</label>
                    <select
                      name="interactionType"
                      value={formData.interactionType}
                      onChange={handleChange}
                      style={styles.select}
                    >
                      <option value="Meeting">Meeting</option>
                      <option value="Call">Call</option>
                      <option value="Email">Email</option>
                      <option value="Conference">Conference</option>
                    </select>
                  </div>
                </div>

                {/* Row 2: Date & Time */}
                <div style={styles.formRow}>
                  <div style={styles.fieldGroup}>
                    <label style={styles.label}>Date</label>
                    <input
                      type="date"
                      name="date"
                      value={formData.date}
                      onChange={handleChange}
                      style={styles.input}
                    />
                  </div>

                  <div style={styles.fieldGroup}>
                    <label style={styles.label}>Time</label>
                    <input
                      type="time"
                      name="time"
                      value={formData.time}
                      onChange={handleChange}
                      style={styles.input}
                    />
                  </div>
                </div>

                {/* Attendees */}
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Attendees</label>
                  <input
                    type="text"
                    name="attendees"
                    placeholder="Enter names or search..."
                    value={formData.attendees}
                    onChange={handleChange}
                    style={styles.input}
                  />
                </div>

                {/* Topics Discussed */}
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Topics Discussed</label>
                  <textarea
                    name="topicsDiscussed"
                    placeholder="Enter key discussion points..."
                    value={formData.topicsDiscussed}
                    onChange={handleChange}
                    style={styles.textarea}
                    rows={4}
                  />
                </div>

                {/* Materials Shared / Samples Distributed */}
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Materials Shared / Samples Distributed</label>

                  <div style={styles.materialBox}>
                    <div style={styles.materialTitle}>Materials Shared</div>
                    <div style={styles.emptyMessage}>
                      {formData.materialsShared || "No materials added."}
                    </div>
                    <button type="button" style={styles.addBtn}>
                      🔍 Search/Add
                    </button>
                  </div>

                  <div style={styles.materialBox}>
                    <div style={styles.materialTitle}>Samples Distributed</div>
                    <div style={styles.emptyMessage}>
                      {formData.samplesDistributed || "No samples added."}
                    </div>
                    <button type="button" style={styles.addBtn}>
                      ➕ Add Sample
                    </button>
                  </div>
                </div>

                {/* Sentiment Radio */}
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Observed/Inferred HCP Sentiment</label>
                  <div style={styles.radioGroup}>
                    {["Positive", "Neutral", "Negative"].map((sent) => (
                      <label key={sent} style={styles.radioLabel}>
                        <input
                          type="radio"
                          name="sentiment"
                          value={sent}
                          checked={formData.sentiment === sent}
                          onChange={handleChange}
                        />
                        <span style={styles.emoji}>
                          {sent === "Positive" ? "😊" : sent === "Neutral" ? "😐" : "😞"}
                        </span>{" "}
                        {sent}
                      </label>
                    ))}
                  </div>
                </div>

                {/* Outcomes */}
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Outcomes</label>
                  <textarea
                    name="outcomes"
                    placeholder="Key outcomes or agreements..."
                    value={formData.outcomes}
                    onChange={handleChange}
                    style={styles.textarea}
                    rows={3}
                  />
                </div>

                {/* Follow-up Actions */}
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Follow-up Actions</label>
                  <textarea
                    name="followUpActions"
                    placeholder="Enter next steps or tasks..."
                    value={formData.followUpActions}
                    onChange={handleChange}
                    style={styles.textarea}
                    rows={3}
                  />
                </div>

                {/* Submit Button */}
                <button type="submit" style={styles.submitButton}>
                  Save Interaction
                </button>
              </form>
            </div>
          </div>

          {/* RIGHT PANEL - AI ASSISTANT */}
          <div style={styles.aiPanel}>
            <div style={styles.aiCard}>
              <div style={styles.aiHeader}>
                <div style={styles.aiIconBox}>
                  <span style={styles.aiIcon}>🤖</span>
                </div>
                <div>
                  <div style={styles.aiTitle}>AI Assistant</div>
                  <div style={styles.aiSubtitle}>Log interaction via chat</div>
                </div>
              </div>

              <div style={styles.aiInstructions}>
                Describe your interaction (e.g., "Met Dr. John, discussed Product X efficacy, positive sentiment, shared brochure").
              </div>

              <textarea
                placeholder="Describe interaction..."
                value={chatText}
                onChange={(e) => setChatText(e.target.value)}
                style={styles.aiTextarea}
                rows={8}
              />

              <button
                onClick={handleChatSubmit}
                disabled={loading || !chatText.trim()}
                style={styles.aiButton}
              >
                {loading ? "⏳ Processing..." : "🔺 Log"}
              </button>

              {/* AI Result Card */}
              {chatResult && (
                <div style={styles.resultCard}>
                  <h4 style={styles.resultTitle}>✅ Extracted Data:</h4>
                  <div style={styles.resultItem}>
                    <strong>HCP:</strong> {chatResult.hcp_name || "N/A"}
                  </div>
                  <div style={styles.resultItem}>
                    <strong>Summary:</strong> {chatResult.summary || "N/A"}
                  </div>
                  <div style={styles.resultItem}>
                    <strong>Follow-up:</strong> {chatResult.follow_up || "N/A"}
                  </div>
                  <div style={styles.resultItem}>
                    <strong>Compliant:</strong> {chatResult.compliant ? "✅ Yes" : "❌ No"}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
await fetch("http://localhost:8000/interaction/log", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    text: "Met Dr. John. Discussed Product X efficacy. No concerns. Asked for brochure."
  })
});

// ==================== STYLES ====================
// Keep your styles as-is (the ones you sent)
const styles = {  
    pageContainer: {
    minHeight: "100vh",
    backgroundColor: "#e8e8e8",
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    padding: "30px 20px"
  },
  contentWrapper: {
    maxWidth: "1400px",
    margin: "0 auto"
  },
  pageTitle: {
    fontSize: "28px",
    fontWeight: "600",
    color: "#1f2937",
    marginBottom: "30px"
  },
  mainGrid: {
    display: "grid",
    gridTemplateColumns: "2fr 1fr",
    gap: "24px",
    alignItems: "start"
  },
  
  // FORM PANEL STYLES
  formPanel: {
    width: "100%"
  },
  formCard: {
    backgroundColor: "#ffffff",
    borderRadius: "12px",
    padding: "28px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.08)"
  },
  sectionHeading: {
    fontSize: "18px",
    fontWeight: "600",
    color: "#1f2937",
    marginBottom: "24px",
    paddingBottom: "12px",
    borderBottom: "2px solid #e5e7eb"
  },
  formRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "16px",
    marginBottom: "16px"
  },
  fieldGroup: {
    marginBottom: "16px"
  },
  label: {
    display: "block",
    fontSize: "13px",
    fontWeight: "600",
    color: "#374151",
    marginBottom: "8px"
  },
  input: {
    width: "100%",
    padding: "11px 14px",
    backgroundColor: "#4a4a4a",
    border: "1px solid #5a5a5a",
    borderRadius: "6px",
    color: "#ffffff",
    fontSize: "14px",
    outline: "none",
    boxSizing: "border-box"
  },
  select: {
    width: "100%",
    padding: "11px 14px",
    backgroundColor: "#4a4a4a",
    border: "1px solid #5a5a5a",
    borderRadius: "6px",
    color: "#ffffff",
    fontSize: "14px",
    outline: "none",
    cursor: "pointer",
    boxSizing: "border-box"
  },
  textarea: {
    width: "100%",
    padding: "11px 14px",
    backgroundColor: "#4a4a4a",
    border: "1px solid #5a5a5a",
    borderRadius: "6px",
    color: "#ffffff",
    fontSize: "14px",
    fontFamily: "inherit",
    resize: "vertical",
    outline: "none",
    boxSizing: "border-box"
  },
  voiceNote: {
    marginTop: "8px",
    fontSize: "12px",
    color: "#6b7280",
    fontStyle: "italic"
  },
  materialBox: {
    marginTop: "12px",
    padding: "14px",
    backgroundColor: "#f3f4f6",
    borderRadius: "6px",
    border: "1px solid #e5e7eb"
  },
  materialTitle: {
    fontSize: "13px",
    fontWeight: "600",
    color: "#374151",
    marginBottom: "8px"
  },
  emptyMessage: {
    fontSize: "13px",
    color: "#9ca3af",
    fontStyle: "italic",
    marginBottom: "10px"
  },
  addBtn: {
    padding: "8px 14px",
    fontSize: "13px",
    border: "1px solid #d1d5db",
    borderRadius: "5px",
    backgroundColor: "#ffffff",
    color: "#374151",
    cursor: "pointer",
    fontWeight: "500"
  },
  radioGroup: {
    display: "flex",
    gap: "24px",
    marginTop: "10px"
  },
  radioLabel: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "14px",
    color: "#374151",
    cursor: "pointer",
    fontWeight: "500"
  },
  emoji: {
    fontSize: "16px"
  },
  suggestionBox: {
    marginTop: "16px",
    padding: "14px",
    backgroundColor: "#eff6ff",
    borderRadius: "8px",
    border: "1px solid #bfdbfe"
  },
  suggestionTitle: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#1e40af",
    marginBottom: "8px"
  },
  suggestionList: {
    margin: "0",
    paddingLeft: "20px",
    fontSize: "13px",
    color: "#1e3a8a",
    lineHeight: "1.8"
  },
  submitButton: {
    marginTop: "24px",
    width: "100%",
    padding: "14px 24px",
    fontSize: "16px",
    fontWeight: "600",
    color: "#ffffff",
    backgroundColor: "#10b981",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    transition: "background-color 0.2s"
  },
  
  // AI PANEL STYLES
  aiPanel: {
    position: "sticky",
    top: "20px"
  },
  aiCard: {
    backgroundColor: "#ffffff",
    borderRadius: "12px",
    padding: "24px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.08)"
  },
  aiHeader: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "16px"
  },
  aiIconBox: {
    width: "40px",
    height: "40px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },
  aiIcon: {
    fontSize: "32px"
  },
  aiTitle: {
    fontSize: "18px",
    fontWeight: "600",
    color: "#1f2937"
  },
  aiSubtitle: {
    fontSize: "13px",
    color: "#6b7280"
  },
  aiInstructions: {
    fontSize: "13px",
    color: "#4b5563",
    lineHeight: "1.6",
    marginBottom: "16px",
    padding: "12px",
    backgroundColor: "#f9fafb",
    borderRadius: "6px"
  },
  aiTextarea: {
    width: "100%",
    padding: "12px",
    backgroundColor: "#4a4a4a",
    border: "1px solid #5a5a5a",
    borderRadius: "6px",
    color: "#ffffff",
    fontSize: "14px",
    fontFamily: "inherit",
    resize: "vertical",
    outline: "none",
    marginBottom: "12px",
    boxSizing: "border-box"
  },
  aiButton: {
    width: "100%",
    padding: "12px 20px",
    fontSize: "15px",
    fontWeight: "600",
    color: "#ffffff",
    backgroundColor: "#5865F2",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    transition: "background-color 0.2s"
  },
  resultCard: {
    marginTop: "16px",
    padding: "14px",
    backgroundColor: "#d1fae5",
    borderRadius: "8px",
    border: "1px solid #6ee7b7"
  },
  resultTitle: {
    fontSize: "14px",
    fontWeight: "600",
    marginBottom: "12px",
    color: "#065f46"
  },
  resultItem: {
    fontSize: "13px",
    marginBottom: "8px",
    color: "#064e3b",
    lineHeight: "1.5"
  }
 };
