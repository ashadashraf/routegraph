import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  CircleAlert,
  MapPin,
  Route,
  ShieldCheck,
  Star,
  Users,
  XCircle,
} from "lucide-react";
import "./App.css";

const API_URL =
  (
    import.meta.env.VITE_API_URL ??
    (import.meta.env.DEV ? "http://127.0.0.1:8000" : "")
  ).replace(/\/$/, "");

type Candidate = {
  driver_id: string;
  driver_name: string;
  rating: number;
  acceptance_rate: number;
  completed_rides: number;
  vehicle_registration: string;
  vehicle_model: string;
  vehicle_class: string;
  operator_name: string;
  pickup: string;
  dropoff: string;
  is_interstate: boolean;
  route_permitted: boolean;
  vehicle_permitted: boolean;
  eligible: boolean;
  dispatch_score: number;
};

type DispatchResponse = {
  pickup_location_id: string;
  dropoff_location_id: string;
  available_candidates: number;
  eligible_candidates: number;
  recommended_driver: Candidate | null;
  candidates: Candidate[];
};

const locations = [
  {
    id: "loc-kasaragod-center",
    name: "Kasaragod Central",
    region: "Kerala",
  },
  {
    id: "loc-mangalore-center",
    name: "Mangalore Central",
    region: "Karnataka",
  },
  {
    id: "loc-kannur-center",
    name: "Kannur Central",
    region: "Kerala",
  },
  {
    id: "loc-udupi-center",
    name: "Udupi Central",
    region: "Karnataka",
  },
];

