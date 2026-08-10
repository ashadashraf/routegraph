import { useState, useEffect } from "react";
import {
  ArrowRight,
  CheckCircle2,
  CircleAlert,
  MapPin,
  ShieldCheck,
  Star,
  Users,
  XCircle,
  Sparkles,
  Zap,
  ChevronRight,
  Check,
} from "lucide-react";

import { Header } from "./components/Header";
import { GraphReasoningVisualizer } from "./components/GraphReasoningVisualizer";
import { CypherPlayground } from "./components/CypherPlayground";
import { GraphSchemaViewer } from "./components/GraphSchemaViewer";
import { DriverModal } from "./components/DriverModal";

import type { Candidate, DispatchResponse } from "./types";
import { LOCATIONS, PRESET_ROUTES } from "./types";
import "./App.css";

const API_URL = (
  import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000"
).replace(/\/$/, "");


function App() {
  const [activeTab, setActiveTab] = useState<"dispatch" | "graph" | "cypher">(
    "dispatch"
  );
  const [pickup, setPickup] = useState("loc-kasaragod-center");
  const [dropoff, setDropoff] = useState("loc-mangalore-center");
  const [result, setResult] = useState<DispatchResponse | null>(null);
  const [selectedDriver, setSelectedDriver] = useState<Candidate | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function analyzeRoute(customPickup?: string, customDropoff?: string) {
    const startLoc = customPickup || pickup;
    const endLoc = customDropoff || dropoff;

    if (startLoc === endLoc) {
      setError("Pickup and destination locations must be different.");
      return;
    }

    setLoading(true);
    setError("");
    setSelectedDriver(null);

    try {
      const response = await fetch(`${API_URL}/api/v1/eligibility/dispatch`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          pickup_location_id: startLoc,
          dropoff_location_id: endLoc,
        }),
      });

      if (!response.ok) {
        throw new Error("Dispatch engine service unavailable.");
      }

      const data: DispatchResponse = await response.json();
      setResult(data);
    } catch {
      setError(
        "Unable to reach RouteGraph backend. Ensure backend is running at http://127.0.0.1:8000"
      );
    } finally {
      setLoading(false);
    }
  }

  // Auto analyze on initial load
  useEffect(() => {
    analyzeRoute();
  }, []);

  const handlePresetSelect = (pPickup: string, pDropoff: string) => {
    setPickup(pPickup);
    setDropoff(pDropoff);
    analyzeRoute(pPickup, pDropoff);
  };

  const pickupLocation = LOCATIONS.find((l) => l.id === pickup) || LOCATIONS[0];
  const dropoffLocation = LOCATIONS.find((l) => l.id === dropoff) || LOCATIONS[1];
  const isInterstate = pickupLocation.state !== dropoffLocation.state;

  return (
    <div className="app-shell">
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="dashboard-content">
        {/* TAB 1: DISPATCH CONTROL CENTER */}
        {activeTab === "dispatch" && (
          <>
            {/* Hero Banner */}
            <section className="hero-section">
              <div className="hero-badge">
                <Sparkles size={13} className="text-accent" />
                <span>GRAPH DATABASE DISPATCH INTELLIGENCE</span>
              </div>
              <h1 className="hero-title">
                Defensible, Graph-Powered <br />
                <span className="gradient-text">Mobility Dispatch Decisions</span>
              </h1>
              <p className="hero-desc">
                Traverse multi-hop relationships between Drivers, Vehicles, Fleets,
                and State Permits over CognoDB Cloud to verify legal route compliance in real time.
              </p>

              {/* Preset Route Buttons */}
              <div className="presets-row">
                <span className="presets-label">Quick Scenarios:</span>
                {PRESET_ROUTES.map((preset) => {
                  const isActive =
                    pickup === preset.pickup && dropoff === preset.dropoff;
                  return (
                    <button
                      key={preset.label}
                      className={`preset-chip ${isActive ? "active" : ""}`}
                      onClick={() =>
                        handlePresetSelect(preset.pickup, preset.dropoff)
                      }
                    >
                      <Zap size={13} className="preset-icon" />
                      <span>{preset.label}</span>
                      <small className="preset-sub">{preset.desc}</small>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Route Selector Box */}
            <section className="route-card">
              <div className="route-grid">
                <div className="route-field">
                  <label>
                    <MapPin size={14} className="text-accent" />
                    ORIGIN LOCATION
                  </label>
                  <select
                    value={pickup}
                    onChange={(e) => setPickup(e.target.value)}
                  >
                    {LOCATIONS.map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        {loc.name} ({loc.state})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="route-arrow-wrap">
                  <ArrowRight size={20} className="route-arrow-icon" />
                </div>

                <div className="route-field">
                  <label>
                    <MapPin size={14} className="text-accent" />
                    DESTINATION LOCATION
                  </label>
                  <select
                    value={dropoff}
                    onChange={(e) => setDropoff(e.target.value)}
                  >
                    {LOCATIONS.map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        {loc.name} ({loc.state})
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  className="analyze-btn"
                  onClick={() => analyzeRoute()}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <div className="spinner" />
                      <span>ANALYZING...</span>
                    </>
                  ) : (
                    <>
                      <Zap size={16} />
                      <span>ANALYZE ROUTE GRAPH</span>
                    </>
                  )}
                </button>
              </div>

              {error && (
                <div className="error-banner">
                  <CircleAlert size={18} />
                  <span>{error}</span>
                </div>
              )}
            </section>

            {/* Results Section */}
            {result && (
              <>
                {/* Route Header Banner */}
                <div className="results-header-banner">
                  <div className="route-path-display">
                    <div className="location-tag">
                      <MapPin size={14} />
                      <span>{pickupLocation.name}</span>
                      <small>({pickupLocation.state})</small>
                    </div>
                    <ArrowRight size={18} className="text-muted" />
                    <div className="location-tag">
                      <MapPin size={14} />
                      <span>{dropoffLocation.name}</span>
                      <small>({dropoffLocation.state})</small>
                    </div>
                  </div>

                  <div className="route-type-badge">
                    {isInterstate ? (
                      <span className="badge-interstate">
                        <ShieldCheck size={14} /> INTERSTATE ROUTE (KERALA ➔ KARNATAKA)
                      </span>
                    ) : (
                      <span className="badge-intrastate">
                        <ShieldCheck size={14} /> INTRASTATE ROUTE ({pickupLocation.state})
                      </span>
                    )}
                  </div>
                </div>

                {/* Metrics Row */}
                <div className="metrics-grid">
                  <div className="metric-box">
                    <div className="metric-icon-wrapper neutral">
                      <Users size={20} />
                    </div>
                    <div>
                      <div className="metric-number">{result.available_candidates}</div>
                      <div className="metric-title">Available Drivers</div>
                    </div>
                  </div>

                  <div className="metric-box">
                    <div className="metric-icon-wrapper positive">
                      <CheckCircle2 size={20} />
                    </div>
                    <div>
                      <div className="metric-number text-emerald-400">
                        {result.eligible_candidates}
                      </div>
                      <div className="metric-title">Eligible Candidates</div>
                    </div>
                  </div>

                  <div className="metric-box">
                    <div className="metric-icon-wrapper negative">
                      <XCircle size={20} />
                    </div>
                    <div>
                      <div className="metric-number text-rose-400">
                        {result.available_candidates - result.eligible_candidates}
                      </div>
                      <div className="metric-title">Rejected by Permits</div>
                    </div>
                  </div>
                </div>

                {/* Graph Reasoning Visualizer Component */}
                <GraphReasoningVisualizer
                  pickupId={pickup}
                  dropoffId={dropoff}
                  selectedCandidate={selectedDriver}
                  candidates={result.candidates}
                />

                {/* Recommended Candidate Card */}
                {result.recommended_driver && (
                  <section className="recommended-section">
                    <div className="recommended-card-outer">
                      <div className="rec-header flex items-start justify-between">
                        <div>
                          <div className="eyebrow flex items-center gap-1.5 text-accent">
                            <Sparkles size={14} /> TOP RANKED DISPATCH RECOMMENDATION
                          </div>
                          <h2 className="driver-hero-name">
                            {result.recommended_driver.driver_name}
                          </h2>
                          <div className="driver-sub-meta">
                            <span>{result.recommended_driver.vehicle_model}</span>
                            <span className="bullet">•</span>
                            <span>{result.recommended_driver.vehicle_class}</span>
                            <span className="bullet">•</span>
                            <span>{result.recommended_driver.operator_name}</span>
                            <span className="bullet">•</span>
                            <span className="text-muted">
                              {result.recommended_driver.vehicle_registration}
                            </span>
                          </div>
                        </div>

                        <div className="dispatch-score-badge">
                          <span className="score-val">
                            {result.recommended_driver.dispatch_score.toFixed(1)}
                          </span>
                          <span className="score-lbl">DISPATCH SCORE</span>
                        </div>
                      </div>

                      <div className="stats-row">
                        <div className="stat-pill">
                          <Star size={15} className="text-yellow-400 fill-yellow-400" />
                          <span className="font-bold">
                            {result.recommended_driver.rating.toFixed(1)}
                          </span>
                          <span className="stat-name">Rating</span>
                        </div>

                        <div className="stat-pill">
                          <span className="font-bold text-emerald-400">
                            {Math.round(
                              result.recommended_driver.acceptance_rate * 100
                            )}
                            %
                          </span>
                          <span className="stat-name">Acceptance</span>
                        </div>

                        <div className="stat-pill">
                          <span className="font-bold text-sky-400">
                            {result.recommended_driver.completed_rides.toLocaleString()}
                          </span>
                          <span className="stat-name">Completed Rides</span>
                        </div>
                      </div>

                      <div className="verification-badges">
                        <span className="v-badge pass">
                          <Check size={14} /> Route Permit Valid
                        </span>
                        <span className="v-badge pass">
                          <Check size={14} /> Vehicle Class Allowed
                        </span>
                        <span className="v-badge pass">
                          <Check size={14} /> Driver Status Active
                        </span>
                      </div>
                    </div>
                  </section>
                )}

                {/* Candidate List Section */}
                <section className="candidates-list-section">
                  <div className="section-title-bar flex items-center justify-between mb-4">
                    <div>
                      <div className="eyebrow">CANDIDATE DECISION SET</div>
                      <h3 className="text-xl font-bold text-white">
                        Evaluated Candidate Drivers ({result.candidates.length})
                      </h3>
                    </div>
                    <span className="text-xs text-muted">
                      Click any candidate to inspect graph proof
                    </span>
                  </div>

                  <div className="candidates-table">
                    {result.candidates.map((c) => {
                      const isRec =
                        c.driver_id ===
                        result.recommended_driver?.driver_id;
                      const isSelected =
                        selectedDriver?.driver_id === c.driver_id;

                      return (
                        <div
                          key={c.driver_id}
                          className={`candidate-card-row ${
                            c.eligible ? "eligible-row" : "rejected-row"
                          } ${isSelected ? "selected" : ""}`}
                          onClick={() => setSelectedDriver(c)}
                        >
                          <div
                            className={`status-icon-circle ${
                              c.eligible ? "eligible" : "rejected"
                            }`}
                          >
                            {c.eligible ? (
                              <CheckCircle2 size={20} />
                            ) : (
                              <XCircle size={20} />
                            )}
                          </div>

                          <div className="candidate-info flex-1">
                            <div className="flex items-center gap-2">
                              <span className="driver-row-name font-bold text-white text-base">
                                {c.driver_name}
                              </span>

                              {isRec && (
                                <span className="rec-badge">
                                  ★ RECOMMENDED DISPATCH
                                </span>
                              )}

                              {!c.eligible && (
                                <span className="rejected-badge">
                                  PERMIT RESTRICTED
                                </span>
                              )}
                            </div>

                            <div className="candidate-meta-text text-xs text-muted mt-1">
                              {c.vehicle_model} ({c.vehicle_class}) •{" "}
                              {c.operator_name} • {c.vehicle_registration}
                            </div>
                          </div>

                          <div className="score-and-action flex items-center gap-4">
                            <div className="text-right">
                              <div className="font-extrabold text-lg text-white">
                                {c.eligible
                                  ? c.dispatch_score.toFixed(1)
                                  : "—"}
                              </div>
                              <div className="text-[10px] uppercase font-bold text-muted">
                                {c.eligible ? "Score" : "Ineligible"}
                              </div>
                            </div>

                            <ChevronRight size={18} className="text-muted" />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </>
            )}
          </>
        )}

        {/* TAB 2: GRAPH REASONING & SCHEMA TAB */}
        {activeTab === "graph" && (
          <div className="space-y-8">
            <GraphSchemaViewer />
            {result && (
              <GraphReasoningVisualizer
                pickupId={pickup}
                dropoffId={dropoff}
                selectedCandidate={selectedDriver}
                candidates={result.candidates}
              />
            )}
          </div>
        )}

        {/* TAB 3: CYPHER INSPECTOR TAB */}
        {activeTab === "cypher" && <CypherPlayground />}
      </main>

      {/* Driver Details Modal */}
      {selectedDriver && (
        <DriverModal
          driver={selectedDriver}
          onClose={() => setSelectedDriver(null)}
        />
      )}
    </div>
  );
}

export default App;
