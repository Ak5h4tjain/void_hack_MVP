import json
import uuid
from typing import Dict, Any, List, Tuple, Set, Optional
import networkx as nx
from database import db

class GraphEngine:
    """
    NetworkX graph intelligence engine for forensic money trail and telecom correlation.
    Implements heuristics from:
      - sohamvjadhav/Mule-Hunt: cycle detection, flow conservation, layering conduits
      - abhinavnautiyalDS/A-Predictive-Model-for-Financial-Fraud-Detection: risk scoring
    """

    def __init__(self):
        self.G = nx.DiGraph()

    def build_graph_from_db(self) -> nx.DiGraph:
        """Loads all nodes and financial/telecom edges from DuckDB into NetworkX."""
        con = db.get_connection()
        try:
            self.G = nx.DiGraph()

            # Load Nodes
            nodes = con.execute("""
                SELECT node_id, node_type, label, bank_or_carrier, account_or_msisdn,
                       holder_name, case_status, is_frozen, risk_level, risk_score, amount,
                       details_json
                FROM graph_nodes
            """).fetchall()

            for row in nodes:
                node_id, n_type, label, bank, acct, holder, status, frozen, r_level, r_score, amt, det_json = row
                details = {}
                if det_json:
                    try:
                        details = json.loads(det_json)
                    except:
                        pass

                self.G.add_node(
                    node_id,
                    type=n_type,
                    label=label,
                    bank=bank,
                    account=acct,
                    holder=holder,
                    case_status=status,
                    is_frozen=bool(frozen),
                    risk_level=r_level,
                    risk_score=float(r_score or 0.0),
                    amount=float(amt or 0.0),
                    details=details
                )

            # Load Edges
            edges = con.execute("""
                SELECT edge_id, source, target, edge_type, amount, timestamp, channel_or_carrier, metadata_json
                FROM graph_edges
            """).fetchall()

            for row in edges:
                e_id, src, tgt, e_type, amt, ts, channel, meta_json = row
                meta = {}
                if meta_json:
                    try:
                        meta = json.loads(meta_json)
                    except:
                        pass

                if not self.G.has_node(src):
                    self.G.add_node(src, type="intermediary", label=src, amount=amt)
                if not self.G.has_node(tgt):
                    self.G.add_node(tgt, type="mule", label=tgt, amount=amt)

                self.G.add_edge(
                    src, tgt,
                    edge_id=e_id,
                    edge_type=e_type,
                    amount=float(amt or 0.0),
                    timestamp=str(ts),
                    channel=channel,
                    metadata=meta
                )

            return self.G
        finally:
            con.close()

    def detect_cyclical_mule_rings(self) -> List[Dict[str, Any]]:
        """
        Mule-Hunt heuristic:
        Finds directed simple cycles in the financial graph representing closed-loop layering rings.
        """
        if self.G.number_of_nodes() == 0:
            self.build_graph_from_db()

        # Build financial-only subgraph for cycles
        fin_edges = [(u, v, d) for u, v, d in self.G.edges(data=True) if d.get("edge_type") == "financial_transfer"]
        fin_G = nx.DiGraph()
        for u, v, d in fin_edges:
            fin_G.add_edge(u, v, **d)

        detected_rings = []
        cycle_nodes_set: Set[str] = set()

        try:
            # Enumerate elementary simple cycles (limited to reasonable cycle lengths)
            cycles = list(nx.simple_cycles(fin_G))
            for c in cycles:
                if 2 <= len(c) <= 6:
                    ring_id = f"RING-{uuid.uuid4().hex[:6].upper()}"
                    # Compute total flow inside cycle
                    circulated = 0.0
                    for i in range(len(c)):
                        u = c[i]
                        v = c[(i + 1) % len(c)]
                        if fin_G.has_edge(u, v):
                            circulated += fin_G[u][v].get("amount", 0.0)

                    ring_data = {
                        "ring_id": ring_id,
                        "cycle_length": len(c),
                        "node_ids": c,
                        "total_circulated_amount": circulated
                    }
                    detected_rings.append(ring_data)
                    cycle_nodes_set.update(c)
        except Exception as e:
            print(f"Cycle detection notice: {e}")

        # Persist detected rings into DuckDB
        con = db.get_connection()
        try:
            con.execute("DELETE FROM suspect_mule_rings")
            for r in detected_rings:
                con.execute("""
                    INSERT INTO suspect_mule_rings (
                        ring_id, cycle_length, node_ids, total_circulated_amount
                    ) VALUES (?, ?, ?, ?)
                """, (r["ring_id"], r["cycle_length"], json.dumps(r["node_ids"]), r["total_circulated_amount"]))

            # Update is_in_cycle flag on nodes
            con.execute("UPDATE graph_nodes SET is_in_cycle = FALSE")
            for nid in cycle_nodes_set:
                con.execute("UPDATE graph_nodes SET is_in_cycle = TRUE WHERE node_id = ?", (nid,))
        finally:
            con.close()

        return detected_rings

    def compute_centrality_and_risk(self) -> Dict[str, Any]:
        """
        Calculates Betweenness, PageRank, and composite risk scores based on:
          - Betweenness centrality (bridge/conduit role)
          - Flow conservation ratio (pass-through layering)
          - Membership in cyclical mule rings
          - Zero balance drain anomaly
        """
        self.build_graph_from_db()
        if self.G.number_of_nodes() == 0:
            return {}

        # 1. Centralities
        try:
            betweenness = nx.betweenness_centrality(self.G, normalized=True)
        except:
            betweenness = {n: 0.0 for n in self.G.nodes()}

        try:
            pagerank = nx.pagerank(self.G, alpha=0.85)
        except:
            pagerank = {n: 1.0 / max(1, self.G.number_of_nodes()) for n in self.G.nodes()}

        # 2. Cycle detection
        rings = self.detect_cyclical_mule_rings()
        cycle_node_ids = set()
        for r in rings:
            cycle_node_ids.update(r["node_ids"])

        # 3. Flow conservation & Risk calculation per node
        con = db.get_connection()
        node_scores = {}

        try:
            for node_id in self.G.nodes():
                in_degree = self.G.in_degree(node_id)
                out_degree = self.G.out_degree(node_id)

                in_amount = sum(d.get("amount", 0.0) for _, _, d in self.G.in_edges(node_id, data=True) if d.get("edge_type") == "financial_transfer")
                out_amount = sum(d.get("amount", 0.0) for _, _, d in self.G.out_edges(node_id, data=True) if d.get("edge_type") == "financial_transfer")

                # Flow conservation ratio: closer to 0 delta means pass-through conduit
                total_flow = in_amount + out_amount
                flow_ratio = 1.0 - (abs(in_amount - out_amount) / (total_flow + 1.0)) if total_flow > 0 else 0.0

                node_type = self.G.nodes[node_id].get("type", "intermediary")
                is_frozen = self.G.nodes[node_id].get("is_frozen", False)

                # Composite score weights:
                # Betweenness: up to 30 pts
                # In cycle: 25 pts
                # Flow ratio (pass-through): up to 20 pts
                # Node type inherent weight: mule = 15 pts, intermediary = 10 pts, victim = 5 pts
                # Degree volume: up to 10 pts
                bw_score = min(30.0, betweenness.get(node_id, 0.0) * 100.0 * 2.5)
                cycle_score = 25.0 if node_id in cycle_node_ids else 0.0
                pass_through_score = flow_ratio * 20.0
                type_score = 15.0 if node_type == "mule" else (10.0 if node_type == "intermediary" else 5.0)
                degree_score = min(10.0, (in_degree + out_degree) * 2.0)

                raw_score = bw_score + cycle_score + pass_through_score + type_score + degree_score
                composite_risk = round(min(100.0, max(5.0, raw_score)), 1)

                # Risk classification
                if composite_risk >= 80.0 or is_frozen:
                    risk_level = "critical"
                elif composite_risk >= 60.0:
                    risk_level = "high"
                elif composite_risk >= 35.0:
                    risk_level = "medium"
                else:
                    risk_level = "low"

                bw_val = round(float(betweenness.get(node_id, 0.0)), 4)
                pr_val = round(float(pagerank.get(node_id, 0.0)), 4)

                node_scores[node_id] = {
                    "risk_score": composite_risk,
                    "risk_level": risk_level,
                    "betweenness": bw_val,
                    "pagerank": pr_val,
                    "in_degree": in_degree,
                    "out_degree": out_degree,
                    "flow_ratio": round(flow_ratio, 3),
                    "is_in_cycle": node_id in cycle_node_ids
                }

                # Update node in DuckDB
                con.execute("""
                    UPDATE graph_nodes
                    SET risk_score = ?,
                        risk_level = ?,
                        betweenness_centrality = ?,
                        pagerank_score = ?,
                        in_degree = ?,
                        out_degree = ?,
                        flow_conservation_ratio = ?,
                        is_in_cycle = ?
                    WHERE node_id = ?
                """, (
                    composite_risk, risk_level, bw_val, pr_val,
                    in_degree, out_degree, flow_ratio, (node_id in cycle_node_ids),
                    node_id
                ))

            return node_scores
        finally:
            con.close()

    def trace_money_trail(self, victim_id: Optional[str] = None, mule_id: Optional[str] = None) -> Dict[str, Any]:
        """
        BFS / Dijkstra path traversal tracing stolen funds from victim accounts downstream
        to intermediary layering VPAs and terminal mule/crypto cash-out outlets.
        """
        self.build_graph_from_db()
        if self.G.number_of_nodes() == 0:
            return {"paths": [], "nodes": [], "edges": []}

        # Build financial graph
        fin_G = nx.DiGraph()
        for u, v, d in self.G.edges(data=True):
            if d.get("edge_type") == "financial_transfer":
                fin_G.add_edge(u, v, **d)

        # Identify sources and targets if not specified
        sources = [victim_id] if victim_id else [n for n, d in self.G.nodes(data=True) if d.get("type") == "victim"]
        targets = [mule_id] if mule_id else [n for n, d in self.G.nodes(data=True) if d.get("type") == "mule"]

        found_paths = []
        highlighted_nodes: Set[str] = set()
        highlighted_edges: Set[str] = set()

        for s in sources:
            if not fin_G.has_node(s):
                continue
            for t in targets:
                if not fin_G.has_node(t) or s == t:
                    continue
                try:
                    all_p = list(nx.all_simple_paths(fin_G, s, t, cutoff=5))
                    for p in all_p:
                        path_amount = 0.0
                        path_edges = []
                        for i in range(len(p) - 1):
                            edge_data = fin_G[p[i]][p[i + 1]]
                            path_amount += edge_data.get("amount", 0.0)
                            path_edges.append(edge_data.get("edge_id", f"e-{p[i]}-{p[i+1]}"))
                            highlighted_edges.add(edge_data.get("edge_id", f"e-{p[i]}-{p[i+1]}"))

                        highlighted_nodes.update(p)
                        found_paths.append({
                            "source": s,
                            "target": t,
                            "hops": len(p) - 1,
                            "nodes": p,
                            "edge_ids": path_edges,
                            "total_flow": path_amount
                        })
                except Exception as e:
                    continue

        return {
            "path_count": len(found_paths),
            "paths": found_paths,
            "highlighted_node_ids": list(highlighted_nodes),
            "highlighted_edge_ids": list(highlighted_edges)
        }

# Singleton instance
graph_engine = GraphEngine()