function App() {
  const [pickup, setPickup] = useState("loc-kasaragod-center");
  const [dropoff, setDropoff] = useState("loc-mangalore-center");
  const [result, setResult] = useState<DispatchResponse | null>(null);
  const [selectedDriver, setSelectedDriver] = useState<Candidate | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function analyzeRoute() {
    if (pickup === dropoff) {
      setError("Pickup and destination must be different.");
      return;
    }

    setLoading(true);
    setError("");
    setSelectedDriver(null);

    try {
      const response = await fetch(
        `${API_URL}/api/v1/eligibility/dispatch`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            pickup_location_id: pickup,
            dropoff_location_id: dropoff,
          }),
        },
      );

      if (!response.ok) {
        throw new Error("Dispatch engine unavailable.");
      }

      const data: DispatchResponse = await response.json();

      setResult(data);
    } catch {
      setError(
        "Unable to reach the RouteGraph engine. Check the backend URL and CORS settings.",
      );
    } finally {
      setLoading(false);
    }
  }

  const pickupLocation = locations.find((location) => location.id === pickup);
  const dropoffLocation = locations.find((location) => location.id === dropoff);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">
            <Route size={20} />
          </div>

          <div>
            <div className="brand-name">RouteGraph</div>
            <div className="brand-subtitle">
              Mobility Eligibility & Dispatch Intelligence
            </div>
          </div>
        </div>

        <div className="engine-status">
          <span className="status-dot" />
          ENGINE LIVE
        </div>
      </header>

      <main className="dashboard">
        <section className="hero">
          <div>
            <div className="eyebrow">DISPATCH CONTROL CENTER</div>
            <h1>Make every dispatch decision defensible.</h1>
            <p>
              Traverse operational relationships, validate route eligibility,
              and recommend the strongest available driver.
            </p>
          </div>
        </section>

        <section className="route-panel">
          <div className="route-field">
            <label>
              <MapPin size={15} />
              PICKUP
            </label>

            <select
              value={pickup}
              onChange={(event) => setPickup(event.target.value)}
            >
              {locations.map((location) => (
                <option key={location.id} value={location.id}>
                  {location.name} — {location.region}
                </option>
              ))}
            </select>
          </div>

          <div className="route-arrow">
            <ArrowRight size={22} />
          </div>

          <div className="route-field">
            <label>
              <MapPin size={15} />
              DESTINATION
            </label>

            <select
              value={dropoff}
              onChange={(event) => setDropoff(event.target.value)}
            >
              {locations.map((location) => (
                <option key={location.id} value={location.id}>
                  {location.name} — {location.region}
                </option>
              ))}
            </select>
          </div>

          <button
            className="analyze-button"
            onClick={analyzeRoute}
            disabled={loading}
          >
            {loading ? "ANALYZING..." : "ANALYZE ROUTE"}
          </button>
        </section>

        {error && (
          <div className="error-banner">
            <CircleAlert size={18} />
            {error}
          </div>
        )}

        {result && (
          <>
            <section className="route-summary">
              <div className="summary-route">
                <span>{pickupLocation?.name}</span>
                <ArrowRight size={18} />
                <span>{dropoffLocation?.name}</span>
              </div>

              <div className="interstate-badge">
                <ShieldCheck size={15} />
                INTERSTATE ROUTE
              </div>
            </section>

            <section className="metrics">
              <Metric
                icon={<Users size={19} />}
                value={result.available_candidates}
                label="AVAILABLE"
              />

              <Metric
                icon={<CheckCircle2 size={19} />}
                value={result.eligible_candidates}
                label="ELIGIBLE"
                positive
              />

              <Metric
                icon={<XCircle size={19} />}
                value={
                  result.available_candidates -
                  result.eligible_candidates
                }
                label="REJECTED"
                negative
              />
            </section>

            {result.recommended_driver && (
              <RecommendedDriver
                driver={result.recommended_driver}
              />
            )}

            <section className="candidates-section">
              <div className="section-heading">
                <div>
                  <div className="eyebrow">DECISION SET</div>
                  <h2>Driver candidates</h2>
                </div>

                <span className="candidate-count">
                  {result.candidates.length} candidates
                </span>
              </div>

              <div className="candidate-list">
                {result.candidates.map((candidate) => (
                  <CandidateRow
                    key={candidate.driver_id}
                    candidate={candidate}
                    recommended={
                      candidate.driver_id ===
                      result.recommended_driver?.driver_id
                    }
                    onClick={() => setSelectedDriver(candidate)}
                  />
                ))}
              </div>
            </section>
          </>
        )}

        {!result && !loading && (
          <section className="empty-state">
            <div className="empty-icon">
              <Route size={25} />
            </div>

            <h2>Ready to analyze a route</h2>

            <p>
              Select a pickup and destination to evaluate legal eligibility
              and generate a dispatch recommendation.
            </p>
          </section>
        )}
      </main>

      {selectedDriver && (
        <DriverDetails
          driver={selectedDriver}
          onClose={() => setSelectedDriver(null)}
        />
      )}
    </div>
  );
}

function Metric({
  icon,
  value,
  label,
  positive,
  negative,
}: {
  icon: React.ReactNode;
  value: number;
  label: string;
  positive?: boolean;
  negative?: boolean;
}) {
  return (
    <div className="metric-card">
      <div
        className={`metric-icon ${
          positive ? "positive" : negative ? "negative" : ""
        }`}
      >
        {icon}
      </div>

      <div>
        <div className="metric-value">{value}</div>
        <div className="metric-label">{label}</div>
      </div>
    </div>
  );
}

function RecommendedDriver({ driver }: { driver: Candidate }) {
  return (
    <section className="recommended-card">
      <div className="recommended-header">
        <div>
          <div className="eyebrow">RECOMMENDED DISPATCH</div>
          <h2>{driver.driver_name}</h2>
        </div>

        <div className="score">
          <span>{driver.dispatch_score.toFixed(1)}</span>
          <small>DISPATCH SCORE</small>
        </div>
      </div>

      <div className="driver-meta">
        <span>
          {driver.vehicle_model} · {driver.vehicle_class}
        </span>

        <span>{driver.operator_name}</span>

        <span>{driver.vehicle_registration}</span>
      </div>

      <div className="driver-stats">
        <Stat
          icon={<Star size={15} />}
          value={driver.rating.toFixed(1)}
          label="Rating"
        />

        <Stat
          value={`${Math.round(driver.acceptance_rate * 100)}%`}
          label="Acceptance"
        />

        <Stat
          value={driver.completed_rides.toLocaleString()}
          label="Completed rides"
        />
      </div>

      <div className="eligibility-row">
        <span className="check">
          <CheckCircle2 size={15} />
          Route permitted
        </span>

        <span className="check">
          <CheckCircle2 size={15} />
          Vehicle permitted
        </span>
      </div>
    </section>
  );
}

