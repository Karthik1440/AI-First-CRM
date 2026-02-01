// frontend/src/components/InteractionForm.js
import { useState } from "react";
import { logInteraction } from "../api";

export default function InteractionForm() {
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

  const [aiChat, setAiChat] = useState("");
  const [aiResponse, setAiResponse] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleAiSubmit = async () => {
    setLoading(true);
    try {
      const result = await logInteraction(aiChat);
      setAiResponse(result);
      
      // Auto-fill form fields from AI response if available
      if (result.summary) {
        setFormData(prev => ({
          ...prev,
          topicsDiscussed: result.summary,
          followUpActions: result.follow_up || prev.followUpActions
        }));
      }
    } catch (error) {
      console.error("AI processing error:", error);
    }
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("Form submitted:", formData);
    // Add your form submission logic here
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Log HCP Interaction</h1>
      
      <div style={styles.mainLayout}>
        {/* Left Panel - Form */}
        <div style={styles.formPanel}>
          <div style={styles.card}>
            <h3 style={styles.sectionTitle}>Interaction Details</h3>
            
            <form onSubmit={handleSubmit}>
              {/* HCP Name & Interaction Type */}
              <div style={styles.row}>
                <div style={styles.field}>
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
                
                <div style={styles.field}>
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

              {/* Date & Time */}
              <div style={styles.row}>
                <div style={styles.field}>
                  <label style={styles.label}>Date</label>
                  <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    style={styles.input}
                  />
                </div>
                
                <div style={styles.field}>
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
              <div style={styles.field}>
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
              <div style={styles.field}>
                <label style={styles.label}>Topics Discussed</label>
                <textarea
                  name="topicsDiscussed"
                  placeholder="Enter key discussion points..."
                  value={formData.topicsDiscussed}
                  onChange={handleChange}
                  style={styles.textarea}
                  rows={4}
                />
                <div style={styles.voiceNote}>
                  🎤 Summarize from Voice Note (Requires Consent)
                </div>
              </div>

              {/* Materials Shared / Samples Distributed */}
              <div style={styles.field}>
                <label style={styles.label}>Materials Shared / Samples Distributed</label>
                
                <div style={styles.subsection}>
                  <div style={styles.subsectionLabel}>Materials Shared</div>
                  <div style={styles.emptyState}>No materials added.</div>
                  <button type="button" style={styles.addButton}>
                    🔍 Search/Add
                  </button>
                </div>

                <div style={styles.subsection}>
                  <div style={styles.subsectionLabel}>Samples Distributed</div>
                  <div style={styles.emptyState}>No samples added.</div>
                  <button type="button" style={styles.addButton}>
                    ➕ Add Sample
                  </button>
                </div>
              </div>

              {/* Sentiment Radio Buttons */}
              <div style={styles.field}>
                <label style={styles.label}>Observed/Inferred HCP Sentiment</label>
                <div style={styles.radioGroup}>
                  <label style={styles.radioLabel}>
                    <input
                      type="radio"
                      name="sentiment"
                      value="Positive"
                      checked={formData.sentiment === "Positive"}
                      onChange={handleChange}
                    />
                    😊 Positive
                  </label>
                  
                  <label style={styles.radioLabel}>
                    <input
                      type="radio"
                      name="sentiment"
                      value="Neutral"
                      checked={formData.sentiment === "Neutral"}
                      onChange={handleChange}
                    />
                    😐 Neutral
                  </label>
                  
                  <label style={styles.radioLabel}>
                    <input
                      type="radio"
                      name="sentiment"
                      value="Negative"
                      checked={formData.sentiment === "Negative"}
                      onChange={handleChange}
                    />
                    😞 Negative
                  </label>
                </div>
              </div>

              {/* Outcomes */}
              <div style={styles.field}>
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
              <div style={styles.field}>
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

              {/* AI Suggested Follow-ups */}
              <div style={styles.aiSuggestions}>
                <div style={styles.suggestionTitle}>AI Suggested Follow-ups:</div>
                <ul style={styles.suggestionList}>
                  <li>→ Schedule follow-up meeting in 2 weeks</li>
                  <li>→ Send Oncologist Phase III POE</li>
                  <li>→ Add Dr. Sharma to advisory board invite list</li>
                </ul>
              </div>

              {/* Submit Button */}
              <button type="submit" style={styles.submitButton}>
                💾 Save Interaction
              </button>
            </form>
          </div>
        </div>

        {/* Right Panel - AI Assistant */}
        <div style={styles.aiPanel}>
          <div style={styles.aiCard}>
            <div style={styles.aiHeader}>
              <span style={styles.aiIcon}>🤖</span>
              <div>
                <div style={styles.aiTitle}>AI Assistant</div>
                <div style={styles.aiSubtitle}>Log interaction via chat</div>
              </div>
            </div>

            <div style={styles.aiInstructions}>
              Log interaction details here (e.g., "Met Dr. Smith, discussed Product X efficacy, positive sentiment, shared brochure") or ask for help.
            </div>

            <textarea
              placeholder="Describe interaction..."
              value={aiChat}
              onChange={(e) => setAiChat(e.target.value)}
              style={styles.aiTextarea}
              rows={6}
            />

            <button 
              onClick={handleAiSubmit}
              disabled={loading || !aiChat.trim()}
              style={styles.aiButton}
            >
              {loading ? "Processing..." : "🔺 Log"}
            </button>

            {aiResponse && (
              <div style={styles.aiResult}>
                <h4 style={styles.resultTitle}>AI Analysis:</h4>
                <pre style={styles.resultContent}>
                  {JSON.stringify(aiResponse, null, 2)}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: "1400px",
    margin: "0 auto",
    padding: "20px",
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    backgroundColor: "#f5f5f5"
  },
  title: {
    fontSize: "28px",
    fontWeight: "600",
    marginBottom: "24px",
    color: "#333"
  },
  mainLayout: {
    display: "grid",
    gridTemplateColumns: "2fr 1fr",
    gap: "20px",
    alignItems: "start"
  },
  formPanel: {
    width: "100%"
  },
  card: {
    backgroundColor: "white",
    borderRadius: "8px",
    padding: "24px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.1)"
  },
  sectionTitle: {
    fontSize: "18px",
    fontWeight: "600",
    marginBottom: "20px",
    color: "#333",
    borderBottom: "2px solid #f0f0f0",
    paddingBottom: "10px"
  },
  row: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "16px",
    marginBottom: "16px"
  },
  field: {
    marginBottom: "16px"
  },
  label: {
    display: "block",
    fontSize: "13px",
    fontWeight: "500",
    marginBottom: "6px",
    color: "#555"
  },
  input: {
    width: "100%",
    padding: "10px 12px",
    border: "1px solid #ddd",
    borderRadius: "6px",
    fontSize: "14px",
    outline: "none",
    transition: "border-color 0.2s",
    boxSizing: "border-box"
  },
  select: {
    width: "100%",
    padding: "10px 12px",
    border: "1px solid #ddd",
    borderRadius: "6px",
    fontSize: "14px",
    backgroundColor: "white",
    cursor: "pointer",
    outline: "none"
  },
  textarea: {
    width: "100%",
    padding: "10px 12px",
    border: "1px solid #ddd",
    borderRadius: "6px",
    fontSize: "14px",
    fontFamily: "inherit",
    resize: "vertical",
    outline: "none",
    boxSizing: "border-box"
  },
  voiceNote: {
    marginTop: "8px",
    fontSize: "12px",
    color: "#666",
    fontStyle: "italic"
  },
  subsection: {
    marginTop: "12px",
    padding: "12px",
    backgroundColor: "#f9f9f9",
    borderRadius: "6px",
    border: "1px solid #eee"
  },
  subsectionLabel: {
    fontSize: "13px",
    fontWeight: "500",
    marginBottom: "8px",
    color: "#555"
  },
  emptyState: {
    fontSize: "13px",
    color: "#999",
    fontStyle: "italic",
    marginBottom: "8px"
  },
  addButton: {
    padding: "6px 12px",
    fontSize: "12px",
    border: "1px solid #ddd",
    borderRadius: "4px",
    backgroundColor: "white",
    cursor: "pointer",
    transition: "background-color 0.2s"
  },
  radioGroup: {
    display: "flex",
    gap: "24px",
    marginTop: "8px"
  },
  radioLabel: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    fontSize: "14px",
    cursor: "pointer"
  },
  aiSuggestions: {
    marginTop: "16px",
    padding: "12px",
    backgroundColor: "#f0f7ff",
    borderRadius: "6px",
    border: "1px solid #d0e7ff"
  },
  suggestionTitle: {
    fontSize: "13px",
    fontWeight: "600",
    marginBottom: "8px",
    color: "#0066cc"
  },
  suggestionList: {
    margin: "0",
    paddingLeft: "20px",
    fontSize: "13px",
    color: "#0066cc",
    lineHeight: "1.8"
  },
  submitButton: {
    marginTop: "24px",
    width: "100%",
    padding: "12px 24px",
    fontSize: "15px",
    fontWeight: "600",
    color: "white",
    backgroundColor: "#4CAF50",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    transition: "background-color 0.2s"
  },
  aiPanel: {
    position: "sticky",
    top: "20px"
  },
  aiCard: {
    backgroundColor: "white",
    borderRadius: "8px",
    padding: "20px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.1)"
  },
  aiHeader: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "16px"
  },
  aiIcon: {
    fontSize: "24px"
  },
  aiTitle: {
    fontSize: "16px",
    fontWeight: "600",
    color: "#333"
  },
  aiSubtitle: {
    fontSize: "12px",
    color: "#666"
  },
  aiInstructions: {
    fontSize: "13px",
    color: "#666",
    lineHeight: "1.6",
    marginBottom: "16px",
    padding: "12px",
    backgroundColor: "#f9f9f9",
    borderRadius: "6px"
  },
  aiTextarea: {
    width: "100%",
    padding: "12px",
    border: "1px solid #ddd",
    borderRadius: "6px",
    fontSize: "14px",
    fontFamily: "inherit",
    resize: "vertical",
    outline: "none",
    marginBottom: "12px",
    boxSizing: "border-box"
  },
  aiButton: {
    width: "100%",
    padding: "10px 20px",
    fontSize: "14px",
    fontWeight: "600",
    color: "white",
    backgroundColor: "#5865F2",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    transition: "background-color 0.2s"
  },
  aiResult: {
    marginTop: "16px",
    padding: "12px",
    backgroundColor: "#f0fff4",
    borderRadius: "6px",
    border: "1px solid #c6f6d5"
  },
  resultTitle: {
    fontSize: "13px",
    fontWeight: "600",
    marginBottom: "8px",
    color: "#22543d"
  },
  resultContent: {
    fontSize: "12px",
    whiteSpace: "pre-wrap",
    wordBreak: "break-word",
    margin: 0,
    color: "#2d3748"
  }
};