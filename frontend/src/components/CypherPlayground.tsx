import React, { useState } from "react";
import { Cpu, Copy, Check, Terminal, Database, Code } from "lucide-react";

const CYPHER_QUERIES = [
  {
    title: "1. Dispatch Recommendation & Scoring (Multi-Hop Traversal)",
    filename: "dispatch_recommendation.cypher",
    hops: "2+ Hops Traversal (Location -> Region -> State -> Permit -> VehicleClass)",
    code: `MATCH (pickup:Location {id: $pickup_location_id})-[:LOCATED_IN]->(pickup_region:Region)
MATCH (dropoff:Location {id: $dropoff_location_id})-[:LOCATED_IN]->(dropoff_region:Region)

MATCH (pickup_region)-[:PART_OF*0..]->(pickup_state:Region) WHERE pickup_state.type = 'state'
MATCH (dropoff_region)-[:PART_OF*0..]->(dropoff_state:Region) WHERE dropoff_state.type = 'state'

WITH pickup, dropoff, pickup_state, dropoff_state,
     pickup_state.id <> dropoff_state.id AS is_interstate

MATCH (d:Driver {status: 'available'})-[:DRIVES]->(vehicle:Vehicle)-[:HAS_CLASS]->(vehicle_class:VehicleClass)
MATCH (d)-[:WORKS_FOR]->(operator:Operator)

OPTIONAL MATCH (operator)-[:HOLDS]->(permit:Permit)
OPTIONAL MATCH (permit)-[:VALID_IN]->(permit_region:Region)
OPTIONAL MATCH (permit)-[:ALLOWS]->(allowed_class:VehicleClass)

WITH d, vehicle, vehicle_class, operator, pickup, dropoff, is_interstate,
     collect(DISTINCT permit_region.id) AS permit_region_ids,
     collect(DISTINCT allowed_class.id) AS allowed_class_ids

WITH d, vehicle, vehicle_class, operator, pickup, dropoff, is_interstate,
     pickup_state.id IN permit_region_ids AS pickup_permitted,
     dropoff_state.id IN permit_region_ids AS dropoff_permitted,
     vehicle_class.id IN allowed_class_ids AS vehicle_permitted

WITH d, vehicle, vehicle_class, operator, pickup, dropoff, is_interstate,
     pickup_permitted, dropoff_permitted, vehicle_permitted,
     CASE WHEN is_interstate THEN pickup_permitted AND dropoff_permitted ELSE pickup_permitted END AS route_permitted

WITH d, vehicle, vehicle_class, operator, pickup, dropoff, is_interstate, route_permitted, vehicle_permitted,
     route_permitted AND vehicle_permitted AS eligible

RETURN d.id AS driver_id, d.name AS driver_name, d.rating AS rating, d.acceptance_rate AS acceptance_rate,
       d.completed_rides AS completed_rides, vehicle.registration AS vehicle_registration,
       vehicle_class.name AS vehicle_class, operator.name AS operator_name, is_interstate,
       route_permitted, vehicle_permitted, eligible,
       CASE WHEN eligible THEN (d.rating * 20.0) + (d.acceptance_rate * 30.0) + (d.completed_rides / 100.0) ELSE 0.0 END AS dispatch_score
ORDER BY eligible DESC, dispatch_score DESC`,
  },
  {
    title: "2. Single Driver Eligibility Check",
    filename: "driver_eligibility.cypher",
    hops: "Direct Verification Traversal",
    code: `MATCH (d:Driver {id: $driver_id})
MATCH (pickup:Location {id: $pickup_location_id})-[:LOCATED_IN]->(pickup_region:Region)
MATCH (dropoff:Location {id: $dropoff_location_id})-[:LOCATED_IN]->(dropoff_region:Region)

MATCH (pickup_region)-[:PART_OF*0..]->(pickup_state:Region {type: 'state'})
MATCH (dropoff_region)-[:PART_OF*0..]->(dropoff_state:Region {type: 'state'})

MATCH (d)-[:DRIVES]->(v:Vehicle)-[:HAS_CLASS]->(vc:VehicleClass)
MATCH (d)-[:WORKS_FOR]->(op:Operator)

OPTIONAL MATCH (op)-[:HOLDS]->(p:Permit)-[:VALID_IN]->(pr:Region)
OPTIONAL MATCH (p)-[:ALLOWS]->(ac:VehicleClass)

WITH d, v, vc, op, pickup, dropoff, pickup_state, dropoff_state,
     pickup_state.id <> dropoff_state.id AS is_interstate,
     collect(DISTINCT pr.id) AS permit_regions,
     collect(DISTINCT ac.id) AS allowed_classes

WITH d, v, vc, op, pickup, dropoff, pickup_state, dropoff_state, is_interstate,
     pickup_state.id IN permit_regions AS pickup_permitted,
     dropoff_state.id IN permit_regions AS dropoff_permitted,
     vc.id IN allowed_classes AS vehicle_permitted

WITH d, v, vc, op, pickup, dropoff, is_interstate, pickup_permitted, dropoff_permitted, vehicle_permitted,
     CASE WHEN is_interstate THEN pickup_permitted AND dropoff_permitted ELSE pickup_permitted END AS route_permitted

RETURN d.id AS driver_id, d.name AS driver_name, v.registration AS vehicle_registration,
       vc.name AS vehicle_class, op.name AS operator_name, is_interstate, pickup_permitted,
       dropoff_permitted, vehicle_permitted, route_permitted,
       (route_permitted AND vehicle_permitted) AS eligible,
       CASE
         WHEN NOT (route_permitted AND vehicle_permitted) THEN 'Required permit does not cover the route'
         ELSE 'Eligible'
       END AS decision_reason`,
  },
  {
    title: "3. Find Eligible Drivers",
    filename: "eligible_drivers.cypher",
    hops: "Filter Traversal",
    code: `MATCH (pickup:Location {id: $pickup_location_id})-[:LOCATED_IN]->(pickup_region:Region)-[:PART_OF*0..]->(pickup_state:Region {type: 'state'})
MATCH (dropoff:Location {id: $dropoff_location_id})-[:LOCATED_IN]->(dropoff_region:Region)-[:PART_OF*0..]->(dropoff_state:Region {type: 'state'})

MATCH (d:Driver {status: 'available'})-[:DRIVES]->(v:Vehicle)-[:HAS_CLASS]->(vc:VehicleClass)
MATCH (d)-[:WORKS_FOR]->(op:Operator)-[:HOLDS]->(p:Permit)
MATCH (p)-[:VALID_IN]->(pr:Region)
MATCH (p)-[:ALLOWS]->(vc)

WITH d, v, vc, op, pickup_state, dropoff_state, collect(DISTINCT pr.id) AS permits
WHERE pickup_state.id IN permits AND dropoff_state.id IN permits

RETURN d.id AS driver_id, d.name AS driver_name, d.status AS driver_status,
       v.registration AS vehicle_registration, vc.name AS vehicle_class,
       op.name AS operator_name, true AS eligible`,
  },
];