function Stat({
  icon,
  value,
  label,
}: {
  icon?: React.ReactNode;
  value: string;
  label: string;
}) {
  return (
    <div className="stat">
      <div className="stat-value">
        {icon}
        {value}
      </div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

function CandidateRow({
  candidate,
  recommended,
  onClick,
}: {
  candidate: Candidate;
  recommended: boolean;
  onClick: () => void;
}) {
  return (
    <button className="candidate-row" onClick={onClick}>
      <div
        className={`candidate-status ${
          candidate.eligible ? "eligible" : "rejected"
        }`}
      >
        {candidate.eligible ? (
          <CheckCircle2 size={18} />
        ) : (
          <XCircle size={18} />
        )}
      </div>

      <div className="candidate-main">
        <div className="candidate-name">
          {candidate.driver_name}

          {recommended && (
            <span className="recommended-tag">RECOMMENDED</span>
          )}
        </div>

        <div className="candidate-sub">
          {candidate.vehicle_model} · {candidate.vehicle_class} ·{" "}
          {candidate.operator_name}
        </div>
      </div>

      <div className="candidate-result">
        <strong>
          {candidate.eligible
            ? candidate.dispatch_score.toFixed(1)
            : "—"}
        </strong>

        <span>
          {candidate.eligible ? "ELIGIBLE" : "REJECTED"}
        </span>
      </div>
    </button>
  );
}

function DriverDetails({
  driver,
  onClose,
}: {
  driver: Candidate;
  onClose: () => void;
}) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <aside
        className="details-panel"
        onClick={(event) => event.stopPropagation()}
      >
        <button className="close-button" onClick={onClose}>
          ×
        </button>

        <div className="eyebrow">
          {driver.eligible ? "ELIGIBILITY VERIFIED" : "ELIGIBILITY FAILED"}
        </div>

        <h2>{driver.driver_name}</h2>

        <p className="details-subtitle">
          {driver.vehicle_model} · {driver.vehicle_class}
        </p>

        <div
          className={`decision-banner ${
            driver.eligible ? "decision-good" : "decision-bad"
          }`}
        >
          {driver.eligible ? (
            <>
              <CheckCircle2 size={19} />
              Eligible for this route
            </>
          ) : (
            <>
              <XCircle size={19} />
              Not eligible for this route
            </>
          )}
        </div>

        <div className="details-section">
          <div className="eyebrow">ELIGIBILITY CHECKS</div>

          <CheckItem
            label="Pickup region coverage"
            passed={driver.route_permitted}
          />

          <CheckItem
            label="Destination region coverage"
            passed={driver.route_permitted}
          />

          <CheckItem
            label="Vehicle class permitted"
            passed={driver.vehicle_permitted}
          />
        </div>

        {!driver.eligible && (
          <div className="reason-box">
            <div className="eyebrow">WHY REJECTED</div>

            <p>
              Required permit does not cover the route.
            </p>

            <div className="route-mini">
              {driver.pickup}
              <ArrowRight size={15} />
              {driver.dropoff}
            </div>
          </div>
        )}

        <div className="details-section">
          <div className="eyebrow">OPERATOR</div>

          <p className="operator-name">
            {driver.operator_name}
          </p>

          <p className="vehicle-registration">
            {driver.vehicle_registration}
          </p>
        </div>
      </aside>
    </div>
  );
}

function CheckItem({
  label,
  passed,
}: {
  label: string;
  passed: boolean;
}) {
  return (
    <div className="check-item">
      {passed ? (
        <CheckCircle2 className="check-success" size={17} />
      ) : (
        <XCircle className="check-failure" size={17} />
      )}

      <span>{label}</span>
    </div>
  );
}

export default App;
