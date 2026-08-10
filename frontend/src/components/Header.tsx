import React from "react";
import {
  Network,
  Cpu,
  Database,
  Layers,
  Zap,
} from "lucide-react";

type HeaderProps = {
  activeTab: "dispatch" | "graph" | "cypher";
  setActiveTab: (tab: "dispatch" | "graph" | "cypher") => void;
};

export const Header: React.FC<HeaderProps> = ({ activeTab, setActiveTab }) => {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <div className="brand">
          <div className="brand-mark">
            <Network size={20} className="brand-icon" />
          </div>
          <div>
            <div className="brand-title-row">
              <span className="brand-name">RouteGraph</span>
              <span className="brand-tag">v1.0 • CognoDB</span>
            </div>
            <div className="brand-subtitle">
              Graph-Based Mobility Eligibility & Dispatch Engine
            </div>
          </div>
        </div>

        <nav className="nav-tabs">
          <button
            className={`nav-btn ${activeTab === "dispatch" ? "active" : ""}`}
            onClick={() => setActiveTab("dispatch")}
          >
            <Zap size={15} />
            <span>Dispatch Control</span>
          </button>

          <button
            className={`nav-btn ${activeTab === "graph" ? "active" : ""}`}
            onClick={() => setActiveTab("graph")}
          >
            <Layers size={15} />
            <span>Graph Reasoning</span>
          </button>

          <button
            className={`nav-btn ${activeTab === "cypher" ? "active" : ""}`}
            onClick={() => setActiveTab("cypher")}
          >
            <Cpu size={15} />
            <span>Cypher Inspector</span>
          </button>
        </nav>
      </div>

      <div className="topbar-right">
        <div className="db-pill">
          <Database size={13} className="db-icon" />
          <span>CognoDB Cloud (Bolt)</span>
          <span className="status-dot-pulse" />
        </div>
      </div>
    </header>
  );
};