export const CypherPlayground: React.FC = () => {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  const query = CYPHER_QUERIES[selectedIdx];

  const handleCopy = () => {
    navigator.clipboard.writeText(query.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="cypher-playground">
      <div className="playground-header">
        <div>
          <div className="eyebrow flex items-center gap-2">
            <Cpu size={14} className="text-accent" />
            OPENCYPHER ENGINE PLAYGROUND
          </div>
          <h2 className="text-2xl font-bold mt-1 text-white">
            Parameterised Cypher Queries & Multi-Hop Traversals
          </h2>
          <p className="text-muted text-sm mt-1">
            Executed over Bolt protocol against managed CognoDB Cloud instance.
          </p>
        </div>

        <div className="query-selector-pills">
          {CYPHER_QUERIES.map((q, idx) => (
            <button
              key={q.filename}
              className={`selector-pill ${selectedIdx === idx ? "active" : ""}`}
              onClick={() => setSelectedIdx(idx)}
            >
              <Code size={13} />
              <span>{q.filename}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="code-card">
        <div className="code-card-bar">
          <div className="file-info">
            <Terminal size={15} className="text-accent" />
            <span className="file-title">{query.title}</span>
            <span className="hops-badge">{query.hops}</span>
          </div>

          <button className="copy-btn" onClick={handleCopy}>
            {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
            <span>{copied ? "COPIED" : "COPY CYPHER"}</span>
          </button>
        </div>

        <pre className="cypher-code-block">
          <code>{query.code}</code>
        </pre>
      </div>

      <div className="cypher-notes">
        <div className="note-card">
          <Database size={18} className="text-accent" />
          <div>
            <h4>Why a Graph Database for Route Eligibility?</h4>
            <p>
              In a relational DB, validating whether a driver&apos;s operator holds permits covering variable origin and destination state boundaries requires 5+ table JOINs (`drivers`, `vehicles`, `operators`, `operator_permits`, `permits`, `permit_regions`, `locations`, `regions`). In Cypher, graph pattern matching makes multi-hop traversal natural and fast.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
