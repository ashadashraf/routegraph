import React from "react";
import { Layers, Car, User, MapPin, Building2, FileCheck } from "lucide-react";

export const GraphSchemaViewer: React.FC = () => {
  return (
    <div className="schema-viewer-container">
      <div className="schema-header">
        <div>
          <div className="eyebrow flex items-center gap-2">
            <Layers size={14} className="text-accent" />
            COGNODB GRAPH DATA MODEL & TOPOLOGY
          </div>
          <h2 className="text-2xl font-bold mt-1 text-white">
            Graph Schema & Labeled Node Relationships
          </h2>
          <p className="text-muted text-sm mt-1">
            Visual breakdown of nodes, properties, and directional relationship traversals.
          </p>
        </div>
      </div>

      {/* Node Labels Grid */}
      <div className="nodes-schema-grid">
        <div className="schema-node-card driver-schema">
          <div className="node-icon-header">
            <User size={18} />
            <span>:Driver</span>
          </div>
          <ul className="node-props">
            <li><code>id</code> (string)</li>
            <li><code>name</code> (string)</li>
            <li><code>rating</code> (float)</li>
            <li><code>acceptance_rate</code> (float)</li>
            <li><code>completed_rides</code> (int)</li>
            <li><code>status</code> (&apos;available&apos; | &apos;offline&apos;)</li>
          </ul>
        </div>

        <div className="schema-node-card vehicle-schema">
          <div className="node-icon-header">
            <Car size={18} />
            <span>:Vehicle</span>
          </div>
          <ul className="node-props">
            <li><code>id</code> (string)</li>
            <li><code>registration</code> (string)</li>
            <li><code>model</code> (string)</li>
          </ul>
        </div>

        <div className="schema-node-card class-schema">
          <div className="node-icon-header">
            <Car size={18} />
            <span>:VehicleClass</span>
          </div>
          <ul className="node-props">
            <li><code>id</code> (&apos;sedan&apos; | &apos;suv&apos; | &apos;auto&apos;)</li>
            <li><code>name</code> (string)</li>
          </ul>
        </div>

        <div className="schema-node-card operator-schema">
          <div className="node-icon-header">
            <Building2 size={18} />
            <span>:Operator</span>
          </div>
          <ul className="node-props">
            <li><code>id</code> (string)</li>
            <li><code>name</code> (string)</li>
          </ul>
        </div>

        <div className="schema-node-card permit-schema">
          <div className="node-icon-header">
            <FileCheck size={18} />
            <span>:Permit</span>
          </div>
          <ul className="node-props">
            <li><code>id</code> (string)</li>
            <li><code>type</code> (&apos;LOCAL_TAXI&apos; | &apos;INTERSTATE_TAXI&apos;)</li>
            <li><code>name</code> (string)</li>
          </ul>
        </div>

        <div className="schema-node-card region-schema">
          <div className="node-icon-header">
            <MapPin size={18} />
            <span>:Region</span>
          </div>
          <ul className="node-props">
            <li><code>id</code> (string)</li>
            <li><code>name</code> (string)</li>
            <li><code>type</code> (&apos;state&apos; | &apos;district&apos; | &apos;city&apos;)</li>
          </ul>
        </div>
      </div>

      {/* Relationships Table */}
      <div className="relationships-card">
        <h3 className="text-lg font-bold text-white mb-3">Typed Graph Relationships</h3>
        <div className="rel-table">
          <div className="rel-row rel-header">
            <span>START NODE</span>
            <span>RELATIONSHIP TYPE</span>
            <span>TARGET NODE</span>
            <span>BUSINESS PURPOSE</span>
          </div>

          <div className="rel-row">
            <code>(:Driver)</code>
            <code className="rel-tag">-[:DRIVES]-&gt;</code>
            <code>(:Vehicle)</code>
            <span>Links driver to their assigned motor vehicle</span>
          </div>

          <div className="rel-row">
            <code>(:Vehicle)</code>
            <code className="rel-tag">-[:HAS_CLASS]-&gt;</code>
            <code>(:VehicleClass)</code>
            <span>Classifies vehicle (Sedan, SUV, Auto)</span>
          </div>

          <div className="rel-row">
            <code>(:Driver)</code>
            <code className="rel-tag">-[:WORKS_FOR]-&gt;</code>
            <code>(:Operator)</code>
            <span>Associates driver with operating transport fleet</span>
          </div>

          <div className="rel-row">
            <code>(:Operator)</code>
            <code className="rel-tag">-[:HOLDS]-&gt;</code>
            <code>(:Permit)</code>
            <span>Tracks commercial transport licenses held</span>
          </div>

          <div className="rel-row">
            <code>(:Permit)</code>
            <code className="rel-tag">-[:VALID_IN]-&gt;</code>
            <code>(:Region)</code>
            <span>Defines regional & state legal authorization</span>
          </div>

          <div className="rel-row">
            <code>(:Permit)</code>
            <code className="rel-tag">-[:ALLOWS]-&gt;</code>
            <code>(:VehicleClass)</code>
            <span>Specifies allowed vehicle types under permit</span>
          </div>

          <div className="rel-row">
            <code>(:Location)</code>
            <code className="rel-tag">-[:LOCATED_IN]-&gt;</code>
            <code>(:Region)</code>
            <span>Maps pickup/dropoff points to region & state</span>
          </div>
        </div>
      </div>
    </div>
  );
};
