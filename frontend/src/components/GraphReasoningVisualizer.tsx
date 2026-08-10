import React from "react";
import {
  CheckCircle2,
  XCircle,
  ShieldCheck,
  ShieldAlert,
  Car,
  Building2,
  FileCheck,
  MapPin,
  Sparkles,
  GitCommit,
  GitBranch,
} from "lucide-react";
import type { Candidate } from "../types";
import { LOCATIONS } from "../types";

type GraphReasoningVisualizerProps = {
  pickupId: string;
  dropoffId: string;
  selectedCandidate: Candidate | null;
  candidates: Candidate[];
};

export const GraphReasoningVisualizer: React.FC<GraphReasoningVisualizerProps> = ({
  pickupId,
  dropoffId,
  selectedCandidate,
  candidates,
}) => {
  const pickupLoc = LOCATIONS.find((l) => l.id === pickupId) || LOCATIONS[0];
  const dropoffLoc = LOCATIONS.find((l) => l.id === dropoffId) || LOCATIONS[1];
  const isInterstate = pickupLoc.state !== dropoffLoc.state;

  // Use selected candidate or fallback to recommended/first candidate
  const activeDriver = selectedCandidate || candidates[0] || null;

  return (
    <div className="graph-reasoning-card">
      <div className="reasoning-header">
        <div>
          <div className="eyebrow flex items-center gap-2">
            <Sparkles size={13} className="text-accent" />
            GRAPH REASONING ENGINE • TRAVERSAL PATH
          </div>
          <h3 className="text-xl font-bold mt-1 text-white">
            {activeDriver ? (
              <span>
                Graph Traversal Proof for{" "}
                <span className="text-accent">{activeDriver.driver_name}</span>
              </span>
            ) : (
              "Route Graph Traversal Topology"
            )}
          </h3>
        </div>

        {activeDriver && (
          <div
            className={`eligibility-pill ${
              activeDriver.eligible ? "eligible" : "rejected"
            }`}
          >
            {activeDriver.eligible ? (
              <>
                <ShieldCheck size={16} />
                <span>QUALIFIED DISPATCH</span>
              </>
            ) : (
              <>
                <ShieldAlert size={16} />
                <span>REJECTED BY GRAPH RULES</span>
              </>
            )}
          </div>
        )}
      </div>

      {/* Visual Graph Nodes Flow */}
      <div className="graph-flow-container">
        <div className="flow-title">1. GEOGRAPHIC TRAVERSAL (LOCATION & STATE NODES)</div>

        <div className="graph-nodes-row">
          <div className="node-chip location-node">
            <MapPin size={14} />
            <div>
              <span className="node-type">:Location</span>
              <strong className="node-label">{pickupLoc.name}</strong>
            </div>
          </div>

          <div className="edge-line">
            <span className="edge-label">:LOCATED_IN</span>
            <div className="edge-arrow" />
          </div>

          <div className="node-chip region-node">
            <MapPin size={14} />
            <div>
              <span className="node-type">:Region (State)</span>
              <strong className="node-label">{pickupLoc.state}</strong>
            </div>
          </div>

          <div className={`edge-line ${isInterstate ? "interstate-edge" : ""}`}>
            <span className="edge-label">
              {isInterstate ? "⚡ INTERSTATE TRAVERSAL" : ":CONNECTS_TO"}
            </span>
            <div className="edge-arrow" />
          </div>

          <div className="node-chip region-node">
            <MapPin size={14} />
            <div>
              <span className="node-type">:Region (State)</span>
              <strong className="node-label">{dropoffLoc.state}</strong>
            </div>
          </div>

          <div className="edge-line">
            <span className="edge-label">:LOCATED_IN</span>
            <div className="edge-arrow" />
          </div>

          <div className="node-chip location-node">
            <MapPin size={14} />
            <div>
              <span className="node-type">:Location</span>
              <strong className="node-label">{dropoffLoc.name}</strong>
            </div>
          </div>
        </div>

        {activeDriver && (
          <>
            <div className="flow-divider" />
            <div className="flow-title">2. OPERATIONAL & PERMIT RELATIONSHIP CHAIN</div>

            <div className="graph-nodes-row driver-chain">
              <div className="node-chip driver-node">
                <GitCommit size={14} />
                <div>
                  <span className="node-type">:Driver</span>
                  <strong className="node-label">{activeDriver.driver_name}</strong>
                </div>
              </div>

              <div className="edge-line">
                <span className="edge-label">:WORKS_FOR</span>
                <div className="edge-arrow" />
              </div>

              <div className="node-chip operator-node">
                <Building2 size={14} />
                <div>
                  <span className="node-type">:Operator</span>
                  <strong className="node-label">{activeDriver.operator_name}</strong>
                </div>
              </div>

              <div className="edge-line">
                <span className="edge-label">:HOLDS</span>
                <div className="edge-arrow" />
              </div>

              <div
                className={`node-chip permit-node ${
                  activeDriver.route_permitted ? "permitted" : "restricted"
                }`}
              >
                <FileCheck size={14} />
                <div>
                  <span className="node-type">:Permit</span>
                  <strong className="node-label">
                    {activeDriver.route_permitted
                      ? "Interstate Permit"
                      : "Local State Permit"}
                  </strong>
                </div>
              </div>

              <div
                className={`edge-line ${
                  activeDriver.route_permitted ? "edge-valid" : "edge-invalid"
                }`}
              >
                <span className="edge-label">:VALID_IN</span>
                <div className="edge-arrow" />
              </div>

              <div
                className={`node-chip target-state-node ${
                  activeDriver.route_permitted ? "permitted" : "restricted"
                }`}
              >
                <MapPin size={14} />
                <div>
                  <span className="node-type">:Region (Destination)</span>
                  <strong className="node-label">{dropoffLoc.state}</strong>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Step-by-step Reasoning Checklist */}
      {activeDriver && (
        <div className="reasoning-grid">
          <div className="reasoning-step">
            <div className="step-header">
              <span className="step-num">01</span>
              <GitBranch size={16} />
              <h4>Multi-Hop Traversal</h4>
            </div>
            <p className="step-desc">
              Traversed graph paths: <code>(Location)➔(Region)➔(State)</code> across state boundaries.
            </p>
            <div className="step-result pass">
              <CheckCircle2 size={14} />
              <span>Route boundary identified ({isInterstate ? "Interstate" : "Intrastate"})</span>
            </div>
          </div>

          <div className="reasoning-step">
            <div className="step-header">
              <span className="step-num">02</span>
              <FileCheck size={16} />
              <h4>Permit Coverage Check</h4>
            </div>
            <p className="step-desc">
              Validated Cypher path: <code>(Operator)-[:HOLDS]-&gt;(Permit)-[:VALID_IN]-&gt;(State)</code>
            </p>
            <div
              className={`step-result ${
                activeDriver.route_permitted ? "pass" : "fail"
              }`}
            >
              {activeDriver.route_permitted ? (
                <>
                  <CheckCircle2 size={14} />
                  <span>Permit valid for both {pickupLoc.state} & {dropoffLoc.state}</span>
                </>
              ) : (
                <>
                  <XCircle size={14} />
                  <span>Permit covers {pickupLoc.state} ONLY — Missing {dropoffLoc.state}</span>
                </>
              )}
            </div>
          </div>

          <div className="reasoning-step">
            <div className="step-header">
              <span className="step-num">03</span>
              <Car size={16} />
              <h4>Vehicle Class Compliance</h4>
            </div>
            <p className="step-desc">
              Validated Cypher path: <code>(Vehicle)-[:HAS_CLASS]-&gt;(VehicleClass)</code>
            </p>
            <div
              className={`step-result ${
                activeDriver.vehicle_permitted ? "pass" : "fail"
              }`}
            >
              {activeDriver.vehicle_permitted ? (
                <>
                  <CheckCircle2 size={14} />
                  <span>{activeDriver.vehicle_class} allowed by operator permit</span>
                </>
              ) : (
                <>
                  <XCircle size={14} />
                  <span>Vehicle class restricted</span>
                </>
              )}
            </div>
          </div>

          <div className="reasoning-step">
            <div className="step-header">
              <span className="step-num">04</span>
              <Sparkles size={16} />
              <h4>Dispatch Scoring</h4>
            </div>
            <p className="step-desc">
              Score = <code>(Rating×20) + (Acceptance×30) + (Rides/100)</code>
            </p>
            <div className="step-result score-result">
              <span>Final Dispatch Score:</span>
              <strong className="score-val">
                {activeDriver.eligible ? activeDriver.dispatch_score.toFixed(1) : "0.0 (Ineligible)"}
              </strong>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
