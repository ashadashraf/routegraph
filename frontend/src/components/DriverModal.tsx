import React from "react";
import {
  CheckCircle2,
  XCircle,
  ArrowRight,
  ShieldCheck,
  ShieldAlert,
  Star,
  Building2,
  Car,
  Award,
  X,
  FileCheck,
} from "lucide-react";
import type { Candidate } from "../types";
import { LOCATIONS } from "../types";

type DriverModalProps = {
  driver: Candidate;
  onClose: () => void;
};

export const DriverModal: React.FC<DriverModalProps> = ({ driver, onClose }) => {
  const pickupLoc = LOCATIONS.find((l) => l.id === driver.pickup) || {
    name: driver.pickup,
    state: "Kerala",
  };
  const dropoffLoc = LOCATIONS.find((l) => l.id === driver.dropoff) || {
    name: driver.dropoff,
    state: "Karnataka",
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <aside className="details-panel" onClick={(e) => e.stopPropagation()}>
        <button className="close-button" onClick={onClose} aria-label="Close">
          <X size={20} />
        </button>

        <div className="panel-header">
          <div className="eyebrow flex items-center gap-1.5">
            {driver.eligible ? (
              <span className="text-emerald-400 font-bold flex items-center gap-1">
                <CheckCircle2 size={13} /> ELIGIBILITY VERIFIED
              </span>
            ) : (
              <span className="text-rose-400 font-bold flex items-center gap-1">
                <XCircle size={13} /> ELIGIBILITY FAILED
              </span>
            )}
          </div>

          <h2 className="driver-name-title">{driver.driver_name}</h2>

          <div className="driver-sub-pills">
            <span className="pill">{driver.vehicle_model}</span>
            <span className="pill uppercase">{driver.vehicle_class}</span>
            <span className="pill">{driver.operator_name}</span>
          </div>
        </div>

        {/* Decision Banner */}
        <div
          className={`decision-banner ${
            driver.eligible ? "decision-good" : "decision-bad"
          }`}
        >
          {driver.eligible ? (
            <>
              <ShieldCheck size={22} className="shrink-0" />
              <div>
                <strong>Fully Qualified for Dispatch</strong>
                <p>All permit, vehicle class, and state coverage traversals passed.</p>
              </div>
            </>
          ) : (
            <>
              <ShieldAlert size={22} className="shrink-0" />
              <div>
                <strong>Ineligible for Selected Route</strong>
                <p>Required operator permit does not cover the target state boundary.</p>
              </div>
            </>
          )}
        </div>

        {/* Driver Performance Stats */}
        <div className="modal-stats-grid">
          <div className="modal-stat-box">
            <div className="stat-icon-wrap yellow">
              <Star size={15} />
            </div>
            <div>
              <span className="stat-val">{driver.rating.toFixed(1)}</span>
              <span className="stat-lbl">Rating</span>
            </div>
          </div>

          <div className="modal-stat-box">
            <div className="stat-icon-wrap cyan">
              <Award size={15} />
            </div>
            <div>
              <span className="stat-val">
                {Math.round(driver.acceptance_rate * 100)}%
              </span>
              <span className="stat-lbl">Acceptance</span>
            </div>
          </div>

          <div className="modal-stat-box">
            <div className="stat-icon-wrap emerald">
              <Car size={15} />
            </div>
            <div>
              <span className="stat-val">
                {driver.completed_rides.toLocaleString()}
              </span>
              <span className="stat-lbl">Rides Done</span>
            </div>
          </div>
        </div>

        {/* Graph Traversal Checklist */}
        <div className="details-section">
          <div className="eyebrow">GRAPH TRAVERSAL CHECKLIST</div>

          <div className="modal-check-list">
            <div className="check-row">
              {driver.route_permitted ? (
                <CheckCircle2 className="check-pass" size={17} />
              ) : (
                <XCircle className="check-fail" size={17} />
              )}
              <div className="check-info">
                <strong>Pickup State Coverage ({pickupLoc.state})</strong>
                <span>Operator permit covers origin region node</span>
              </div>
            </div>

            <div className="check-row">
              {driver.route_permitted ? (
                <CheckCircle2 className="check-pass" size={17} />
              ) : (
                <XCircle className="check-fail" size={17} />
              )}
              <div className="check-info">
                <strong>Destination State Coverage ({dropoffLoc.state})</strong>
                <span>
                  {driver.route_permitted
                    ? "Permit covers destination region node"
                    : `Missing permit authorization for ${dropoffLoc.state}`}
                </span>
              </div>
            </div>

            <div className="check-row">
              {driver.vehicle_permitted ? (
                <CheckCircle2 className="check-pass" size={17} />
              ) : (
                <XCircle className="check-fail" size={17} />
              )}
              <div className="check-info">
                <strong>Vehicle Class Allowed ({driver.vehicle_class})</strong>
                <span>Permit explicitly allows vehicle class</span>
              </div>
            </div>
          </div>
        </div>

        {/* Why Rejected Explanation Box */}
        {!driver.eligible && (
          <div className="reason-box">
            <div className="eyebrow text-rose-300">WHY REJECTED</div>
            <p>
              Operator <strong>{driver.operator_name}</strong> holds a local permit valid in{" "}
              <strong>{pickupLoc.state}</strong>, but lacks an interstate transport permit for{" "}
              <strong>{dropoffLoc.state}</strong>.
            </p>
            <div className="route-mini">
              <span>{pickupLoc.name} ({pickupLoc.state})</span>
              <ArrowRight size={13} />
              <span>{dropoffLoc.name} ({dropoffLoc.state})</span>
            </div>
          </div>
        )}

        {/* Fleet & Vehicle Details */}
        <div className="details-section">
          <div className="eyebrow">FLEET & VEHICLE DETAILS</div>
          <div className="fleet-card">
            <div className="fleet-row">
              <Building2 size={15} className="text-muted" />
              <div>
                <span className="fleet-lbl">Operator Fleet</span>
                <strong className="fleet-val">{driver.operator_name}</strong>
              </div>
            </div>

            <div className="fleet-row">
              <Car size={15} className="text-muted" />
              <div>
                <span className="fleet-lbl">Vehicle & License Plate</span>
                <strong className="fleet-val">
                  {driver.vehicle_model} • {driver.vehicle_registration}
                </strong>
              </div>
            </div>

            <div className="fleet-row">
              <FileCheck size={15} className="text-muted" />
              <div>
                <span className="fleet-lbl">Dispatch Score</span>
                <strong className="fleet-val text-accent">
                  {driver.eligible ? driver.dispatch_score.toFixed(1) : "0.0 (Ineligible)"}
                </strong>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
};
